import express from 'express';
import multer from 'multer';
import mammoth from 'mammoth';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { parseResumeWithLLM } from '../services/llmParser.js';

// pdf-parse is a CommonJS module, bridge it to ESM using createRequire
const require = createRequire(import.meta.url);
// pdf-parse v2.4.5 exports an object with PDFParse as the main function
const pdfParseModule = require('pdf-parse');
// Extract the PDFParse function from the module
const pdfParse = pdfParseModule.PDFParse || pdfParseModule.default || pdfParseModule;

// Verify pdf-parse is loaded correctly
if (typeof pdfParse !== 'function') {
  console.error('❌ CRITICAL: pdf-parse did not load as a function.');
  console.error('   Module type:', typeof pdfParseModule);
  console.error('   Module keys:', Object.keys(pdfParseModule || {}));
  console.error('   PDFParse type:', typeof pdfParseModule?.PDFParse);
  throw new Error('pdf-parse module failed to load correctly. PDFParse function not found.');
}
console.log('✅ pdf-parse loaded successfully, type:', typeof pdfParse);

const router = express.Router();

// Configure __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure multer for file upload - using memory storage for PDFs
const memoryStorage = multer.memoryStorage();

// Memory storage for PDF parsing (no disk I/O)
const upload = multer({
  storage: memoryStorage, // Store files in memory instead of disk
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max file size
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF and DOCX files are allowed.'));
    }
  },
});

/**
 * Extract text from PDF buffer (in-memory)
 * @param {Buffer} dataBuffer - PDF file buffer in memory
 * @param {string} fileName - Original file name for logging
 * @returns {Promise<string>} Extracted text content
 */
async function extractTextFromPDFBuffer(dataBuffer, fileName = 'unknown') {
  try {
    // Step 1: Validate buffer exists
    if (!dataBuffer) {
      throw new Error('PDF buffer is null or undefined');
    }
    
    if (!Buffer.isBuffer(dataBuffer)) {
      throw new Error(`Invalid buffer type. Expected Buffer, got: ${typeof dataBuffer}`);
    }
    
    if (dataBuffer.length === 0) {
      throw new Error('PDF buffer is empty');
    }
    
    console.log(`📄 Processing PDF from memory: ${fileName}`);
    console.log('📦 PDF buffer size:', dataBuffer.length, 'bytes');
    
    // Step 2: Verify pdfParse is a function before calling
    if (typeof pdfParse !== 'function') {
      console.error('❌ pdfParse type check failed');
      console.error('   pdfParse type:', typeof pdfParse);
      console.error('   pdfParse value:', pdfParse);
      console.error('   pdfParseModule keys:', Object.keys(pdfParseModule || {}));
      
      // Try to reload the function
      const reloadedPdfParse = pdfParseModule?.PDFParse;
      if (typeof reloadedPdfParse === 'function') {
        console.log('⚠️  Reloading PDFParse function...');
        // This won't work in the same execution, but helps with debugging
      }
      
      throw new Error(`pdfParse is not a function. Type: ${typeof pdfParse}. The server may need to be restarted.`);
    }
    
    // Step 3: Parse PDF buffer directly from memory
    console.log('🔄 Calling pdfParse with buffer from memory...');
    console.log('   pdfParse function name:', pdfParse.name || '(anonymous)');
    console.log('   Buffer type:', Buffer.isBuffer(dataBuffer) ? 'Buffer' : typeof dataBuffer);
    
    let data;
    try {
      // Call the function - if it's still not a function here, we'll catch it
      if (typeof pdfParse !== 'function') {
        throw new Error('pdfParse became non-function between checks');
      }
      data = await pdfParse(dataBuffer);
    } catch (parseError) {
      console.error('❌ pdfParse call failed:', parseError.message);
      console.error('   Error type:', parseError.constructor.name);
      console.error('   pdfParse type at call time:', typeof pdfParse);
      
      // If it's a "not a function" error, provide more context
      if (parseError.message && parseError.message.includes('not a function')) {
        throw new Error(`PDF parser function error. Server restart required. Error: ${parseError.message}`);
      }
      
      throw new Error(`PDF parsing failed: ${parseError.message}`);
    }
    
    // Step 4: Validate parsed result
    if (!data || typeof data !== 'object') {
      throw new Error(`Invalid parse result. Expected object, got: ${typeof data}`);
    }
    
    console.log('✅ PDF parsed successfully');
    console.log('📝 Extracted text length:', data.text?.length || 0, 'characters');
    console.log('📊 PDF metadata:', {
      pages: data.numpages || 'unknown',
      info: data.info?.Title || 'No title'
    });
    
    // Step 5: Validate extracted text
    if (!data.text || typeof data.text !== 'string') {
      throw new Error('PDF parsing did not return text. Result type: ' + typeof data.text);
    }
    
    if (data.text.trim().length === 0) {
      throw new Error('PDF file appears to be empty or contains no extractable text. This might be a scanned image PDF.');
    }
    
    return data.text;
  } catch (error) {
    console.error('❌ PDF extraction error:', error.message);
    console.error('Error type:', error.constructor.name);
    if (error.stack) {
      console.error('Stack trace:', error.stack);
    }
    
    // Provide more helpful error messages
    if (error.message.includes('not a function')) {
      throw new Error('PDF parser module error. The server may need to be restarted to load the module correctly.');
    }
    if (error.message.includes('empty') || error.message.includes('no extractable text')) {
      throw new Error('PDF appears to be empty or contains only images. Please use a text-based PDF.');
    }
    
    throw new Error(`Failed to extract text from PDF file: ${error.message}`);
  }
}

