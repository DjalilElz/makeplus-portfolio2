/**
 * API Integration Test Suite
 * Based on API-TEST.md from backend guides
 * 
 * Run this in browser console after loading the portfolio page
 */

console.log('🧪 Starting API Integration Tests...\n');

// Test configuration
const TEST_CONFIG = {
  baseURL: window.location.hostname === 'localhost' 
    ? 'http://localhost:3000/api' 
    : 'https://wemakeplus.com/api'
};

// Test runner
async function runTests() {
  const results = {
    passed: 0,
    failed: 0,
    tests: []
  };

  // Test 1: Health Check
  await testHealthCheck(results);
  
  // Test 2: Get Videos
  await testGetVideos(results);
  
  // Test 3: Get Partners
  await testGetPartners(results);
  
  // Test 4: Get Stats
  await testGetStats(results);
  
  // Test 5: Contact Form Validation
  await testContactFormValidation(results);

  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 TEST SUMMARY');
  console.log('='.repeat(60));
  console.log(`✅ Passed: ${results.passed}`);
  console.log(`❌ Failed: ${results.failed}`);
  console.log(`📝 Total: ${results.tests.length}`);
  console.log('='.repeat(60) + '\n');

  // Detailed results
  results.tests.forEach(test => {
    const status = test.passed ? '✅' : '❌';
    console.log(`${status} ${test.name}`);
    if (!test.passed) {
      console.log(`   Error: ${test.error}`);
    }
  });

  return results;
}

// Individual test functions
async function testHealthCheck(results) {
  const testName = '1. Health Check Endpoint';
  console.log(`\n🔍 Testing: ${testName}`);
  
  try {
    const response = await window.ApiService.checkHealth();
    
    if (response.success && response.message === 'API is running') {
      console.log('   ✅ Health check passed');
      results.passed++;
      results.tests.push({ name: testName, passed: true });
    } else {
      throw new Error('Unexpected response format');
    }
  } catch (error) {
    console.error('   ❌ Health check failed:', error.message);
    results.failed++;
    results.tests.push({ name: testName, passed: false, error: error.message });
  }
}

async function testGetVideos(results) {
  const testName = '2. Get Videos Endpoint';
  console.log(`\n🔍 Testing: ${testName}`);
  
  try {
    const response = await window.ApiService.getVideos();
    
    if (!response.success) {
      throw new Error('Response indicates failure');
    }
    
    if (!Array.isArray(response.data)) {
      throw new Error('Response data is not an array');
    }
    
    console.log(`   ✅ Retrieved ${response.data.length} videos`);
    
    // Validate video structure
    if (response.data.length > 0) {
      const video = response.data[0];
      const requiredFields = ['youtubeVideoId', 'titleEn', 'titleFr', 'active', 'order'];
      const missingFields = requiredFields.filter(field => !(field in video));
      
      if (missingFields.length > 0) {
        throw new Error(`Video missing fields: ${missingFields.join(', ')}`);
      }
      
      console.log(`   ✅ Video structure validated`);
    }
    
    results.passed++;
    results.tests.push({ name: testName, passed: true });
  } catch (error) {
    console.error('   ❌ Get videos failed:', error.message);
    results.failed++;
    results.tests.push({ name: testName, passed: false, error: error.message });
  }
}

async function testGetPartners(results) {
  const testName = '3. Get Partners Endpoint';
  console.log(`\n🔍 Testing: ${testName}`);
  
  try {
    const response = await window.ApiService.getPartners();
    
    if (!response.success) {
      throw new Error('Response indicates failure');
    }
    
    if (!Array.isArray(response.data)) {
      throw new Error('Response data is not an array');
    }
    
    console.log(`   ✅ Retrieved ${response.data.length} partners`);
    
    // Validate partner structure
    if (response.data.length > 0) {
      const partner = response.data[0];
      const requiredFields = ['name', 'logo', 'active', 'order'];
      const missingFields = requiredFields.filter(field => !(field in partner));
      
      if (missingFields.length > 0) {
        throw new Error(`Partner missing fields: ${missingFields.join(', ')}`);
      }
      
      console.log(`   ✅ Partner structure validated`);
    }
    
    results.passed++;
    results.tests.push({ name: testName, passed: true });
  } catch (error) {
    console.error('   ❌ Get partners failed:', error.message);
    results.failed++;
    results.tests.push({ name: testName, passed: false, error: error.message });
  }
}

