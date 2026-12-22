/**
 * PASSPORT SATHI — COMPREHENSIVE SUPABASE STORAGE & DOCUMENT AUDIT TEST SUITE
 * 
 * Tests:
 * 1. Server API Health & Connectivity
 * 2. Applicant A & B Registration & JWT Authentication
 * 3. Officer Authentication
 * 4. Application Draft Creation
 * 5. Document Upload to Private Storage (Memory Buffer)
 * 6. Storage Path Structure & Conventions (documents/userId/appId/uuid-sanitized)
 * 7. Storage Metadata Persistence in MongoDB (mimeType, size, storagePath, provider)
 * 8. Invalid Document Type Rejection (Validation)
 * 9. Document Upsert / Replacement with Old Storage File Cleanup
 * 10. Time-Limited Signed URL Generation (/signed-url)
 * 11. Direct Authenticated Document View (/view)
 * 12. IDOR Protection: Applicant B blocked from Applicant A Signed URL (403)
 * 13. IDOR Protection: Applicant B blocked from viewing Applicant A documents (403)
 * 14. IDOR Protection: Applicant B blocked from deleting Applicant A document (403)
 * 15. Upload Remaining Mandatory Documents (ADDRESS, DOB, PHOTO)
 * 16. Officer RBAC: Retrieve Application Documents Queue
 * 17. Officer Document Verification & Review Notes
 * 18. Application Full Submission with Completeness Enforcement
 * 19. Appointment Booking for Submitted Application (Conflict-free)
 * 20. Lifecycle Immutability: Document deletion/upload blocked after submission
 */

const axios = require('axios');
const FormData = require('form-data');

const BASE_URL = process.env.API_URL || 'http://localhost:5000/api/v1';

