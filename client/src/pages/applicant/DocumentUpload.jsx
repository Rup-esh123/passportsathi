import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import API from '../../services/api';
import Button from '../../components/ui/Button';
import Card, { CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import StatusBadge from '../../components/StatusBadge';
import {
  Upload,
  CheckCircle2,
  AlertCircle,
  FileText,
  Trash2,
  ShieldCheck,
  ArrowRight,
  Clock,
  Eye,
  Calendar
} from 'lucide-react';

const REQUIRED_DOCS = [
  {
    type: 'IDENTITY',
    label: 'Identity Proof',
    hint: 'Aadhaar Card, PAN Card, or Voter ID Card (PDF / JPG / PNG up to 5MB)'
  },
  {
    type: 'ADDRESS',
    label: 'Address Proof',
    hint: 'Electricity Bill, Bank Passbook, or Rent Agreement (PDF / JPG / PNG up to 5MB)'
  },
  {
    type: 'DOB',
    label: 'Date of Birth Proof',
    hint: 'Birth Certificate or 10th Standard School Leaving Certificate'
  },
  {
    type: 'PHOTO',
    label: 'Passport Photograph',
    hint: 'Recent 35mm x 45mm color photograph with plain white background'
  }
];

const DocumentUpload = () => {
  const [searchParams] = useSearchParams();
  const initialAppId = searchParams.get('appId');

  const navigate = useNavigate();
  const [appId, setAppId] = useState(initialAppId || '');
  const [application, setApplication] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadingType, setUploadingType] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Fetch applications if no appId passed
  useEffect(() => {
    const init = async () => {
      let targetId = initialAppId;
      if (!targetId) {
        try {
          const { data } = await API.get('/applications/my');
          if (data.success && data.applications?.length > 0) {
            targetId = data.applications[0]._id;
            setAppId(targetId);
          }
        } catch (err) {
          console.error(err);
        }
      }

      if (targetId) {
        try {
          const { data } = await API.get(`/applications/${targetId}`);
          if (data.success) {
            setApplication(data.application);
            setDocuments(data.documents || []);
          }
        } catch (err) {
          setError('Failed to load application documents.');
        }
      }
      setLoading(false);
    };

    init();
  }, [initialAppId]);

  const reloadData = async () => {
    if (!appId) return;
    try {
      const { data } = await API.get(`/applications/${appId}`);
      if (data.success) {
        setApplication(data.application);
        setDocuments(data.documents || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFileUpload = async (documentType, file) => {
    if (!file) return;

    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
    if (!allowed.includes(file.type)) {
      setError('Invalid file format. Only PDF, JPG, and PNG files are accepted.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('File size exceeds the maximum limit of 5 MB.');
      return;
    }

    setUploadingType(documentType);
    setError('');
    setSuccess('');

    const formData = new FormData();
    formData.append('applicationId', appId);
    formData.append('documentType', documentType);
    formData.append('file', file);

    try {
      const { data } = await API.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (data.success) {
        setSuccess(`Uploaded ${file.name} successfully.`);
        await reloadData();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload document file.');
    } finally {
      setUploadingType(null);
    }
  };

  const handleDeleteDoc = async (docId) => {
    if (!window.confirm('Are you sure you want to remove this uploaded document?')) return;
    try {
      const { data } = await API.delete(`/documents/${docId}`);
      if (data.success) {
        setSuccess('Document removed successfully.');
        await reloadData();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete document.');
    }
  };

  const uploadedCount = documents.filter((d) => REQUIRED_DOCS.some((r) => r.type === d.documentType)).length;
  const isComplete = uploadedCount >= REQUIRED_DOCS.length;

  if (loading) {
    return (
      <div className="w-full px-4 py-12 text-center text-sm text-muted-foreground">
        Loading document upload portal...
      </div>
    );
  }

  return (
    <div className="w-full px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <span className="text-xs font-semibold text-secondary uppercase tracking-wider">
            Applicant Portal
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl mt-0.5">
            Upload Application Documents
          </h1>
          <p className="text-sm text-muted-foreground">
            Attach official identity and address proofs. Maximum 5 MB per scan (PDF/JPG/PNG).
          </p>
        </div>

        {application?.applicationId && (
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 shadow-sm text-xs">
            <span className="text-muted-foreground">Application:</span>
            <span className="font-mono font-bold text-foreground">{application.applicationId}</span>
          </div>
        )}
      </div>

      {/* Progress Card */}
      <div className="rounded-xl border border-border bg-card p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-foreground">Upload Completeness</h3>
            <span className="rounded-full bg-info-soft px-2 py-0.5 text-xs font-bold text-info">
              {uploadedCount} of {REQUIRED_DOCS.length} Required
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {isComplete
              ? 'All required documents have been uploaded! You can now book your verification appointment.'
              : 'Please attach all mandatory proofs below to proceed to appointment scheduling.'}
          </p>
        </div>

        {isComplete && (
          <Link to={`/appointments?appId=${appId}`}>
            <Button variant="secondary" size="md" className="shrink-0">
              <Calendar className="size-4" /> Book Appointment <ArrowRight className="size-4" />
            </Button>
          </Link>
        )}
      </div>

      {/* Feedback Messages */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive-soft p-4 text-sm text-destructive">
          <AlertCircle className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-success/30 bg-success-soft p-4 text-sm text-success">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Documents Upload Grid */}
      <div className="space-y-4">
        {REQUIRED_DOCS.map((doc) => {
          const uploaded = documents.find((d) => d.documentType === doc.type);
          const isUploading = uploadingType === doc.type;

          return (
            <div
              key={doc.type}
              className={`rounded-xl border p-5 sm:p-6 transition-all ${
                uploaded
                  ? 'border-border bg-card shadow-sm'
                  : 'border-dashed border-border bg-muted/20'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                
                {/* Document Information */}
                <div className="space-y-1 max-w-lg">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`grid size-7 place-items-center rounded-md text-xs ${
                        uploaded
                          ? 'bg-success-soft text-success'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {uploaded ? <CheckCircle2 className="size-4" /> : <Upload className="size-3.5" />}
                    </div>
                    <h4 className="text-sm font-semibold text-foreground">{doc.label}</h4>
                    {uploaded && <StatusBadge status={uploaded.status} />}
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed pl-9">
                    {doc.hint}
                  </p>
                </div>

                {/* Uploaded File Pill or File Input */}
                <div className="flex items-center gap-3 shrink-0">
                  {uploaded ? (
                    <div className="flex items-center gap-3 bg-muted/40 border border-border px-3 py-2 rounded-lg text-xs">
                      <FileText className="size-4 text-secondary shrink-0" />
                      <div className="min-w-0">
                        <span className="font-medium text-foreground truncate block max-w-[140px] sm:max-w-[200px]">
                          {uploaded.fileName || 'Uploaded Document'}
                        </span>
                        <span className="text-[10px] text-muted-foreground block font-mono">
                          {new Date(uploaded.uploadedAt).toLocaleDateString()}
                        </span>
                      </div>
                      <a
                        href={`${(import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')}/api/v1/documents/${uploaded._id}/view?token=${localStorage.getItem('token') || ''}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors ml-2"
                        title="View / Download file"
                      >
                        <Eye className="size-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => handleDeleteDoc(uploaded._id)}
                        className="rounded p-1 text-muted-foreground hover:bg-destructive-soft hover:text-destructive transition-colors ml-1"
                        title="Delete file"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div>
                      <label className="cursor-pointer">
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          disabled={isUploading}
                          onChange={(e) => {
                            if (e.target.files?.[0]) {
                              handleFileUpload(doc.type, e.target.files[0]);
                            }
                          }}
                          className="sr-only"
                        />
                        <span className="inline-flex items-center justify-center gap-1.5 rounded-md border border-input bg-card px-3.5 py-1.5 text-xs font-medium text-foreground shadow-sm hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer select-none">
                          <Upload className="size-3.5" />
                          {isUploading ? 'Uploading...' : 'Choose File'}
                        </span>
                      </label>
                    </div>
                  )}
                </div>

              </div>

              {/* Officer Comment if rejected */}
              {uploaded && uploaded.status === 'REJECTED' && uploaded.verificationComment && (
                <div className="mt-3 rounded-lg border border-destructive/30 bg-destructive-soft p-3 text-xs text-destructive">
                  <strong>Officer note:</strong> {uploaded.verificationComment}. Please delete and re-upload a clear file.
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Navigation */}
      <div className="flex items-center justify-between pt-4 border-t border-border">
        <Link to="/dashboard">
          <Button variant="outline" size="md">
            Back to Dashboard
          </Button>
        </Link>

        {isComplete && (
          <Link to={`/appointments?appId=${appId}`}>
            <Button variant="secondary" size="md">
              Proceed to Appointment Booking <ArrowRight className="size-4" />
            </Button>
          </Link>
        )}
      </div>

    </div>
  );
};

export default DocumentUpload;
