#!/usr/bin/env node

/**
 * Simple API Test Script
 * 
 * This script tests all the backend endpoints to ensure they're working correctly.
 * Run this after starting the server to verify everything is set up properly.
 * 
 * Usage: node test-api.js
 */

import axios from 'axios';

const API_BASE = 'http://localhost:3001';
const COLORS = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(color, message) {
  console.log(`${COLORS[color]}${message}${COLORS.reset}`);
}

function logSuccess(message) {
  log('green', `✓ ${message}`);
}

function logError(message) {
  log('red', `✗ ${message}`);
}

function logInfo(message) {
  log('cyan', `ℹ ${message}`);
}

function logSection(message) {
  console.log('\n' + '='.repeat(60));
  log('blue', message);
  console.log('='.repeat(60));
}

async function testEndpoint(name, url, params = {}) {
  try {
    logInfo(`Testing: ${name}`);
    const response = await axios.get(url, { params });
    
    if (response.data.success !== false) {
      logSuccess(`${name} - Status: ${response.status}`);
      return { success: true, data: response.data };
    } else {
      logError(`${name} - API returned error: ${response.data.error}`);
      return { success: false, error: response.data.error };
    }
  } catch (error) {
    logError(`${name} - Failed: ${error.message}`);
    if (error.response) {
      console.log(`   Status: ${error.response.status}`);
      console.log(`   Error: ${error.response.data?.error || 'Unknown'}`);
    }
    return { success: false, error: error.message };
  }
}