/**
 * Extract text from DOCX file
 */
async function extractTextFromDOCX(filePath) {
  try {
    console.log('📄 Reading DOCX file:', filePath);
    const result = await mammoth.extractRawText({ path: filePath });
    console.log('✅ DOCX parsed successfully');
    console.log('📝 Extracted text length:', result.value?.length || 0, 'characters');
    
    if (!result.value || result.value.trim().length === 0) {
      throw new Error('DOCX file appears to be empty or contains no extractable text');
    }
    
    return result.value;
  } catch (error) {
    console.error('❌ DOCX extraction error:', error.message);
    console.error('Stack:', error.stack);
    throw new Error(`Failed to extract text from DOCX file: ${error.message}`);
  }
}

/**
 * Extract structured data from resume text using regex and keyword matching
 */
function extractData(text) {
  const data = {
    name: '',
    email: '',
    phone: '',
    skills: [],
    education: [],
    experience: [],
    projects: [],
    summary: '',
  };

  // Extract email
  const emailRegex = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/gi;
  const emailMatches = text.match(emailRegex);
  if (emailMatches && emailMatches.length > 0) {
    data.email = emailMatches[0];
  }

  // Extract phone number (supports various formats)
  const phoneRegex = /(\+?\d{1,3}[-.\s]?)?(\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}/g;
  const phoneMatches = text.match(phoneRegex);
  if (phoneMatches && phoneMatches.length > 0) {
    data.phone = phoneMatches[0].trim();
  }

  // Extract name (usually first line or near contact info)
  const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  if (lines.length > 0) {
    // Try to find name in first few lines (before email/phone)
    for (let i = 0; i < Math.min(5, lines.length); i++) {
      const line = lines[i];
      // Name is typically 2-4 words, not too long, no special chars
      if (
        line.length < 50 &&
        line.split(' ').length >= 2 &&
        line.split(' ').length <= 4 &&
        !/[@\d]/.test(line) &&
        !line.toLowerCase().includes('resume') &&
        !line.toLowerCase().includes('curriculum')
      ) {
        data.name = line;
        break;
      }
    }
  }

  // Extract skills (common technical skills)
  const skillKeywords = [
    'JavaScript', 'TypeScript', 'Python', 'Java', 'C\\+\\+', 'C#', 'Ruby', 'PHP', 'Swift', 'Kotlin',
    'React', 'Angular', 'Vue', 'Node\\.js', 'Express', 'Django', 'Flask', 'Spring', 'Laravel',
    'HTML', 'CSS', 'SASS', 'LESS', 'Tailwind',
    'SQL', 'MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'Oracle',
    'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'Jenkins', 'Git', 'GitHub', 'GitLab',
    'Machine Learning', 'AI', 'TensorFlow', 'PyTorch', 'Scikit-learn',
    'REST API', 'GraphQL', 'Microservices', 'Agile', 'Scrum',
    'Linux', 'Unix', 'Windows Server',
    'Excel', 'Power BI', 'Tableau',
    'Communication', 'Leadership', 'Problem Solving', 'Team Work', 'Project Management'
  ];

  const foundSkills = new Set();
  skillKeywords.forEach(skill => {
    const regex = new RegExp(`\\b${skill}\\b`, 'gi');
    if (regex.test(text)) {
      foundSkills.add(skill.replace(/\\[+.]/g, match => match[1]));
    }
  });
  data.skills = Array.from(foundSkills);

  // Extract education with structured format
  const educationKeywords = [
    'Bachelor', 'Master', 'PhD', 'Doctorate', 'Associate', 'Diploma',
    'B\\.S\\.', 'B\\.A\\.', 'M\\.S\\.', 'M\\.A\\.', 'MBA', 'Ph\\.D\\.',
    'Computer Science', 'Engineering', 'Business', 'Mathematics', 'Physics',
    'University', 'College', 'Institute', 'School'
  ];

  const educationSection = extractSection(text, ['education', 'academic', 'qualification']);
  if (educationSection) {
    const eduLines = educationSection.split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 5);
    
    eduLines.forEach(line => {
      // Check if line contains education keywords
      const hasEduKeyword = educationKeywords.some(keyword => {
        const regex = new RegExp(`\\b${keyword}\\b`, 'i');
        return regex.test(line);
      });
      
      if (hasEduKeyword) {
        // Try to parse degree, institution, year
        const yearMatch = line.match(/\b(20\d{2}|19\d{2})\b/);
        const year = yearMatch ? yearMatch[0] : '';
        
        // Extract degree (usually contains Bachelor, Master, etc.)
        const degreeMatch = line.match(/\b(Bachelor|Master|PhD|Doctorate|Associate|Diploma|B\.S\.|B\.A\.|M\.S\.|M\.A\.|MBA|Ph\.D\.)[\s\S]{0,50}/i);
        const degree = degreeMatch ? degreeMatch[0].trim() : '';
        
        // Institution is usually the rest (or contains University, College, etc.)
        const institutionMatch = line.match(/(University|College|Institute|School)[\s\S]{0,50}/i);
        const institution = institutionMatch 
          ? institutionMatch[0].trim() 
          : (line.replace(degree, '').replace(year, '').trim() || line);
        
        // Avoid duplicates
        const isDuplicate = data.education.some(edu => 
          edu.degree === degree && edu.institution === institution
        );
        
        if (!isDuplicate && (degree || institution)) {
          data.education.push({
            degree: degree || line,
            institution: institution,
            year: year
          });
        }
      }
    });
  }

  // Extract experience with structured format
  const experienceSection = extractSection(text, ['experience', 'employment', 'work history', 'professional experience']);
  if (experienceSection) {
    const expLines = experienceSection.split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 10);
    
    // Look for job titles and companies
    const jobTitleKeywords = [
      'developer', 'engineer', 'architect', 'manager', 'analyst', 'designer',
      'consultant', 'specialist', 'lead', 'senior', 'junior', 'intern',
      'director', 'coordinator', 'administrator', 'programmer'
    ];

    let currentExp = null;
    let descriptionLines = [];

    expLines.forEach((line, index) => {
      const hasJobKeyword = jobTitleKeywords.some(keyword => 
        line.toLowerCase().includes(keyword)
      );
      const hasDatePattern = /\b(20\d{2}|19\d{2})\b|\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/.test(line);
      const isCompanyLine = /(Inc\.|LLC|Corp|Ltd|Company|Technologies|Solutions)/i.test(line);
      
      // If we find a new job entry
      if (hasJobKeyword || (hasDatePattern && line.length < 100)) {
        // Save previous experience if exists
        if (currentExp) {
          currentExp.description = descriptionLines.join(' ').trim();
          data.experience.push(currentExp);
        }
        
        // Parse role, org, duration from line
        const parts = line.split(/[•|–|-]/).map(p => p.trim()).filter(p => p);
        const role = parts[0] || line;
        const org = parts[1] || '';
        const duration = parts[2] || (hasDatePattern ? line.match(/\b(20\d{2}|19\d{2})\b|\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[\s\S]{0,20}/)?.[0] : '');
        
        currentExp = {
          role: role,
          org: org,
          duration: duration || '',
          description: ''
        };
        descriptionLines = [];
      } else if (currentExp && (line.startsWith('-') || line.startsWith('•') || line.startsWith('*'))) {
        // Bullet point for current experience
        descriptionLines.push(line.replace(/^[-•*]\s*/, ''));
      } else if (currentExp && line.length > 20) {
        // Additional description line
        descriptionLines.push(line);
      }
    });

    // Save last experience
    if (currentExp) {
      currentExp.description = descriptionLines.join(' ').trim();
      data.experience.push(currentExp);
    }

    // Fallback: if no structured experience found, use simple format
    if (data.experience.length === 0) {
      expLines.forEach(line => {
        if (jobTitleKeywords.some(keyword => line.toLowerCase().includes(keyword)) || 
            /\b(20\d{2}|19\d{2})\b/.test(line)) {
          const parts = line.split(/[•|–|-]/).map(p => p.trim());
          data.experience.push({
            role: parts[0] || line,
            org: parts[1] || '',
            duration: parts[2] || '',
            description: ''
          });
        }
      });
    }
  }

  // Extract projects
  const projectsSection = extractSection(text, ['projects', 'project', 'portfolio', 'personal projects']);
  if (projectsSection) {
    const projLines = projectsSection.split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 5);
    
    let currentProject = null;
    let descriptionLines = [];

    projLines.forEach((line) => {
      // Project names are usually short, capitalized, and don't contain dates/emails
      const looksLikeProjectName = 
        line.length < 80 &&
        line.length > 3 &&
        !/@/.test(line) &&
        !/\b(20\d{2}|19\d{2})\b/.test(line) &&
        (line[0] === line[0].toUpperCase() || /^[A-Z]/.test(line));

      if (looksLikeProjectName && !line.startsWith('-') && !line.startsWith('•')) {
        // Save previous project
        if (currentProject) {
          currentProject.description = descriptionLines.join(' ').trim();
          data.projects.push(currentProject);
        }
        
        currentProject = {
          name: line,
          description: '',
          technologies: []
        };
        descriptionLines = [];
      } else if (currentProject) {
        if (line.startsWith('-') || line.startsWith('•') || line.startsWith('*')) {
          descriptionLines.push(line.replace(/^[-•*]\s*/, ''));
        } else if (line.length > 10) {
          descriptionLines.push(line);
        }
        
        // Extract technologies from description
        const techKeywords = ['React', 'Node.js', 'Python', 'JavaScript', 'TypeScript', 'Java', 'SQL', 'MongoDB', 'PostgreSQL', 'AWS', 'Docker', 'Kubernetes'];
        techKeywords.forEach(tech => {
          if (line.toLowerCase().includes(tech.toLowerCase()) && 
              !currentProject.technologies.includes(tech)) {
            currentProject.technologies.push(tech);
          }
        });
      }
    });

    // Save last project
    if (currentProject) {
      currentProject.description = descriptionLines.join(' ').trim();
      data.projects.push(currentProject);
    }
  }

  // Extract summary/objective
  const summarySection = extractSection(text, ['summary', 'objective', 'profile', 'about']);
  if (summarySection) {
    const summaryLines = summarySection.split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 20)
      .slice(0, 5); // Take first 5 meaningful lines
    
    data.summary = summaryLines.join(' ').substring(0, 500); // Limit to 500 chars
  }

  // If no summary found, create one from experience
  if (!data.summary && data.experience.length > 0) {
    data.summary = `Professional with experience in ${data.skills.slice(0, 5).join(', ')}`;
  }

  return data;
}

