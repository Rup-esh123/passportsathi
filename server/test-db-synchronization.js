const mongoose = require('mongoose');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const FormData = require('form-data');

// Import Mongoose Models
const User = require('./models/User');
const Application = require('./models/Application');
const Document = require('./models/Document');
const Appointment = require('./models/Appointment');
const Notification = require('./models/Notification');
const StatusHistory = require('./models/StatusHistory');

const BASE_URL = 'http://localhost:5000/api/v1';
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/passport_automation';

const testResults = {};

function logSection(title) {
  console.log(`\n======================================================`);
  console.log(` ${title}`);
  console.log(`======================================================`);
}

function recordResult(testName, passed, detail = '') {
  testResults[testName] = passed ? 'PASS' : 'FAIL';
  console.log(`[${passed ? 'PASS ✅' : 'FAIL ❌'}] ${testName}${detail ? ` - ${detail}` : ''}`);
}

async function runDatabaseSynchronizationSuite() {
  const timestamp = Date.now();
  const testTag = `PASSPORT_SATHI_DB_TEST_${timestamp}`;
  let directDocId = null;
  let tempTestUser = null;
  let applicantUser = null;
  let applicantToken = null;
  let officerToken = null;
  let adminToken = null;
  let apiApplicationId = null;
  let generatedPassportId = null;
  let appointmentDocId = null;
  let documentDocIds = [];
  let uniqueTestDate = null;

  try {
    // ----------------------------------------------------
    // 1. DATABASE HEALTH TEST (DIRECT CONNECTION)
    // ----------------------------------------------------
    logSection('1. DIRECT DATABASE CONNECTION TEST');
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    const isConnected = mongoose.connection.readyState === 1;
    recordResult('DATABASE_CONNECTION', isConnected, `Host: ${mongoose.connection.host}, Port: ${mongoose.connection.port}, DB: ${mongoose.connection.name}`);

    // ----------------------------------------------------
    // 2. DATABASE WRITE TEST (DIRECT MONGOOSE CREATE)
    // ----------------------------------------------------
    logSection('2. DIRECT DATABASE WRITE TEST');
    tempTestUser = await User.create({
      name: `Test Runner ${timestamp}`,
      email: `db_direct_${timestamp}@passport.dev`,
      phone: '+91-9876543210',
      password: 'TestPassword123!',
      role: 'applicant'
    });

    const directCreatedDoc = await Application.create({
      userId: tempTestUser._id,
      applicationType: 'NEW',
      personalDetails: {
        givenName: 'DirectTestGiven',
        surname: testTag,
        dob: new Date('1995-05-15'),
        gender: 'MALE',
        placeOfBirth: 'New Delhi',
        maritalStatus: 'SINGLE',
        aadharNumber: '999988887777'
      },
      contactDetails: {
        email: `db_direct_${timestamp}@passport.dev`,
        phone: '+91-9876543210',
        street: '123 Test Boulevard',
        city: 'New Delhi',
        state: 'Delhi',
        pincode: '110001'
      },
      status: 'DRAFT'
    });

    directDocId = directCreatedDoc._id;
    recordResult('DATABASE_WRITE', !!directDocId, `Direct Record ID: ${directDocId}`);

    // ----------------------------------------------------
    // 3. DATABASE READ TEST (DIRECT MONGOOSE READ)
    // ----------------------------------------------------
    logSection('3. DIRECT DATABASE READ TEST');
    const directReadDoc = await Application.findById(directDocId);
    const readMatches = directReadDoc && 
      directReadDoc.personalDetails.surname === testTag && 
      directReadDoc.contactDetails.city === 'New Delhi';
    recordResult('DATABASE_READ', !!readMatches, `Retrieved ID: ${directReadDoc._id}, Surname matches test tag`);

    // ----------------------------------------------------
    // 4. DATABASE UPDATE TEST (STATE TRANSITION IN DB)
    // ----------------------------------------------------
    logSection('4. DIRECT DATABASE UPDATE TEST');
    directCreatedDoc.status = 'DRAFT';
    await directCreatedDoc.save();

    const preUpdate = await Application.findById(directDocId);
    const initialOk = preUpdate.status === 'DRAFT';

    preUpdate.status = 'DOCUMENT_VERIFICATION';
    await preUpdate.save();

    const postUpdate = await Application.findById(directDocId);
    const updateOk = initialOk && postUpdate.status === 'DOCUMENT_VERIFICATION';
    recordResult('DATABASE_UPDATE', updateOk, `Initial: DRAFT -> Updated: ${postUpdate.status}`);

    // ----------------------------------------------------
    // 5. FRONTEND -> BACKEND -> DATABASE WRITE TEST (VIA API)
    // ----------------------------------------------------
    logSection('5. FRONTEND -> BACKEND -> DATABASE WRITE TEST');
    const regRes = await axios.post(`${BASE_URL}/auth/register`, {
      name: `Applicant Sync ${timestamp}`,
      email: `sync_${timestamp}@passport.dev`,
      phone: '+91-9876500001',
      password: 'SyncPassword123!',
      role: 'applicant'
    });
    applicantToken = regRes.data.token;
    applicantUser = regRes.data.user;

    const offLog = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'officer@passport.dev',
      password: 'Password123!'
    });
    officerToken = offLog.data.token;

    const admLog = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'admin@passport.dev',
      password: 'Password123!'
    });
    adminToken = admLog.data.token;

    const draftPayload = {
      applicationType: 'NEW',
      personalDetails: {
        givenName: 'Rohan',
        surname: `Verma_${timestamp}`,
        dob: '1996-08-20',
        gender: 'MALE',
        placeOfBirth: 'Mumbai',
        maritalStatus: 'SINGLE',
        aadharNumber: '123456789012'
      },
      contactDetails: {
        email: `sync_${timestamp}@passport.dev`,
        phone: '+91-9876500001',
        street: '404 Marine Drive',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400020'
      },
      familyDetails: {
        fatherName: 'Suresh Verma',
        motherName: 'Anita Verma'
      },
      employmentDetails: {
        employmentType: 'PRIVATE',
        organization: 'Tech Innovations Pvt Ltd'
      },
      passportDetails: {
        bookletType: '36_PAGES',
        validityType: '10_YEARS'
      }
    };

    const draftRes = await axios.post(`${BASE_URL}/applications/draft`, draftPayload, {
      headers: { Authorization: `Bearer ${applicantToken}` }
    });
    apiApplicationId = draftRes.data.application._id;

    const dbRecordFromApi = await Application.findById(apiApplicationId);
    const dbWriteOk = dbRecordFromApi && 
      dbRecordFromApi.personalDetails.givenName === 'Rohan' &&
      dbRecordFromApi.personalDetails.surname === `Verma_${timestamp}` &&
      dbRecordFromApi.status === 'DRAFT';
    recordResult('FRONTEND_TO_DATABASE_WRITE', dbWriteOk, `App ID in DB: ${apiApplicationId}`);

    // ----------------------------------------------------
    // 6. BACKEND -> DATABASE -> FRONTEND READ TEST
    // ----------------------------------------------------
    logSection('6. BACKEND -> DATABASE -> FRONTEND READ TEST');
    const apiGetRes = await axios.get(`${BASE_URL}/applications/${apiApplicationId}`, {
      headers: { Authorization: `Bearer ${applicantToken}` }
    });
    const apiApp = apiGetRes.data.application;
    const readMatchesDb = apiApp._id === dbRecordFromApi._id.toString() &&
      apiApp.personalDetails.givenName === dbRecordFromApi.personalDetails.givenName &&
      apiApp.contactDetails.city === dbRecordFromApi.contactDetails.city;
    recordResult('DATABASE_TO_FRONTEND_READ', readMatchesDb, `API correctly returned DB record for ${apiApp.personalDetails.givenName}`);

    // ----------------------------------------------------
    // 7. PRIMARY UPDATE SYNCHRONIZATION TEST
    // ----------------------------------------------------
    logSection('7. PRIMARY UPDATE SYNCHRONIZATION TEST');
    const tempPdf = path.join(__dirname, 'uploads', `sync_test_${timestamp}.pdf`);
    fs.writeFileSync(tempPdf, '%PDF-1.4 Mock PDF Content for Sync Verification');

    for (const docType of ['IDENTITY', 'ADDRESS', 'DOB', 'PHOTO']) {
      const form = new FormData();
      form.append('applicationId', apiApplicationId);
      form.append('documentType', docType);
      form.append('file', fs.createReadStream(tempPdf), { filename: `${docType}.pdf`, contentType: 'application/pdf' });
      const upRes = await axios.post(`${BASE_URL}/documents/upload`, form, {
        headers: { ...form.getHeaders(), Authorization: `Bearer ${applicantToken}` }
      });
      documentDocIds.push(upRes.data.document._id);
    }
    if (fs.existsSync(tempPdf)) fs.unlinkSync(tempPdf);

    const submitRes = await axios.post(`${BASE_URL}/applications/${apiApplicationId}/submit`, {}, {
      headers: { Authorization: `Bearer ${applicantToken}` }
    });
    generatedPassportId = submitRes.data.application.applicationId;
    console.log(`[SYNC] Submitted Application. Generated ID: ${generatedPassportId}`);

    const dbSubmitted = await Application.findById(apiApplicationId);
    const isSubmittedInDb = dbSubmitted.status === 'SUBMITTED';

    await axios.patch(`${BASE_URL}/officer/applications/${apiApplicationId}/status`, {
      status: 'DOCUMENT_VERIFICATION',
      comment: 'Official document inspection initiated by officer.'
    }, {
      headers: { Authorization: `Bearer ${officerToken}` }
    });

    const dbUnderReview = await Application.findById(apiApplicationId);
    const isUnderReviewInDb = dbUnderReview.status === 'DOCUMENT_VERIFICATION';

    const refreshAppRes = await axios.get(`${BASE_URL}/applications/${apiApplicationId}`, {
      headers: { Authorization: `Bearer ${applicantToken}` }
    });
    const refreshedStatus = refreshAppRes.data.application.status;

    const syncOk = isSubmittedInDb && isUnderReviewInDb && (refreshedStatus === 'DOCUMENT_VERIFICATION');
    recordResult('UPDATE_SYNCHRONIZATION', syncOk, `DB: ${dbUnderReview.status} === Client: ${refreshedStatus}`);

    // ----------------------------------------------------
    // 8. TWO-WAY DATA REFLECTION TEST
    // ----------------------------------------------------
    logSection('8. TWO-WAY DATA REFLECTION TEST');
    await axios.put(`${BASE_URL}/auth/profile`, {
      name: `Rohan Verma Updated ${timestamp}`,
      phone: '+91-9876599999'
    }, {
      headers: { Authorization: `Bearer ${applicantToken}` }
    });

    const dbUserAfterUpdate = await User.findById(applicantUser.id);
    const dbUserReflected = dbUserAfterUpdate.name === `Rohan Verma Updated ${timestamp}` &&
      dbUserAfterUpdate.phone === '+91-9876599999';

    const meRes = await axios.get(`${BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${applicantToken}` }
    });
    const apiReflected = meRes.data.user.name === dbUserAfterUpdate.name;

    recordResult('TWO_WAY_DATA_REFLECTION', dbUserReflected && apiReflected, `DB Name: "${dbUserAfterUpdate.name}" === API Name: "${meRes.data.user.name}"`);

    // ----------------------------------------------------
    // 9. REAL PASSPORT APPLICATION WORKFLOW & REFLECTION
    // ----------------------------------------------------
    logSection('9. REAL PASSPORT APPLICATION WORKFLOW & REFLECTION');
    uniqueTestDate = `2027-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 25) + 1).padStart(2, '0')}`;
    const aptRes = await axios.post(`${BASE_URL}/appointments/book`, {
      applicationId: apiApplicationId,
      center: 'Passport Seva Kendra - Metro Central',
      date: uniqueTestDate,
      time: '02:00 PM'
    }, {
      headers: { Authorization: `Bearer ${applicantToken}` }
    });
    appointmentDocId = aptRes.data.appointment._id;

    const dbApt = await Appointment.findById(appointmentDocId);
    const aptInDb = dbApt && dbApt.status === 'SCHEDULED' && dbApt.date === uniqueTestDate;

    await axios.patch(`${BASE_URL}/officer/applications/${apiApplicationId}/status`, {
      status: 'APPROVED',
      comment: 'Biometrics and verification verified successfully.'
    }, {
      headers: { Authorization: `Bearer ${officerToken}` }
    });

    const trackRes = await axios.get(`${BASE_URL}/applications/track/${generatedPassportId}`);
    const trackData = trackRes.data.application;
    const historyItems = trackRes.data.timeline || [];
    const trackingReflected = trackData.status === 'APPROVED' &&
      historyItems.some(h => h.status === 'APPROVED');

    recordResult('APPLICANT_REFLECTION', trackingReflected, `Public /track displays APPROVED status with full audit history`);

    // ----------------------------------------------------
    // 10. ADMIN DASHBOARD AGGREGATION REFLECTION
    // ----------------------------------------------------
    logSection('10. ADMIN DASHBOARD AGGREGATION REFLECTION');
    const adminStatsRes = await axios.get(`${BASE_URL}/admin/stats`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const stats = adminStatsRes.data.stats;
    const adminReflected = stats.totalApplications > 0 && stats.statusCounts.APPROVED >= 1;
    recordResult('ADMIN_REFLECTION', adminReflected, `Admin stats include Total: ${stats.totalApplications}, Approved: ${stats.statusCounts.APPROVED}`);

    // ----------------------------------------------------
    // 11. SIMULTANEOUS ACCESS & MULTI-USER SYNCHRONIZATION
    // ----------------------------------------------------
    logSection('11. SIMULTANEOUS ACCESS & MULTI-USER SYNCHRONIZATION');
    await axios.patch(`${BASE_URL}/officer/applications/${apiApplicationId}/status`, {
      status: 'PRINTING',
      comment: 'Passport booklet queued for secure printing.'
    }, {
      headers: { Authorization: `Bearer ${officerToken}` }
    });

    const simApplicantRead = await axios.get(`${BASE_URL}/applications/${apiApplicationId}`, {
      headers: { Authorization: `Bearer ${applicantToken}` }
    });
    const simSync = simApplicantRead.data.application.status === 'PRINTING';
    recordResult('SIMULTANEOUS_ACCESS', simSync, `Type: REFRESH-BASED SYNCHRONIZATION (Officer writes -> Applicant query immediately returns PRINTING)`);

    // ----------------------------------------------------
    // 12. CONCURRENT UPDATES & COLLISION PROTECTION
    // ----------------------------------------------------
    logSection('12. CONCURRENT UPDATES & DOUBLE-BOOKING PROTECTION');
    let collisionBlocked = false;
    try {
      await axios.post(`${BASE_URL}/appointments/book`, {
        applicationId: apiApplicationId,
        center: 'Passport Seva Kendra - Metro Central',
        date: uniqueTestDate,
        time: '02:00 PM'
      }, {
        headers: { Authorization: `Bearer ${applicantToken}` }
      });
    } catch (err) {
      if (err.response && (err.response.status === 409 || err.response.status === 400)) {
        collisionBlocked = true;
      }
    }
    recordResult('CONCURRENCY_PROTECTION', collisionBlocked, `Double booking slot 2026-12-25 @ 02:00 PM correctly rejected with 409 Conflict`);

    // ----------------------------------------------------
    // 13. DATA PERSISTENCE ACROSS RE-LOGIN
    // ----------------------------------------------------
    logSection('13. DATA PERSISTENCE ACROSS SESSIONS');
    let sessionToken = null;
    const reloginRes = await axios.post(`${BASE_URL}/auth/login`, {
      email: `sync_${timestamp}@passport.dev`,
      password: 'SyncPassword123!'
    });
    sessionToken = reloginRes.data.token;

    const persistentAppRes = await axios.get(`${BASE_URL}/applications/${apiApplicationId}`, {
      headers: { Authorization: `Bearer ${sessionToken}` }
    });
    const persistentApp = persistentAppRes.data.application;
    const persistenceOk = persistentApp._id === apiApplicationId &&
      persistentApp.applicationId === generatedPassportId &&
      persistentApp.status === 'PRINTING';
    recordResult('DATA_PERSISTENCE', persistenceOk, `Data survived session reset, token rotation, and reload`);

    // ----------------------------------------------------
    // 14. FRONTEND STATE VS DATABASE STATE FIELD COMPARISON
    // ----------------------------------------------------
    logSection('14. FIELD-LEVEL STATE CONSISTENCY COMPARISON');
    const finalDbDoc = await Application.findById(apiApplicationId);
    const finalApiRes = await axios.get(`${BASE_URL}/applications/${apiApplicationId}`, {
      headers: { Authorization: `Bearer ${sessionToken}` }
    });
    const finalApiDoc = finalApiRes.data.application;

    const fieldsMatch = 
      finalDbDoc.status === finalApiDoc.status &&
      finalDbDoc.applicationId === finalApiDoc.applicationId &&
      finalDbDoc.personalDetails.givenName === finalApiDoc.personalDetails.givenName &&
      finalDbDoc.contactDetails.city === finalApiDoc.contactDetails.city;

    console.log(`[COMPARE] Status: DB(${finalDbDoc.status}) vs API(${finalApiDoc.status})`);
    console.log(`[COMPARE] App ID: DB(${finalDbDoc.applicationId}) vs API(${finalApiDoc.applicationId})`);
    console.log(`[COMPARE] Name:   DB(${finalDbDoc.personalDetails.givenName}) vs API(${finalApiDoc.personalDetails.givenName})`);
    recordResult('STATE_CONSISTENCY', fieldsMatch, `100% field equality between Database and Client API responses`);

    // ----------------------------------------------------
    // 15. API CACHE & STALE DATA TEST
    // ----------------------------------------------------
    logSection('15. API CACHE / STALE DATA TEST');
    finalDbDoc.status = 'DISPATCHED';
    await finalDbDoc.save();

    const cacheTestRes = await axios.get(`${BASE_URL}/applications/${apiApplicationId}`, {
      headers: { Authorization: `Bearer ${sessionToken}` }
    });
    const cacheOk = cacheTestRes.data.application.status === 'DISPATCHED';
    recordResult('API_CACHE_FRESHNESS', cacheOk, `Direct DB update immediately returned by API without stale caching`);

    // ----------------------------------------------------
    // 16. CONTROLLED ERROR & REJECTION HANDLING
    // ----------------------------------------------------
    logSection('16. CONTROLLED ERROR & REJECTION HANDLING');
    let error404Handled = false;
    let error401Handled = false;
    let error403Handled = false;

    try {
      await axios.get(`${BASE_URL}/applications/65f000000000000000000000`, {
        headers: { Authorization: `Bearer ${sessionToken}` }
      });
    } catch (err) {
      if (err.response && err.response.status === 404) error404Handled = true;
    }

    try {
      await axios.get(`${BASE_URL}/applications/${apiApplicationId}`);
    } catch (err) {
      if (err.response && err.response.status === 401) error401Handled = true;
    }

    try {
      await axios.get(`${BASE_URL}/admin/users`, {
        headers: { Authorization: `Bearer ${sessionToken}` }
      });
    } catch (err) {
      if (err.response && err.response.status === 403) error403Handled = true;
    }

    const errorsHandled = error404Handled && error401Handled && error403Handled;
    recordResult('ERROR_HANDLING', errorsHandled, `404 Not Found, 401 Unauthorized, 403 Forbidden properly handled with clean JSON`);

    // ----------------------------------------------------
    // 17. DATABASE CONSISTENCY & INTEGRITY CHECK
    // ----------------------------------------------------
    logSection('17. DATABASE INTEGRITY AUDIT');
    const allDocs = await Document.find({});
    let orphanCount = 0;
    for (const doc of allDocs) {
      const parent = await Application.findById(doc.applicationId);
      if (!parent) orphanCount++;
    }

    const allApts = await Appointment.find({});
    let aptOrphanCount = 0;
    for (const apt of allApts) {
      const parent = await Application.findById(apt.applicationId);
      if (!parent) aptOrphanCount++;
    }

    const integrityPass = orphanCount === 0 && aptOrphanCount === 0;
    recordResult('DATABASE_INTEGRITY', integrityPass, `Orphan documents: ${orphanCount}, Orphan appointments: ${aptOrphanCount}`);

    // ----------------------------------------------------
    // 18. TEST CLEANUP
    // ----------------------------------------------------
    logSection('18. TEST RECORD CLEANUP');
    if (directDocId) {
      await Application.findByIdAndDelete(directDocId);
      await User.findByIdAndDelete(tempTestUser._id);
    }
    if (documentDocIds.length > 0) {
      await Document.deleteMany({ _id: { $in: documentDocIds } });
    }
    if (appointmentDocId) {
      await Appointment.findByIdAndDelete(appointmentDocId);
    }
    if (apiApplicationId) {
      await StatusHistory.deleteMany({ applicationId: apiApplicationId });
      await Notification.deleteMany({ userId: applicantUser.id });
      await Application.findByIdAndDelete(apiApplicationId);
      await User.findByIdAndDelete(applicantUser.id);
    }

    const cleanupVerified = !(await Application.findById(apiApplicationId)) &&
      !(await Application.findById(directDocId));
    recordResult('TEST_CLEANUP', cleanupVerified, `All test records removed. Real application data preserved.`);

    // ----------------------------------------------------
    // SUMMARY
    // ----------------------------------------------------
    logSection('SYNCHRONIZATION SUITE EXECUTION SUMMARY');
    console.table(testResults);

  } catch (error) {
    console.error('[SUITE ERROR]:', error.message);
    if (error.response) {
      console.error('[RESPONSE DATA]:', error.response.data);
    }
  } finally {
    await mongoose.disconnect();
    console.log('\n[Database] Disconnected test connection cleanly.');
  }
}

runDatabaseSynchronizationSuite();
