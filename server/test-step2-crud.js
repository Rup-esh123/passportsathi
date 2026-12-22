const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api/v1';

async function runStep2DirectApiTests() {
  console.log('====================================================');
  console.log(' STEP 2: DIRECT BACKEND + DATABASE API & CRUD TESTS ');
  console.log('====================================================\n');

  const results = [];
  function logResult(testName, success, details = '') {
    results.push({ testName, success, details });
    console.log(`[${success ? 'PASS ✅' : 'FAIL ❌'}] ${testName} ${details ? `- ${details}` : ''}`);
  }

  try {
    // --- 1. AUTHENTICATION & ERROR CASES ---
    console.log('1. Testing Authentication Endpoints & Error Cases...');

    // Register User
    const regEmail = `crud_user_${Date.now()}@test.com`;
    const regRes = await axios.post(`${BASE_URL}/auth/register`, {
      name: 'CRUD Tester',
      email: regEmail,
      phone: '+1-555-9999',
      password: 'TestPassword123!',
      role: 'applicant'
    });
    const token = regRes.data.token;
    logResult('User Registration', regRes.data.success && !!token);

    // Login Invalid Password -> Expect 401
    try {
      await axios.post(`${BASE_URL}/auth/login`, { email: regEmail, password: 'WrongPassword!' });
      logResult('Auth Error Case: Invalid Password (401)', false, 'Should have failed with 401');
    } catch (err) {
      logResult('Auth Error Case: Invalid Password (401)', err.response?.status === 401, `Got status ${err.response?.status}`);
    }

    // Login Missing Email -> Expect 400
    try {
      await axios.post(`${BASE_URL}/auth/login`, { password: 'TestPassword123!' });
      logResult('Auth Error Case: Missing Fields (400)', false, 'Should have failed with 400');
    } catch (err) {
      logResult('Auth Error Case: Missing Fields (400)', err.response?.status === 400, `Got status ${err.response?.status}`);
    }

    // Access Protected Route Without Auth Header -> Expect 401
    try {
      await axios.get(`${BASE_URL}/applications/my-applications`);
      logResult('Auth Error Case: Missing Authorization Header (401)', false, 'Should have failed with 401');
    } catch (err) {
      logResult('Auth Error Case: Missing Authorization Header (401)', err.response?.status === 401, `Got status ${err.response?.status}`);
    }

    // --- 2. FULL CRUD CYCLE ON APPLICATION RESOURCE ---
    console.log('\n2. Testing Full CRUD Cycle on Application Draft Resource...');

    // CREATE: Save Draft
    const createRes = await axios.post(
      `${BASE_URL}/applications/draft`,
      {
        applicationType: 'NEW',
        personalDetails: {
          givenName: 'John',
          surname: 'Doe',
          dob: '1990-01-01',
          gender: 'MALE',
          placeOfBirth: 'Sample City',
          maritalStatus: 'SINGLE',
          aadharNumber: '123456789012'
        },
        contactDetails: {
          email: regEmail,
          phone: '+1-555-9999',
          street: '123 Main St',
          city: 'Sample City',
          state: 'State',
          pincode: '123456'
        },
        familyDetails: { fatherName: 'Father Doe', motherName: 'Mother Doe' }
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const appId = createRes.data.application._id;
    logResult('CRUD CREATE: Draft Application', createRes.data.success && createRes.data.application.status === 'DRAFT', `ID: ${appId}`);

    // READ: Fetch Created Application by ID
    const readRes = await axios.get(`${BASE_URL}/applications/${appId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const readApp = readRes.data.application;
    const isReadValid = readApp && readApp.personalDetails.givenName === 'John' && readApp.personalDetails.surname === 'Doe';
    logResult('CRUD READ: Fetch Application by ID', readRes.data.success && isReadValid, `Reflects DB State: ${readApp.personalDetails.givenName}`);

    // UPDATE: Modify Draft Application
    const updateRes = await axios.put(
      `${BASE_URL}/applications/${appId}`,
      {
        personalDetails: {
          givenName: 'Johnny',
          surname: 'Doe Updated',
          dob: '1990-01-01',
          gender: 'MALE',
          placeOfBirth: 'Sample City Updated',
          maritalStatus: 'MARRIED',
          aadharNumber: '123456789012'
        }
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const updatedApp = updateRes.data.application;
    const isUpdateValid = updatedApp && updatedApp.personalDetails.givenName === 'Johnny' && updatedApp.personalDetails.surname === 'Doe Updated';
    logResult('CRUD UPDATE: Modify Application Draft', updateRes.data.success && isUpdateValid, `Updated givenName: ${updatedApp?.personalDetails?.givenName}`);

    // READ VERIFY UPDATE: Confirm DB reflects update
    const readAfterUpdate = await axios.get(`${BASE_URL}/applications/${appId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    logResult('CRUD READ VERIFY: DB State Updated', readAfterUpdate.data.application.personalDetails.surname === 'Doe Updated');

    // DELETE: Cancel/Delete Draft Application
    const deleteRes = await axios.delete(`${BASE_URL}/applications/${appId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    logResult('CRUD DELETE: Delete Draft Application', deleteRes.data.success);

    // READ AFTER DELETE: Expect 404 Not Found
    try {
      await axios.get(`${BASE_URL}/applications/${appId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      logResult('CRUD DELETE VERIFY: Fetch Deleted Record (404)', false, 'Deleted record should not exist');
    } catch (err) {
      logResult('CRUD DELETE VERIFY: Fetch Deleted Record (404)', err.response?.status === 404, `Got status ${err.response?.status}`);
    }

    // --- 3. MORE ERROR & EDGE CASES PER ENDPOINT ---
    console.log('\n3. Testing Endpoint Edge Cases & Bad Inputs...');

    // Fetch Non-Existent Application ID -> Expect 404
    try {
      await axios.get(`${BASE_URL}/applications/66bb00000000000000000000`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      logResult('Endpoint Error Case: Non-Existent Resource (404)', false, 'Should return 404');
    } catch (err) {
      logResult('Endpoint Error Case: Non-Existent Resource (404)', err.response?.status === 404, `Got status ${err.response?.status}`);
    }

    // Invalid ObjectId Format -> Expect 400
    try {
      await axios.get(`${BASE_URL}/applications/invalid-id-string`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      logResult('Endpoint Error Case: Invalid ObjectId (400/500)', false, 'Should handle invalid ID gracefully');
    } catch (err) {
      const validHandling = err.response?.status === 400 || err.response?.status === 500;
      logResult('Endpoint Error Case: Invalid ObjectId Format Handling', validHandling, `Status ${err.response?.status}: ${err.response?.data?.message}`);
    }

    // Forbidden Access: Applicant calling Admin Stats API -> Expect 403
    try {
      await axios.get(`${BASE_URL}/admin/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      logResult('Endpoint Error Case: Applicant accessing Admin API (403)', false, 'Should be forbidden');
    } catch (err) {
      logResult('Endpoint Error Case: Applicant accessing Admin API (403)', err.response?.status === 403, `Got status ${err.response?.status}`);
    }

    const totalPassed = results.filter(r => r.success).length;
    console.log(`\nDirect API Test Results: ${totalPassed}/${results.length} Passed`);

  } catch (error) {
    console.error('Unhandled error in direct API test:', error.response?.data || error.message);
  }
}

runStep2DirectApiTests();
