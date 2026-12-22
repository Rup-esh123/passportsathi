const { createClient } = require('@supabase/supabase-js');
const path = require('path');
const fs = require('fs');

class SupabaseStorageService {
  constructor() {
    this.supabaseUrl = process.env.SUPABASE_URL;
    this.supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY || process.env.SUPABASE_ANON_KEY;
    this.bucketName = process.env.SUPABASE_BUCKET_NAME || 'passport-documents';
    this.isLive = Boolean(this.supabaseUrl && this.supabaseKey);

    if (this.isLive) {
      this.client = createClient(this.supabaseUrl, this.supabaseKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false
        }
      });
      console.log(`[StorageService] Supabase Storage initialized for private bucket '${this.bucketName}'.`);
      this.ensureBucketExists().catch((err) => {
        console.warn(`[StorageService] Notice during bucket check: ${err.message}`);
      });
    } else {
      if (process.env.NODE_ENV === 'production' && process.env.ALLOW_LOCAL_STORAGE_FALLBACK !== 'true') {
        console.warn(
          '[StorageService] ⚠️ WARNING: Running in production mode without SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. ' +
          'To ensure permanent document persistence across ephemeral cloud restarts, configure Supabase credentials. ' +
          'Operating in development/test fallback mode.'
        );
      } else {
        console.log('[StorageService] Supabase credentials not provided. Using development/test local fallback storage.');
      }
      this.localFallbackDir = path.join(__dirname, '../../server/uploads');
      if (!fs.existsSync(this.localFallbackDir)) {
        fs.mkdirSync(this.localFallbackDir, { recursive: true });
      }
    }
  }

  isConfigured() {
    return this.isLive;
  }

  async ensureBucketExists() {
    if (!this.isLive) return;
    try {
      const { data: buckets, error } = await this.client.storage.listBuckets();
      if (error) {
        console.warn(`[StorageService] Could not list Supabase buckets: ${error.message}`);
        return;
      }

      const exists = buckets.some((b) => b.name === this.bucketName);
      if (!exists) {
        console.log(`[StorageService] Bucket '${this.bucketName}' not found. Creating private bucket...`);
        const { error: createError } = await this.client.storage.createBucket(this.bucketName, {
          public: false,
          fileSizeLimit: 5242880 // 5MB limit
        });
        if (createError) {
          console.warn(`[StorageService] Bucket creation note: ${createError.message}`);
        } else {
          console.log(`[StorageService] Private bucket '${this.bucketName}' successfully created.`);
        }
      }
    } catch (err) {
      console.warn(`[StorageService] Error verifying bucket: ${err.message}`);
    }
  }

  sanitizeFilename(originalFilename) {
    const ext = path.extname(originalFilename || '').toLowerCase();
    const base = path.basename(originalFilename || 'document', ext);
    const sanitized = base.replace(/[^a-zA-Z0-9_-]/g, '_').substring(0, 50);
    return `${sanitized}${ext}`;
  }

  generateStoragePath(userId, applicationId, originalFilename) {
    const sanitized = this.sanitizeFilename(originalFilename);
    const uniqueId = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    return `documents/${userId}/${applicationId}/${uniqueId}-${sanitized}`;
  }

  /**
   * Upload file to Supabase Storage (or fallback)
   */
  async uploadDocumentFile({ fileBuffer, fileName, mimeType, userId, applicationId }) {
    const storagePath = this.generateStoragePath(userId, applicationId, fileName);

    if (this.isLive) {
      const { data, error } = await this.client.storage
        .from(this.bucketName)
        .upload(storagePath, fileBuffer, {
          contentType: mimeType || 'application/octet-stream',
          upsert: true
        });

      if (error) {
        throw new Error(`Supabase Storage upload failed: ${error.message}`);
      }

      return {
        storageProvider: 'supabase',
        bucket: this.bucketName,
        storagePath: data.path || storagePath,
        fileName,
        fileSize: fileBuffer.length,
        mimeType
      };
    }

    // Development/Test Fallback: Store in local uploads
    const localFileName = path.basename(storagePath);
    const destinationPath = path.join(this.localFallbackDir, localFileName);
    fs.writeFileSync(destinationPath, fileBuffer);

    return {
      storageProvider: 'local',
      bucket: 'local-uploads',
      storagePath,
      localFilePath: `/uploads/${localFileName}`,
      fileName,
      fileSize: fileBuffer.length,
      mimeType
    };
  }

  /**
   * Generate secure signed URL for viewing/downloading (default 300s / 5min)
   */
  async getSignedUrl(storagePath, expiresIn = 300) {
    if (this.isLive) {
      const { data, error } = await this.client.storage
        .from(this.bucketName)
        .createSignedUrl(storagePath, expiresIn);

      if (error || !data?.signedUrl) {
        throw new Error(`Failed to generate signed URL: ${error ? error.message : 'Unknown error'}`);
      }

      return {
        signedUrl: data.signedUrl,
        expiresIn
      };
    }

    // Development/Test fallback: return relative view endpoint
    return {
      signedUrl: `/api/v1/documents/raw/${encodeURIComponent(storagePath)}`,
      expiresIn
    };
  }

  /**
   * Delete file from Supabase Storage
   */
  async deleteDocumentFile(storagePath) {
    if (!storagePath) return;

    if (this.isLive) {
      const { error } = await this.client.storage
        .from(this.bucketName)
        .remove([storagePath]);

      if (error) {
        console.warn(`[StorageService] Note on Supabase file deletion: ${error.message}`);
      }
      return;
    }

    // Development/Test fallback deletion
    const localFileName = path.basename(storagePath);
    const destinationPath = path.join(this.localFallbackDir, localFileName);
    if (fs.existsSync(destinationPath)) {
      try {
        fs.unlinkSync(destinationPath);
      } catch (e) {
        console.warn(`[StorageService] Local file cleanup note: ${e.message}`);
      }
    }
  }

  /**
   * Download file buffer (for streaming or verification)
   */
  async downloadDocumentFile(storagePath) {
    if (this.isLive) {
      const { data, error } = await this.client.storage
        .from(this.bucketName)
        .download(storagePath);

      if (error || !data) {
        throw new Error(`Failed to download file from Supabase Storage: ${error?.message}`);
      }

      const arrayBuffer = await data.arrayBuffer();
      return Buffer.from(arrayBuffer);
    }

    const localFileName = path.basename(storagePath);
    const destinationPath = path.join(this.localFallbackDir, localFileName);
    if (fs.existsSync(destinationPath)) {
      return fs.readFileSync(destinationPath);
    }
    throw new Error('Local fallback file not found');
  }
}

module.exports = new SupabaseStorageService();
