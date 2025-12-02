/**
 * Quick verification script to test pdf-parse import fix
 * Run: node verify-pdf-parse.js
 */

import { createRequire } from 'module';

const require = createRequire(import.meta.url);

console.log('🧪 Verifying pdf-parse import fix...\n');

try {
  // Test the fixed import pattern
  const pdfParseModule = require('pdf-parse');
  const pdfParse = pdfParseModule.PDFParse || pdfParseModule.default || pdfParseModule;
  
  console.log('✅ Module loaded');
  console.log('   Module type:', typeof pdfParseModule);
  console.log('   Module keys:', Object.keys(pdfParseModule).slice(0, 5).join(', '), '...');
  console.log('   PDFParse type:', typeof pdfParseModule.PDFParse);
  console.log('   Extracted pdfParse type:', typeof pdfParse);
  
  if (typeof pdfParse === 'function') {
    console.log('\n✅ SUCCESS: pdfParse is a function!');
    console.log('   Function name:', pdfParse.name || '(anonymous)');
    console.log('   Ready to use: await pdfParse(buffer)');
    process.exit(0);
  } else {
    console.error('\n❌ FAILED: pdfParse is not a function');
    console.error('   Type:', typeof pdfParse);
    process.exit(1);
  }
} catch (error) {
  console.error('\n❌ ERROR:', error.message);
  console.error('   Stack:', error.stack);
  process.exit(1);
}