/**
 * Helper function to extract a specific section from resume text
 */
function extractSection(text, sectionKeywords) {
  const lines = text.split('\n');
  let sectionStart = -1;
  let sectionEnd = -1;

  // Find section start
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].toLowerCase().trim();
    if (sectionKeywords.some(keyword => line.includes(keyword))) {
      sectionStart = i + 1;
      break;
    }
  }

  if (sectionStart === -1) return '';

  // Find section end (next section or end of document)
  const nextSectionKeywords = [
    'education', 'experience', 'skills', 'projects', 'certifications',
    'awards', 'publications', 'references', 'interests'
  ];

  for (let i = sectionStart; i < lines.length; i++) {
    const line = lines[i].toLowerCase().trim();
    if (nextSectionKeywords.some(keyword => 
      line === keyword || line === keyword + ':' || line === keyword.toUpperCase()
    )) {
      sectionEnd = i;
      break;
    }
  }

  if (sectionEnd === -1) sectionEnd = lines.length;

  return lines.slice(sectionStart, sectionEnd).join('\n');
}

/**
 * Generate detailed analysis of parsed resume data
 */
function generateDetailedAnalysis(parsedData, fullText) {
  const analysis = {
    completeness: {
      score: 0,
      details: {}
    },
    strengths: [],
    improvements: [],
    skillCategories: {
      technical: [],
      soft: [],
      tools: [],
      languages: []
    },
    experienceLevel: 'Entry Level',
    recommendations: []
  };

  // Calculate completeness score
  let completenessScore = 0;
  const maxScore = 100;

  if (parsedData.name) {
    completenessScore += 15;
    analysis.completeness.details.name = { present: true, score: 15 };
  } else {
    analysis.completeness.details.name = { present: false, score: 0 };
    analysis.improvements.push('Add your full name at the top of the resume');
  }

  if (parsedData.email) {
    completenessScore += 15;
    analysis.completeness.details.contact = { present: true, score: 15 };
  } else {
    analysis.completeness.details.contact = { present: false, score: 0 };
    analysis.improvements.push('Include contact information (email and phone)');
  }

  if (parsedData.skills.length > 0) {
    const skillScore = Math.min(20, parsedData.skills.length * 2);
    completenessScore += skillScore;
    analysis.completeness.details.skills = { present: true, count: parsedData.skills.length, score: skillScore };
    if (parsedData.skills.length >= 5) {
      analysis.strengths.push(`Strong skill set with ${parsedData.skills.length} identified skills`);
    }
  } else {
    analysis.completeness.details.skills = { present: false, count: 0, score: 0 };
    analysis.improvements.push('Add a dedicated skills section highlighting your technical and soft skills');
  }

  if (parsedData.experience.length > 0) {
    const expScore = Math.min(30, parsedData.experience.length * 10);
    completenessScore += expScore;
    analysis.completeness.details.experience = { present: true, count: parsedData.experience.length, score: expScore };
    
    // Determine experience level
    if (parsedData.experience.length >= 5) {
      analysis.experienceLevel = 'Senior Level';
      analysis.strengths.push('Extensive work experience demonstrated');
    } else if (parsedData.experience.length >= 3) {
      analysis.experienceLevel = 'Mid Level';
      analysis.strengths.push('Good professional experience');
    } else if (parsedData.experience.length >= 1) {
      analysis.experienceLevel = 'Junior Level';
    }
  } else {
    analysis.completeness.details.experience = { present: false, count: 0, score: 0 };
    analysis.improvements.push('Add work experience with specific achievements and responsibilities');
  }

  if (parsedData.education.length > 0) {
    const eduScore = Math.min(20, parsedData.education.length * 10);
    completenessScore += eduScore;
    analysis.completeness.details.education = { present: true, count: parsedData.education.length, score: eduScore };
    analysis.strengths.push('Educational background clearly stated');
  } else {
    analysis.completeness.details.education = { present: false, count: 0, score: 0 };
    analysis.improvements.push('Include your educational qualifications');
  }

  analysis.completeness.score = Math.min(completenessScore, maxScore);

  // Categorize skills
  const technicalSkills = ['JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Ruby', 'PHP', 'Swift', 'Kotlin', 'React', 'Angular', 'Vue', 'Node.js', 'Django', 'Flask', 'Spring'];
  const softSkills = ['Communication', 'Leadership', 'Problem Solving', 'Team Work', 'Project Management'];
  const tools = ['Git', 'Docker', 'Kubernetes', 'Jenkins', 'AWS', 'Azure', 'GCP'];
  const languages = ['SQL', 'HTML', 'CSS', 'GraphQL'];

  parsedData.skills.forEach(skill => {
    if (technicalSkills.some(t => skill.toLowerCase().includes(t.toLowerCase()))) {
      analysis.skillCategories.technical.push(skill);
    } else if (softSkills.some(s => skill.toLowerCase().includes(s.toLowerCase()))) {
      analysis.skillCategories.soft.push(skill);
    } else if (tools.some(tool => skill.toLowerCase().includes(tool.toLowerCase()))) {
      analysis.skillCategories.tools.push(skill);
    } else if (languages.some(lang => skill.toLowerCase().includes(lang.toLowerCase()))) {
      analysis.skillCategories.languages.push(skill);
    } else {
      analysis.skillCategories.technical.push(skill);
    }
  });

  // Generate recommendations
  if (analysis.completeness.score < 60) {
    analysis.recommendations.push('Your resume needs significant improvements to meet industry standards');
  } else if (analysis.completeness.score < 80) {
    analysis.recommendations.push('Good foundation, but adding more details would strengthen your resume');
  } else {
    analysis.recommendations.push('Well-structured resume with comprehensive information');
  }

  if (parsedData.skills.length < 5) {
    analysis.recommendations.push('Consider adding more relevant skills to showcase your expertise');
  }

  if (!parsedData.summary) {
    analysis.recommendations.push('Add a professional summary at the top to highlight your key qualifications');
  }

  if (parsedData.experience.length > 0 && parsedData.experience.length < 3) {
    analysis.recommendations.push('Expand your work experience section with more details about achievements and impact');
  }

  // Check for action verbs in experience
  const actionVerbs = ['developed', 'created', 'managed', 'led', 'implemented', 'designed', 'improved', 'increased', 'reduced'];
  const hasActionVerbs = actionVerbs.some(verb => fullText.toLowerCase().includes(verb));
  
  if (hasActionVerbs) {
    analysis.strengths.push('Uses strong action verbs to describe accomplishments');
  } else {
    analysis.improvements.push('Use more action verbs (e.g., developed, managed, led) to describe your achievements');
  }

  // Check resume length
  const wordCount = fullText.split(/\s+/).length;
  if (wordCount < 200) {
    analysis.improvements.push('Resume appears too brief. Aim for 300-800 words for optimal detail');
  } else if (wordCount > 1000) {
    analysis.improvements.push('Resume might be too lengthy. Consider condensing to 1-2 pages');
  } else {
    analysis.strengths.push('Appropriate resume length');
  }

  return analysis;
}