async function testGetStats(results) {
  const testName = '4. Get Stats Endpoint';
  console.log(`\n🔍 Testing: ${testName}`);
  
  try {
    const response = await window.ApiService.getStats();
    
    if (!response.success) {
      throw new Error('Response indicates failure');
    }
    
    if (!response.data) {
      throw new Error('Response data is missing');
    }
    
    // Validate stats structure
    const stats = response.data;
    const requiredFields = ['internationalCongress', 'symposium', 'satisfiedCompanies'];
    const missingFields = requiredFields.filter(field => !(field in stats));
    
    if (missingFields.length > 0) {
      throw new Error(`Stats missing fields: ${missingFields.join(', ')}`);
    }
    
    // Validate stat object structure
    requiredFields.forEach(field => {
      if (!stats[field].label || stats[field].value === undefined) {
        throw new Error(`Stat ${field} missing label or value`);
      }
    });
    
    console.log(`   ✅ Stats retrieved and validated`);
    console.log(`      International Congress: ${stats.internationalCongress.value}`);
    console.log(`      Symposium: ${stats.symposium.value}`);
    console.log(`      Satisfied Companies: ${stats.satisfiedCompanies.value}`);
    
    results.passed++;
    results.tests.push({ name: testName, passed: true });
  } catch (error) {
    console.error('   ❌ Get stats failed:', error.message);
    results.failed++;
    results.tests.push({ name: testName, passed: false, error: error.message });
  }
}

async function testContactFormValidation(results) {
  const testName = '5. Contact Form Validation';
  console.log(`\n🔍 Testing: ${testName}`);
  
  try {
    // Test invalid data (should fail validation)
    const invalidData = {
      name: 'A', // Too short
      email: 'invalid-email',
      message: 'Short' // Too short
    };
    
    try {
      await window.ApiService.submitContact(invalidData);
      throw new Error('Validation should have failed but didn\'t');
    } catch (validationError) {
      if (validationError instanceof window.ApiError && validationError.statusCode === 400) {
        console.log(`   ✅ Validation correctly rejected invalid data`);
      } else {
        throw validationError;
      }
    }
    
    // Note: We don't test actual submission to avoid spam
    console.log(`   ℹ️  Actual submission not tested to avoid spam`);
    console.log(`   ℹ️  Use the contact form in the UI to test real submission`);
    
    results.passed++;
    results.tests.push({ name: testName, passed: true });
  } catch (error) {
    console.error('   ❌ Contact form validation test failed:', error.message);
    results.failed++;
    results.tests.push({ name: testName, passed: false, error: error.message });
  }
}

// Auto-run tests if this script is included
if (typeof window !== 'undefined' && window.ApiService) {
  console.log('API Service detected. Tests ready to run.');
  console.log('Run runTests() in console to start testing.\n');
  
  // Make test runner globally available
  window.runAPITests = runTests;
} else {
  console.error('❌ API Service not found. Make sure api-service.js is loaded first.');
}

// Export for manual use
window.APITestSuite = {
  runTests,
  testHealthCheck,
  testGetVideos,
  testGetPartners,
  testGetStats,
  testContactFormValidation
};

console.log('💡 Quick Test Commands:');
console.log('   runAPITests()                    - Run all tests');
console.log('   APITestSuite.testHealthCheck()   - Test health endpoint');
console.log('   APITestSuite.testGetVideos()     - Test videos endpoint');
console.log('   APITestSuite.testGetPartners()   - Test partners endpoint');
console.log('   APITestSuite.testGetStats()      - Test stats endpoint\n');
