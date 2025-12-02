import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Test script to verify resume upload endpoint
 * 
 * This creates a sample resume and tests the upload functionality
 */

async function testResumeUpload() {
  console.log('🧪 Testing Resume Upload Endpoint\n');
  
  // Check if server is running
  try {
    const healthCheck = await fetch('http://localhost:3001/health');
    if (!healthCheck.ok) {
      throw new Error('Server not responding');
    }
    console.log('✅ Server is running\n');
  } catch (error) {
    console.error('❌ Server is not running!');
    console.error('   Please start the server first: npm start\n');
    process.exit(1);
  }

  // Create a sample resume text file for testing
  const sampleResume = `John Smith
Senior Full Stack Developer

Contact:
Email: john.smith@email.com
Phone: +1 (555) 987-6543

Professional Summary:
Highly skilled Full Stack Developer with 7+ years of experience building scalable web applications. 
Expert in modern JavaScript frameworks and cloud technologies.

Skills:
JavaScript, TypeScript, Python, React, Node.js, Express, MongoDB, PostgreSQL, 
AWS, Docker, Kubernetes, Git, Agile, Scrum, REST API, GraphQL

Work Experience:

Lead Full Stack Developer
Acme Technology Solutions | Boston, MA
March 2021 - Present
- Architected and developed microservices-based applications serving 500K+ users
- Led team of 6 developers using Agile methodologies
- Implemented automated testing and CI/CD pipelines

Senior Software Engineer
Tech Innovators Inc. | San Francisco, CA
June 2018 - February 2021
- Built RESTful APIs and GraphQL services using Node.js
- Developed responsive React applications with TypeScript
- Optimized database queries improving performance by 40%

Software Developer
Digital Solutions Corp. | Seattle, WA
January 2016 - May 2018
- Created web applications using React and Angular
- Collaborated with UX designers and product managers
- Participated in code reviews and mentored junior developers

Education:

Bachelor of Science in Computer Science
Massachusetts Institute of Technology | 2015
GPA: 3.85/4.0

Certifications:
- AWS Certified Solutions Architect - Professional
- Certified Kubernetes Administrator (CKA)
- MongoDB Certified Developer`;

  // Save to temporary file
  const tempFile = path.join(__dirname, 'temp-test-resume.txt');
  fs.writeFileSync(tempFile, sampleResume);
  console.log('📝 Created sample resume file\n');

  try {
    // Create FormData with file
    const FormData = (await import('node-fetch')).FormData || globalThis.FormData;
    const formData = new FormData();
    
    const fileContent = fs.readFileSync(tempFile);
    const blob = new Blob([fileContent], { type: 'text/plain' });
    formData.append('resume', blob, 'test-resume.txt');

    console.log('📤 Uploading resume to http://localhost:3001/api/resume/upload\n');

    // Send request
    const response = await fetch('http://localhost:3001/api/resume/upload', {
      method: 'POST',
      body: formData,
    });

    const result = await response.json();

    if (response.ok && result.success) {
      console.log('✅ Resume parsed successfully!\n');
      console.log('📊 Extracted Data:');
      console.log('─────────────────────────────────────────\n');
      
      console.log('👤 Name:', result.data.name || '(Not found)');
      console.log('📧 Email:', result.data.email || '(Not found)');
      console.log('📱 Phone:', result.data.phone || '(Not found)');
      console.log('\n💼 Skills Found:', result.data.skills.length);
      if (result.data.skills.length > 0) {
        console.log('   ', result.data.skills.slice(0, 10).join(', '));
        if (result.data.skills.length > 10) {
          console.log('   ', `... and ${result.data.skills.length - 10} more`);
        }
      }
      
      console.log('\n🎓 Education Entries:', result.data.education.length);
      result.data.education.forEach((edu, i) => {
        console.log(`   ${i + 1}. ${edu}`);
      });
      
      console.log('\n💼 Experience Entries:', result.data.experience.length);
      result.data.experience.slice(0, 5).forEach((exp, i) => {
        console.log(`   ${i + 1}. ${exp}`);
      });
      if (result.data.experience.length > 5) {
        console.log(`   ... and ${result.data.experience.length - 5} more`);
      }
      
      console.log('\n📝 Summary:', result.data.summary?.substring(0, 100) + '...' || '(Not found)');
      
      console.log('\n✅ All tests passed!\n');
    } else {
      console.error('❌ Upload failed:', result.error || result.message);
      console.error('Response:', JSON.stringify(result, null, 2));
    }
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error(error);
  } finally {
    // Cleanup temp file
    if (fs.existsSync(tempFile)) {
      fs.unlinkSync(tempFile);
      console.log('🗑️  Cleaned up test file');
    }
  }
}

// Run test
testResumeUpload();