/**
 * POST /api/resume/parse-llm
 * NEW: Parse resume using Gemini/Groq LLM (Comprehensive AI-powered parsing)
 * 
 * Expected request:
 * - Content-Type: multipart/form-data
 * - Field name: 'resume'
 * - File type: application/pdf
 * 
 * Response format: Dynamic JSON based on LLM output
 */
router.post('/parse-llm', upload.single('resume'), async (req, res) => {
  try {
    console.log('📥 Received LLM parse request');
    console.log('📁 Request file:', req.file ? {
      fieldname: req.file.fieldname,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      hasBuffer: !!req.file.buffer,
    } : 'No file');

    // Step 1: Validate file
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded',
        message: 'Please upload a PDF file',
      });
    }

    if (req.file.mimetype !== 'application/pdf') {
      return res.status(400).json({
        success: false,
        error: 'Invalid file type',
        message: `Only PDF files are supported. Received: ${req.file.mimetype}`,
      });
    }

    if (!req.file.buffer || req.file.buffer.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Empty file',
        message: 'The uploaded file is empty',
      });
    }

    // Step 2: Extract text from PDF
    console.log(`📄 Extracting text from: ${req.file.originalname}`);
    const pdfBuffer = req.file.buffer;
    const extractedText = await extractTextFromPDFBuffer(pdfBuffer, req.file.originalname);

    if (!extractedText || extractedText.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No text extracted',
        message: 'Could not extract text from PDF. It may be image-based or corrupted.',
      });
    }

    console.log(`✅ Extracted ${extractedText.length} characters`);

    // Step 3: Parse with LLM (Gemini or Groq)
    console.log('🤖 Parsing with LLM...');
    const parsedData = await parseResumeWithLLM(extractedText);

    console.log('✅ LLM parsing completed successfully');
    console.log('📊 Parsed data summary:', {
      parser: parsedData._meta?.parser,
      hasPersonalInfo: !!parsedData.personal_info,
      educationCount: parsedData.education?.length || 0,
      experienceCount: parsedData.experience?.length || 0,
      projectsCount: parsedData.projects?.length || 0,
      certificationsCount: parsedData.certifications?.length || 0,
      achievementsCount: parsedData.achievements?.length || 0,
    });

    // Step 4: Return structured response
    return res.json({
      success: true,
      message: 'Resume parsed successfully with AI',
      data: parsedData,
      metadata: {
        fileName: req.file.originalname,
        fileSize: `${(req.file.size / 1024).toFixed(2)} KB`,
        textLength: extractedText.length,
        parser: parsedData._meta?.parser,
        parsedAt: parsedData._meta?.parsed_at,
      }
    });

  } catch (error) {
    console.error('❌ LLM parsing error:', error);
    console.error('Error stack:', error.stack);

    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to parse resume',
      message: 'An error occurred while parsing your resume with AI. Please try again.',
      ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
    });
  }
});

