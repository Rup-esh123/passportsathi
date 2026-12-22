const axios = require('axios');
const fs = require('fs');
const path = require('path');
const FormData = require('form-data');

const BASE_URL = 'http://localhost:5000/api/v1';

let applicantAToken, applicantBToken, officerToken, adminToken;
let applicantAId, applicantBId;
let applicationAId, applicationBId;
let passportIdA;

const testResults = [];

function recordTest(name, passed, detail = '') {
  testResults.push({ name, status: passed ? 'PASSED ✅' : 'FAILED ❌', detail });
  console.log(`[TEST] ${name}: ${passed ? 'PASSED ✅' : 'FAILED ❌'} ${detail ? `(${detail})` : ''}`);
}

async function runVerification() {
  console.log('\n======================================================');
  console.log(' STARTING RIGOROUS E2E & SECURITY VERIFICATION PASS');
  console.log('======================================================\n');

  try {
    // 1. Auth & Registration Test
    console.log('--- Phase 1: Authentication & User Registration ---');
    
    // Register Applicant A
    const regResA = await axios.post(`${BASE_URL}/auth/register`, {
      name: 'Applicant Alpha',
      email: `alpha_${Date.now()}@passport.dev`,
      phone: '+1-555-0101',
      password: 'Password123!',
      role: 'applicant'
    });
    applicantAToken = regResA.data.token;
    applicantAId = regResA.data.user.id;
    recordTest('Applicant A Registration & JWT Token', regResA.data.success && regResA.data.user.role === 'applicant');

    // Register Applicant B (For Authorization Testing)
    const regResB = await axios.post(`${BASE_URL}/auth/register`, {
      name: 'Applicant Beta',
      email: `beta_${Date.now()}@passport.dev`,
      phone: '+1-555-0102',
      password: 'Password123!',
      role: 'applicant'
    });
    applicantBToken = regResB.data.token;
    applicantBId = regResB.data.user.id;
    recordTest('Applicant B Registration', regResB.data.success);

    // Login Officer
    const loginOff = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'officer@passport.dev',
      password: 'Password123!'
    });
    officerToken = loginOff.data.token;
    recordTest('Officer Login', loginOff.data.user.role === 'officer');

    // Login Admin
    const loginAdm = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'admin@passport.dev',
      password: 'Password123!'
    });
    adminToken = loginAdm.data.token;
    recordTest('Admin Login', loginAdm.data.user.role === 'admin');

    // 2. Application Draft & Submission Completeness Check
    console.log('\n--- Phase 2: Application Draft & Completeness Check ---');
    const draftRes = await axios.post(`${BASE_URL}/applications/draft`, {
      applicationType: 'NEW',
      personalDetails: {
        givenName: 'Applicant',
        surname: 'Alpha',
        dob: '1995-08-20',
        gender: 'MALE',
        placeOfBirth: 'Metro City',
        maritalStatus: 'SINGLE',
        aadharNumber: '112233445566'
      },
      contactDetails: {
        email: 'alpha@passport.dev',
        phone: '+1-555-0101',
        street: '123 Main St',
        city: 'Metro City',
        state: 'Delhi',
        pincode: '110001'
      },
      familyDetails: {
        fatherName: 'Father Alpha',
        motherName: 'Mother Alpha'
      }
    }, { headers: { Authorization: `Bearer ${applicantAToken}` } });

    applicationAId = draftRes.data.application._id;
    recordTest('Create & Save Draft Application', draftRes.data.success && draftRes.data.application.status === 'DRAFT');

    // Attempt Submission BEFORE Uploading Documents -> MUST BE BLOCKED
    try {
      await axios.post(`${BASE_URL}/applications/${applicationAId}/submit`, {}, {
        headers: { Authorization: `Bearer ${applicantAToken}` }
      });
      recordTest('Submission Completeness Check (Missing Docs)', false, 'Submission should have failed');
    } catch (err) {
      const isBlocked = err.response?.status === 400 && err.response?.data?.message?.includes('Missing mandatory documents');
      recordTest('Submission Completeness Check (Missing Docs)', isBlocked, err.response?.data?.message);
    }

    // 3. Document Upload (Upload required 4 docs for NEW application)
    console.log('\n--- Phase 3: Document Uploads ---');
    const sampleFilePath = path.join(__dirname, 'test_dummy_doc.pdf');
    fs.writeFileSync(sampleFilePath, '%PDF-1.4 Test PDF Document Content');

    const docTypes = ['IDENTITY', 'ADDRESS', 'DOB', 'PHOTO'];
    for (const docType of docTypes) {
      const form = new FormData();
      form.append('applicationId', applicationAId);
      form.append('documentType', docType);
      form.append('file', fs.createReadStream(sampleFilePath));

      const uploadRes = await axios.post(`${BASE_URL}/documents/upload`, form, {
        headers: {
          Authorization: `Bearer ${applicantAToken}`,
          ...form.getHeaders()
        }
      });
      recordTest(`Upload ${docType} Document`, uploadRes.data.success);
    }

    // Now Submit Application -> SHOULD SUCCEED & GENERATE Application ID
    const submitRes = await axios.post(`${BASE_URL}/applications/${applicationAId}/submit`, {}, {
      headers: { Authorization: `Bearer ${applicantAToken}` }
    });
    passportIdA = submitRes.data.applicationId;
    const hasValidAppId = passportIdA && passportIdA.startsWith('PAS-');
    recordTest('Submit Application & PAS-YYYY-NNNNNN Auto ID Generator', submitRes.data.success && hasValidAppId, `Generated ID: ${passportIdA}`);

    // 4. Appointment Booking & Double-Booking Prevention Test
    console.log('\n--- Phase 4: Appointment Booking & Slot Collision Protection ---');
    const testCenter = 'Passport Seva Kendra - Metro Central';
    const testDate = new Date(Date.now() + 86400000 * (10 + Math.floor(Math.random() * 100))).toISOString().split('T')[0];
    const testTime = '10:00 AM';

    const bookResA = await axios.post(`${BASE_URL}/appointments/book`, {
      applicationId: applicationAId,
      center: testCenter,
      date: testDate,
      time: testTime
    }, { headers: { Authorization: `Bearer ${applicantAToken}` } });
    recordTest('Applicant A Book Appointment Slot', bookResA.data.success);

    // Create Draft for Applicant B & Upload Docs to attempt booking the EXACT SAME SLOT
    const draftResB = await axios.post(`${BASE_URL}/applications/draft`, {
      applicationType: 'NEW',
      personalDetails: { givenName: 'Applicant', surname: 'Beta', dob: '1996-01-01', gender: 'FEMALE', aadharNumber: '999988887777' },
      contactDetails: { email: 'beta@passport.dev', phone: '+1-555-0102', street: '456 Side St', city: 'West City', state: 'Delhi', pincode: '110002' },
      familyDetails: { fatherName: 'Father Beta', motherName: 'Mother Beta' }
    }, { headers: { Authorization: `Bearer ${applicantBToken}` } });
    applicationBId = draftResB.data.application._id;

    for (const docType of docTypes) {
      const form = new FormData();
      form.append('applicationId', applicationBId);
      form.append('documentType', docType);
      form.append('file', fs.createReadStream(sampleFilePath));
      await axios.post(`${BASE_URL}/documents/upload`, form, { headers: { Authorization: `Bearer ${applicantBToken}`, ...form.getHeaders() } });
    }
    await axios.post(`${BASE_URL}/applications/${applicationBId}/submit`, {}, { headers: { Authorization: `Bearer ${applicantBToken}` } });

    // Attempt Double Booking for Applicant B on same center, date, time -> MUST RETURN 409 CONFLICT!
    try {
      await axios.post(`${BASE_URL}/appointments/book`, {
        applicationId: applicationBId,
        center: testCenter,
        date: testDate,
        time: testTime
      }, { headers: { Authorization: `Bearer ${applicantBToken}` } });
      recordTest('Double Booking Conflict Rejection', false, 'Double booking was incorrectly allowed');
    } catch (err) {
      const isConflict = err.response?.status === 409 && err.response?.data?.message?.includes('already booked');
      recordTest('Double Booking Conflict Rejection (409 Conflict)', isConflict, err.response?.data?.message);
    }

    // 5. Officer Verification & State Machine Advancement
    console.log('\n--- Phase 5: Officer Verification Workflow ---');
    const queueRes = await axios.get(`${BASE_URL}/officer/applications`, {
      headers: { Authorization: `Bearer ${officerToken}` }
    });
    const foundInQueue = queueRes.data.applications.some(a => a._id === applicationAId);
    recordTest('Officer Applications Queue Search', queueRes.data.success && foundInQueue);

    // Officer Update Application Status to APPROVED
    const statusUpdateRes = await axios.patch(`${BASE_URL}/officer/applications/${applicationAId}/status`, {
      status: 'APPROVED',
      comment: 'All documents verified and background check cleared.'
    }, { headers: { Authorization: `Bearer ${officerToken}` } });
    recordTest('Officer Update Status to APPROVED & Write StatusHistory', statusUpdateRes.data.success && statusUpdateRes.data.application.status === 'APPROVED');

    // 6. Applicant Tracking & Notifications
    console.log('\n--- Phase 6: Public Tracking & In-App Notifications ---');
    const trackRes = await axios.get(`${BASE_URL}/applications/track/${passportIdA}`);
    const hasApprovedTimeline = trackRes.data.timeline.some(t => t.status === 'APPROVED');
    recordTest('Public Status Tracker Timeline (/track)', trackRes.data.success && hasApprovedTimeline);

    const notifRes = await axios.get(`${BASE_URL}/notifications`, {
      headers: { Authorization: `Bearer ${applicantAToken}` }
    });
    const hasNotif = notifRes.data.notifications.length > 0;
    recordTest('In-App Notification Generation for Applicant', notifRes.data.success && hasNotif, `Notification Count: ${notifRes.data.count}`);

    // 7. Admin Metrics & Applications List
    console.log('\n--- Phase 7: Admin Oversight & Chart.js Metrics ---');
    const adminStatsRes = await axios.get(`${BASE_URL}/admin/stats`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    recordTest('Admin Dashboard Analytics API (/admin/stats)', adminStatsRes.data.success && adminStatsRes.data.stats.totalApplications > 0);

    const adminAppsRes = await axios.get(`${BASE_URL}/admin/applications`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    recordTest('Admin Master Applications List (/admin/applications)', adminAppsRes.data.success && adminAppsRes.data.count > 0);

    // 8. Security Authorization Edge Case Verification
    console.log('\n--- Phase 8: Strict Security & Authorization Edge Cases ---');

    // Edge Case 1: Applicant B attempting to read Applicant A's application by ID
    try {
      await axios.get(`${BASE_URL}/applications/${applicationAId}`, {
        headers: { Authorization: `Bearer ${applicantBToken}` }
      });
      recordTest('Authorization Guard: Applicant viewing another applicant data', false, 'Access was granted when it should be forbidden');
    } catch (err) {
      const isForbidden = err.response?.status === 403;
      recordTest('Authorization Guard: Applicant viewing another applicant data (403 Forbidden)', isForbidden, err.response?.data?.message);
    }

    // Edge Case 2: Non-Admin (Applicant A) attempting to hit /admin/stats endpoint
    try {
      await axios.get(`${BASE_URL}/admin/stats`, {
        headers: { Authorization: `Bearer ${applicantAToken}` }
      });
      recordTest('Authorization Guard: Non-admin hitting /admin/* API', false, 'Access was granted to applicant');
    } catch (err) {
      const isForbidden = err.response?.status === 403;
      recordTest('Authorization Guard: Non-admin hitting /admin/* API (403 Forbidden)', isForbidden, err.response?.data?.message);
    }

    // Clean up temporary dummy file
    if (fs.existsSync(sampleFilePath)) fs.unlinkSync(sampleFilePath);

    console.log('\n======================================================');
    console.log(' E2E VERIFICATION SUMMARY');
    console.log('======================================================');
    const passedCount = testResults.filter(t => t.status.includes('PASSED')).length;
    console.log(`Total Checks: ${testResults.length} | Passed: ${passedCount} | Failed: ${testResults.length - passedCount}`);
    console.log('======================================================\n');

  } catch (globalErr) {
    console.error('[E2E Error]', globalErr.response?.data || globalErr.message);
  }
}

runVerification();