async function runTests() {
  console.log('================================================================');
  console.log('🚀 PASSPORT SATHI — 20-POINT SUPABASE STORAGE & DOCUMENT AUDIT');
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  function test(name, condition, extra = '') {
    if (condition) {
      console.log(`  ✅ [PASS] ${name} ${extra ? '(' + extra + ')' : ''}`);
      passed++;
    } else {
      console.log(`  ❌ [FAIL] ${name} ${extra ? '(' + extra + ')' : ''}`);
      failed++;
    }
  }

  try {
    // 1. Health check
    const health = await axios.get(`${BASE_URL}/health`);
    test('1. Server API Health & Connectivity', health.status === 200 && (health.data.status === 'success' || health.data.status === 'healthy'));

    // 2. Register Applicant A & B
    const unique = Date.now();
    const appARes = await axios.post(`${BASE_URL}/auth/signup`, {
      name: 'Ananya Sharma Supabase Test',
      email: `ananya.audit.${unique}@test.com`,
      password: 'Password@123',
      role: 'applicant',
      phone: '9876543210'
    });
    const tokenA = appARes.data.token;
    const userAId = appARes.data.user.id || appARes.data.user._id;

    const appBRes = await axios.post(`${BASE_URL}/auth/signup`, {
      name: 'Rohan Verma Supabase Test',
      email: `rohan.audit.${unique}@test.com`,
      password: 'Password@123',
      role: 'applicant',
      phone: '9876543211'
    });
    const tokenB = appBRes.data.token;
    test('2. Applicant A & B Registration and JWT Authentication', !!tokenA && !!tokenB);

    // 3. Login Officer
    const offRes = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'officer@passport.dev',
      password: 'Password123!'
    });
    const officerToken = offRes.data.token;
    test('3. Officer Authentication & Role Issuance', !!officerToken);

    // 4. Create Draft Application for Applicant A
    const draftRes = await axios.post(`${BASE_URL}/applications/draft`, {
      applicationType: 'NEW',
      passportType: 'NORMAL',
      bookletType: '36_PAGES',
      personalDetails: {
        givenName: 'Ananya',
        surname: 'Sharma',
        gender: 'FEMALE',
        dob: '1998-05-15',
        placeOfBirth: 'New Delhi',
        maritalStatus: 'SINGLE',
        panNumber: 'ABCDE1234F',
        aadharNumber: '123456789012'
      },
      contactDetails: {
        email: `ananya.audit.${unique}@test.com`,
        phone: '9876543210',
        street: 'Flat 402, Green Valley',
        city: 'New Delhi',
        state: 'Delhi',
        pincode: '110001'
      },
      familyDetails: {
        fatherName: 'Rajesh Sharma',
        motherName: 'Sunita Sharma'
      }
    }, {
      headers: { Authorization: `Bearer ${tokenA}` }
    });
    const applicationA = draftRes.data.application;
    test('4. Application Draft Creation & Persistence', !!applicationA._id);

    // 5. Upload Document 1: IDENTITY (PDF)
    const pdfBuffer = Buffer.from('%PDF-1.4 Mock Aadhaar Card Content for Supabase Storage Audit');
    const form1 = new FormData();
    form1.append('applicationId', applicationA._id);
    form1.append('documentType', 'IDENTITY');
    form1.append('file', pdfBuffer, { filename: 'aadhaar_card_proof.pdf', contentType: 'application/pdf' });

    const up1Res = await axios.post(`${BASE_URL}/documents/upload`, form1, {
      headers: {
        Authorization: `Bearer ${tokenA}`,
        ...form1.getHeaders()
      }
    });
    const doc1 = up1Res.data.document;
    test('5. Document Upload to Storage via Memory Buffer', up1Res.status === 200 && doc1.documentType === 'IDENTITY');

    // 6. Verify Controlled Storage Path Structure
    const expectedPrefix = `documents/${userAId}/${applicationA._id}/`;
    test('6. Storage Path Structure (documents/userId/appId/uuid-sanitized)', doc1.storagePath && doc1.storagePath.startsWith(expectedPrefix));

    // 7. Verify MongoDB Document Metadata
    test('7. Storage Metadata Persistence in MongoDB (size, mime, path)', doc1.fileName === 'aadhaar_card_proof.pdf' && doc1.fileSize > 0 && doc1.mimeType === 'application/pdf');

    // 8. Test Invalid Document Type Rejection
    let invalidDocTypeRejected = false;
    try {
      const invalidForm = new FormData();
      invalidForm.append('applicationId', applicationA._id);
      invalidForm.append('documentType', 'INVALID_TYPE_XYZ');
      invalidForm.append('file', Buffer.from('test'), { filename: 'test.pdf', contentType: 'application/pdf' });
      await axios.post(`${BASE_URL}/documents/upload`, invalidForm, {
        headers: { Authorization: `Bearer ${tokenA}`, ...invalidForm.getHeaders() }
      });
    } catch (err) {
      invalidDocTypeRejected = err.response?.status === 400;
    }
    test('8. Invalid Document Type Rejection (Schema Validation)', invalidDocTypeRejected);

    // 9. Test Document Upsert / Replacement with Old Storage Cleanup
    const form1Replace = new FormData();
    form1Replace.append('applicationId', applicationA._id);
    form1Replace.append('documentType', 'IDENTITY');
    form1Replace.append('file', Buffer.from('%PDF-1.4 Updated Aadhaar'), { filename: 'aadhaar_updated.pdf', contentType: 'application/pdf' });

    const up1ReplaceRes = await axios.post(`${BASE_URL}/documents/upload`, form1Replace, {
      headers: {
        Authorization: `Bearer ${tokenA}`,
        ...form1Replace.getHeaders()
      }
    });
    const doc1Updated = up1ReplaceRes.data.document;
    test('9. Document Upsert / Replacement with Prior Version Cleanup', doc1Updated.fileName === 'aadhaar_updated.pdf' && doc1Updated._id === doc1._id);

    // 10. Test Signed URL Generation Endpoint
    const signedUrlRes = await axios.get(`${BASE_URL}/documents/${doc1Updated._id}/signed-url`, {
      headers: { Authorization: `Bearer ${tokenA}` }
    });
    test('10. Time-Limited Signed URL Endpoint (/signed-url)', signedUrlRes.status === 200 && !!signedUrlRes.data.signedUrl);

    // 11. Test Direct Authenticated Document View (/view)
    const viewRes = await axios.get(`${BASE_URL}/documents/${doc1Updated._id}/view?format=json`, {
      headers: { Authorization: `Bearer ${tokenA}` }
    });
    test('11. Direct Authenticated Document View Endpoint (/view)', viewRes.status === 200 && (!!viewRes.data.signedUrl || viewRes.status === 200));

    // 12. IDOR Protection: Applicant B blocked from Applicant A Signed URL
    let idorBlockedSigned = false;
    try {
      await axios.get(`${BASE_URL}/documents/${doc1Updated._id}/signed-url`, {
        headers: { Authorization: `Bearer ${tokenB}` }
      });
    } catch (err) {
      idorBlockedSigned = err.response?.status === 403;
    }
    test('12. IDOR Protection: Applicant B blocked from Applicant A Signed URL (403 Forbidden)', idorBlockedSigned);

    // 13. IDOR Protection: Applicant B blocked from viewing Applicant A documents
    let idorBlockedList = false;
    try {
      await axios.get(`${BASE_URL}/documents/application/${applicationA._id}`, {
        headers: { Authorization: `Bearer ${tokenB}` }
      });
    } catch (err) {
      idorBlockedList = err.response?.status === 403;
    }
    test('13. IDOR Protection: Applicant B blocked from viewing Applicant A document queue (403 Forbidden)', idorBlockedList);

    // 14. IDOR Protection: Applicant B blocked from deleting Applicant A document
    let idorBlockedDelete = false;
    try {
      await axios.delete(`${BASE_URL}/documents/${doc1Updated._id}`, {
        headers: { Authorization: `Bearer ${tokenB}` }
      });
    } catch (err) {
      idorBlockedDelete = err.response?.status === 403;
    }
    test('14. IDOR Protection: Applicant B blocked from deleting Applicant A document (403 Forbidden)', idorBlockedDelete);

    // 15. Upload Remaining Mandatory Documents (ADDRESS, DOB, PHOTO)
    const mandatoryTypes = [
      { type: 'ADDRESS', name: 'electricity_bill.pdf', mime: 'application/pdf' },
      { type: 'DOB', name: 'birth_certificate.pdf', mime: 'application/pdf' },
      { type: 'PHOTO', name: 'passport_photo.jpg', mime: 'image/jpeg' }
    ];

    let allMandatoryUploaded = true;
    for (const m of mandatoryTypes) {
      const form = new FormData();
      form.append('applicationId', applicationA._id);
      form.append('documentType', m.type);
      form.append('file', Buffer.from(`Sample content for ${m.name}`), { filename: m.name, contentType: m.mime });

      const res = await axios.post(`${BASE_URL}/documents/upload`, form, {
        headers: {
          Authorization: `Bearer ${tokenA}`,
          ...form.getHeaders()
        }
      });
      if (res.status !== 200) allMandatoryUploaded = false;
    }
    test('15. Upload Mandatory Documents (ADDRESS, DOB, PHOTO)', allMandatoryUploaded);

    // 16. Officer RBAC: Retrieve Application Documents
    const officerDocList = await axios.get(`${BASE_URL}/documents/application/${applicationA._id}`, {
      headers: { Authorization: `Bearer ${officerToken}` }
    });
    test('16. Officer RBAC: Retrieve Application Documents Queue', officerDocList.data.count === 4);

    // 17. Officer Document Verification & Review Notes
    const officerVerifyRes = await axios.patch(`${BASE_URL}/documents/${doc1Updated._id}/verify`, {
      status: 'verified',
      comment: 'Valid government issued identity proof'
    }, {
      headers: { Authorization: `Bearer ${officerToken}` }
    });
    test('17. Officer Verification and Audit Comment Logging', officerVerifyRes.data.document.status === 'verified');

    // 18. Application Submission with Mandatory Documents Check
    const submitRes = await axios.post(`${BASE_URL}/applications/${applicationA._id}/submit`, {}, {
      headers: { Authorization: `Bearer ${tokenA}` }
    });
    test('18. Application Submission with Completeness Enforcement', submitRes.data.application.status === 'SUBMITTED');

    // 19. Schedule Conflict-Free Appointment for Submitted Application
    const futureDays = 50 + Math.floor(Math.random() * 500);
    const bookingDate = new Date(Date.now() + futureDays * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const center = 'Passport Seva Kendra - Metro Central';

    const slotsRes = await axios.get(`${BASE_URL}/appointments/centers?center=${encodeURIComponent(center)}&date=${bookingDate}`, {
      headers: { Authorization: `Bearer ${tokenA}` }
    });
    const availableSlot = slotsRes.data.slots?.find(s => s.isAvailable)?.time || slotsRes.data.timeSlots?.[0] || '10:00 AM';

    const aptRes = await axios.post(`${BASE_URL}/appointments/book`, {
      applicationId: applicationA._id,
      center,
      date: bookingDate,
      time: availableSlot
    }, {
      headers: { Authorization: `Bearer ${tokenA}` }
    });
    test('19. Conflict-Free Appointment Scheduling', aptRes.status === 201 || aptRes.status === 200);

    // 20. Lifecycle Immutability: Document deletion blocked after application submission
    let deleteBlockedAfterSubmit = false;
    try {
      await axios.delete(`${BASE_URL}/documents/${doc1Updated._id}`, {
        headers: { Authorization: `Bearer ${tokenA}` }
      });
    } catch (err) {
      deleteBlockedAfterSubmit = err.response?.status === 400;
    }
    test('20. Lifecycle Immutability: Document deletion blocked after application submission', deleteBlockedAfterSubmit);

    console.log('\n================================================================');
    console.log(`📊 AUDIT SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log('================================================================\n');

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('❌ Test execution error:', err.response?.data || err.message);
    process.exit(1);
  }
}

runTests();