/**
 * POST /api/resume/parse
 * Parse resume file (PDF only) and return structured data (Legacy endpoint)
 * 
 * Expected request:
 * - Content-Type: multipart/form-data
 * - Field name: 'resume'
 * - File type: application/pdf
 * 
 * Response format:
 * {
 *   name: string,
 *   phone: string,
 *   email: string,
 *   skills: string[],
 *   experience: Array<{role, org, duration, description}>,
 *   education: Array<{degree, institution, year}>,
 *   projects: Array<{name, description, technologies?}>
 * }
 */
router.post('/parse', upload.single('resume'), async (req, res) => {
  try {
    console.log('📥 Received parse request');
    console.log('📋 Request body keys:', Object.keys(req.body || {}));
    console.log('📁 Request file:', req.file ? {
      fieldname: req.file.fieldname,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      hasBuffer: !!req.file.buffer,
      bufferSize: req.file.buffer?.length || 0
    } : 'No file');

    // Step 1: Validate file was uploaded
    if (!req.file) {
      console.error('❌ No file in request');
      return res.status(400).json({
        success: false,
        error: 'No file uploaded',
        message: 'Please upload a PDF file using the field name "resume"',
      });
    }

    // Step 2: Validate file type
    if (req.file.mimetype !== 'application/pdf') {
      console.error('❌ Invalid file type:', req.file.mimetype);
      return res.status(400).json({
        success: false,
        error: 'Unsupported file format',
        message: `Only PDF files are supported. Received: ${req.file.mimetype}`,
      });
    }

    // Step 3: Validate file size
    if (req.file.size === 0 || !req.file.buffer || req.file.buffer.length === 0) {
      console.error('❌ File is empty or buffer missing');
      return res.status(400).json({
        success: false,
        error: 'Empty file',
        message: 'The uploaded file is empty or could not be read',
      });
    }

    // Step 4: Get buffer from memory (no disk I/O)
    const pdfBuffer = req.file.buffer;
    
    console.log(`📄 Processing resume from memory: ${req.file.originalname} (${(req.file.size / 1024).toFixed(2)} KB)`);
    console.log('💾 Buffer in memory:', pdfBuffer.length, 'bytes');

    // Step 5: Extract text from PDF buffer (in-memory)
    console.log('🔄 Starting PDF text extraction from memory...');
    const extractedText = await extractTextFromPDFBuffer(pdfBuffer, req.file.originalname);

    if (!extractedText || typeof extractedText !== 'string') {
      throw new Error('PDF extraction returned invalid result');
    }

    if (extractedText.trim().length === 0) {
      throw new Error('No text could be extracted from the PDF file. The PDF might be image-based or corrupted.');
    }

    console.log(`✅ Extracted ${extractedText.length} characters from resume`);

    // Step 6: Extract structured data from text
    console.log('🔄 Extracting structured data...');
    const parsedData = extractData(extractedText);

    console.log(`✅ Parsed data summary:`, {
      name: parsedData.name ? 'Found' : 'Missing',
      email: parsedData.email ? 'Found' : 'Missing',
      phone: parsedData.phone ? 'Found' : 'Missing',
      skillsCount: parsedData.skills?.length || 0,
      experienceCount: parsedData.experience?.length || 0,
      educationCount: parsedData.education?.length || 0,
      projectsCount: parsedData.projects?.length || 0,
    });

    // Step 7: Return structured response matching frontend interface
    // No cleanup needed - file was in memory, automatically garbage collected
    const response = {
      name: parsedData.name || '',
      phone: parsedData.phone || '',
      email: parsedData.email || '',
      skills: Array.isArray(parsedData.skills) ? parsedData.skills : [],
      experience: Array.isArray(parsedData.experience) ? parsedData.experience : [],
      education: Array.isArray(parsedData.education) ? parsedData.education : [],
      projects: Array.isArray(parsedData.projects) ? parsedData.projects : [],
    };

    console.log('✅ Sending response with parsed data');
    return res.json(response);

  } catch (error) {
    console.error('❌ Resume parsing error:', error);
    console.error('Error name:', error.constructor.name);
    console.error('Error message:', error.message);
    if (error.stack) {
      console.error('Stack trace:', error.stack);
    }

    // Return error response with detailed information
    const errorMessage = error.message || 'Failed to parse resume';
    const statusCode = errorMessage.includes('not found') || errorMessage.includes('No file') ? 400 : 500;

    return res.status(statusCode).json({
      success: false,
      error: errorMessage,
      message: 'An error occurred while processing your resume. Please ensure it\'s a valid PDF file with extractable text.',
      ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
    });
  }
});

