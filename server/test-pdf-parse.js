/**
 * Test script to verify PDF parsing functionality
 * Run: node test-pdf-parse.js <path-to-pdf-file>
 */

import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
// pdf-parse v2.4.5 exports an object with PDFParse as the main function
const pdfParseModule = require('pdf-parse');
const pdfParse = pdfParseModule.PDFParse || pdfParseModule.default || pdfParseModule;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function testPdfParse(pdfPath) {
  console.log('\n🧪 PDF Parse Test Script');
  console.log('='.repeat(50));
  
  try {
    // Step 1: Verify pdf-parse is loaded
    console.log('\n✅ Step 1: Verifying pdf-parse module...');
    console.log('   pdf-parse type:', typeof pdfParse);
    if (typeof pdfParse !== 'function') {
      throw new Error('pdf-parse is not a function! Type: ' + typeof pdfParse);
    }
    console.log('   ✓ pdf-parse loaded correctly');

    // Step 2: Check if file exists
    console.log('\n✅ Step 2: Checking PDF file...');
    if (!fs.existsSync(pdfPath)) {
      throw new Error(`PDF file not found: ${pdfPath}`);
    }
    console.log('   ✓ File exists:', pdfPath);
    
    const stats = fs.statSync(pdfPath);
    console.log('   ✓ File size:', (stats.size / 1024).toFixed(2), 'KB');

    // Step 3: Read file into buffer
    console.log('\n✅ Step 3: Reading PDF file into buffer...');
    const dataBuffer = fs.readFileSync(pdfPath);
    console.log('   ✓ Buffer created, size:', dataBuffer.length, 'bytes');
    
    if (dataBuffer.length === 0) {
      throw new Error('Buffer is empty');
    }

    // Step 4: Parse PDF
    console.log('\n✅ Step 4: Parsing PDF...');
    const startTime = Date.now();
    const data = await pdfParse(dataBuffer);
    const parseTime = Date.now() - startTime;
    
    console.log('   ✓ PDF parsed successfully in', parseTime, 'ms');
    console.log('   ✓ Number of pages:', data.numpages);
    console.log('   ✓ Extracted text length:', data.text?.length || 0, 'characters');

    // Step 5: Validate result
    console.log('\n✅ Step 5: Validating parsed data...');
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid parse result');
    }
    
    if (!data.text || typeof data.text !== 'string') {
      throw new Error('No text extracted from PDF');
    }
    
    if (data.text.trim().length === 0) {
      throw new Error('PDF appears to be empty or image-based');
    }
    
    console.log('   ✓ Text extraction successful');
    console.log('   ✓ First 200 characters:', data.text.substring(0, 200).replace(/\n/g, ' '));

    // Step 6: Test data extraction (simplified)
    console.log('\n✅ Step 6: Testing data extraction...');
    const emailMatch = data.text.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/);
    const phoneMatch = data.text.match(/(\+?\d{1,3}[-.\s]?)?(\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}/);
    
    console.log('   ✓ Email found:', emailMatch ? emailMatch[0] : 'None');
    console.log('   ✓ Phone found:', phoneMatch ? phoneMatch[0] : 'None');

    console.log('\n' + '='.repeat(50));
    console.log('✅ ALL TESTS PASSED!');
    console.log('='.repeat(50) + '\n');
    
    return {
      success: true,
      textLength: data.text.length,
      pages: data.numpages,
      email: emailMatch ? emailMatch[0] : null,
      phone: phoneMatch ? phoneMatch[0] : null
    };

  } catch (error) {
    console.error('\n' + '='.repeat(50));
    console.error('❌ TEST FAILED');
    console.error('='.repeat(50));
    console.error('Error:', error.message);
    console.error('Type:', error.constructor.name);
    if (error.stack) {
      console.error('\nStack trace:');
      console.error(error.stack);
    }
    console.error('\n');
    
    return {
      success: false,
      error: error.message
    };
  }
}

// Run test if called directly
const pdfPath = process.argv[2] || path.join(__dirname, '../test-resume.txt');

if (fs.existsSync(pdfPath)) {
  testPdfParse(pdfPath).then(result => {
    process.exit(result.success ? 0 : 1);
  });
} else {
  console.error('Usage: node test-pdf-parse.js <path-to-pdf-file>');
  console.error('Or place a PDF file at:', pdfPath);
  process.exit(1);
}