async function runTests() {
  console.log('\n');
  log('blue', '╔════════════════════════════════════════════════════════════╗');
  log('blue', '║         API Endpoint Test Suite                            ║');
  log('blue', '╚════════════════════════════════════════════════════════════╝');
  console.log('\n');

  let passedTests = 0;
  let failedTests = 0;

  // Test 1: Health Check
  logSection('1. Health Check Endpoints');
  
  const healthTest = await testEndpoint(
    'GET /health',
    `${API_BASE}/health`
  );
  if (healthTest.success) {
    console.log('   Response:', JSON.stringify(healthTest.data, null, 2));
    passedTests++;
  } else {
    failedTests++;
  }

  const rootTest = await testEndpoint(
    'GET /',
    `${API_BASE}/`
  );
  if (rootTest.success) {
    console.log('   API Version:', rootTest.data.version);
    console.log('   Status:', rootTest.data.status);
    passedTests++;
  } else {
    failedTests++;
  }

  // Test 2: Job Search
  logSection('2. Job Search Endpoints');
  
  const jobSearchTest = await testEndpoint(
    'GET /api/jobs - Search Python Developer',
    `${API_BASE}/api/jobs`,
    { query: 'Python Developer', country: 'US', page: 1 }
  );
  if (jobSearchTest.success) {
    console.log(`   Jobs Found: ${jobSearchTest.data.count || jobSearchTest.data.data?.length || 0}`);
    if (jobSearchTest.data.data?.[0]) {
      const job = jobSearchTest.data.data[0];
      console.log(`   Sample Job: ${job.job_title} at ${job.employer_name}`);
    }
    passedTests++;
  } else {
    failedTests++;
  }

  const remoteJobsTest = await testEndpoint(
    'GET /api/jobs - Remote Jobs Only',
    `${API_BASE}/api/jobs`,
    { query: 'Software Engineer', remote_jobs_only: 'true', country: 'US' }
  );
  if (remoteJobsTest.success) {
    console.log(`   Remote Jobs Found: ${remoteJobsTest.data.count || 0}`);
    passedTests++;
  } else {
    failedTests++;
  }

  // Test 3: Company Search
  logSection('3. Company Search Endpoints');
  
  const companySearchTest = await testEndpoint(
    'GET /api/company/search - Google',
    `${API_BASE}/api/company/search`,
    { query: 'Google', page: 1 }
  );
  if (companySearchTest.success) {
    console.log(`   Results Found: ${companySearchTest.data.count || 0}`);
    passedTests++;
  } else {
    failedTests++;
  }

  // Test 4: Company Details
  logSection('4. Company Details Endpoint');
  
  const companyDetailsTest = await testEndpoint(
    'GET /api/company/details - Microsoft',
    `${API_BASE}/api/company/details`,
    { company: 'Microsoft', country: 'US' }
  );
  if (companyDetailsTest.success && companyDetailsTest.data.data) {
    const company = companyDetailsTest.data.data;
    console.log(`   Company: ${company.company_name}`);
    console.log(`   Total Jobs: ${company.total_jobs}`);
    console.log(`   Average Salary: ${company.average_salary ? '$' + company.average_salary.toLocaleString() : 'N/A'}`);
    console.log(`   Locations: ${company.locations?.slice(0, 3).join(', ')}`);
    passedTests++;
  } else {
    failedTests++;
  }

  // Test 5: Company Salaries
  logSection('5. Company Salaries Endpoint');
  
  const salariesTest = await testEndpoint(
    'GET /api/company/salaries - Apple',
    `${API_BASE}/api/company/salaries`,
    { company: 'Apple', job_title: 'Software Engineer', country: 'US' }
  );
  if (salariesTest.success) {
    console.log(`   Salary data retrieved`);
    passedTests++;
  } else {
    failedTests++;
  }

  // Test 6: Error Handling
  logSection('6. Error Handling');
  
  const missingParamTest = await testEndpoint(
    'GET /api/company/details - Missing parameter',
    `${API_BASE}/api/company/details`,
    {}
  );
  if (!missingParamTest.success) {
    logSuccess('Error handling works correctly (returned error as expected)');
    passedTests++;
  } else {
    logError('Error handling failed (should have returned error)');
    failedTests++;
  }

  const notFoundTest = await testEndpoint(
    'GET /api/nonexistent - 404 handling',
    `${API_BASE}/api/nonexistent`
  );
  if (!notFoundTest.success) {
    logSuccess('404 handling works correctly');
    passedTests++;
  } else {
    logError('404 handling failed');
    failedTests++;
  }

  // Summary
  logSection('Test Summary');
  console.log('\n');
  log('cyan', `   Total Tests: ${passedTests + failedTests}`);
  logSuccess(`   Passed: ${passedTests}`);
  if (failedTests > 0) {
    logError(`   Failed: ${failedTests}`);
  }
  console.log('\n');

  if (failedTests === 0) {
    log('green', '╔════════════════════════════════════════════════════════════╗');
    log('green', '║  🎉 All Tests Passed! Your API is working correctly!     ║');
    log('green', '╚════════════════════════════════════════════════════════════╝');
  } else {
    log('yellow', '╔════════════════════════════════════════════════════════════╗');
    log('yellow', '║  ⚠️  Some Tests Failed - Check the errors above          ║');
    log('yellow', '╚════════════════════════════════════════════════════════════╝');
  }

  console.log('\n');
  logInfo('Make sure the server is running on http://localhost:3001');
  logInfo('Check your .env file for correct API credentials');
  console.log('\n');

  process.exit(failedTests > 0 ? 1 : 0);
}

// Check if server is reachable first
async function checkServer() {
  try {
    await axios.get(`${API_BASE}/health`, { timeout: 2000 });
    return true;
  } catch (error) {
    return false;
  }
}

// Main execution
(async () => {
  logInfo('Checking if server is running...');
  
  const serverRunning = await checkServer();
  
  if (!serverRunning) {
    console.log('\n');
    logError('Server is not running on http://localhost:3001');
    console.log('\n');
    logInfo('Please start the server first:');
    console.log('   cd server');
    console.log('   npm start');
    console.log('\n');
    process.exit(1);
  }

  logSuccess('Server is running!\n');
  
  await runTests();
})();