/**
 * POST /api/resume/upload
 * Upload and parse resume file (legacy endpoint, supports PDF and DOCX)
 */
router.post('/upload', upload.single('resume'), async (req, res) => {
  let filePath = null;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded',
        message: 'Please upload a PDF or DOCX file',
      });
    }

    filePath = req.file.path;
    const fileType = req.file.mimetype;
    
    console.log(`📄 Processing resume: ${req.file.originalname} (${fileType})`);

    let extractedText = '';

    // Extract text based on file type
    if (fileType === 'application/pdf') {
      extractedText = await extractTextFromPDF(filePath);
    } else if (
      fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      fileType === 'application/msword'
    ) {
      extractedText = await extractTextFromDOCX(filePath);
    } else {
      throw new Error('Unsupported file type');
    }

    if (!extractedText || extractedText.trim().length === 0) {
      throw new Error('No text could be extracted from the file');
    }

    console.log(`✅ Extracted ${extractedText.length} characters from resume`);

    // Extract structured data from text
    const parsedData = extractData(extractedText);

    console.log(`✅ Parsed data: Found ${parsedData.skills.length} skills, ${parsedData.education.length} education entries`);

    // Generate detailed analysis
    const analysis = generateDetailedAnalysis(parsedData, extractedText);

    // Clean up: Delete the uploaded file
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log('🗑️  Cleaned up temporary file');
    }

    // Return success response with detailed analysis
    return res.json({
      success: true,
      message: 'Resume parsed successfully',
      fileName: req.file.originalname,
      fileSize: `${(req.file.size / 1024).toFixed(2)} KB`,
      text: extractedText.substring(0, 1000), // Return first 1000 chars of raw text
      data: parsedData,
      analysis: analysis,
      metadata: {
        totalCharacters: extractedText.length,
        totalWords: extractedText.split(/\s+/).length,
        processedAt: new Date().toISOString(),
      }
    });

  } catch (error) {
    console.error('❌ Resume parsing error:', error);

    // Clean up file on error
    if (filePath && fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (cleanupError) {
        console.error('Failed to cleanup file:', cleanupError);
      }
    }

    // Return error response
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to parse resume',
      message: 'An error occurred while processing your resume. Please ensure it\'s a valid PDF or DOCX file.',
    });
  }
});

/**
 * GET /api/resume/test
 * Test endpoint to verify route is working
 */
router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'Resume API is working',
    endpoints: {
      upload: 'POST /api/resume/upload',
    },
  });
});

export default router;

