/**
 * CLIENT-SIDE Resume Parser
 * Temporary fallback that works WITHOUT Edge Functions
 * Uses browser-side PDF parsing + direct LLM API calls
 */

import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { LLMResumeData } from '@/components/ResumeParsedView';

// Set up PDF.js worker
GlobalWorkerOptions.workerSrc = pdfWorker;

/**
 * Extract text from PDF file (client-side)
 */
async function extractPdfText(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await getDocument({ data: arrayBuffer }).promise;
  
  let text = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item: any) => ('str' in item ? item.str : ''))
      .join(' ');
    text += pageText + '\n';
  }
  
  return text.trim();
}

/**
 * Parse resume using Gemini API (client-side)
 */
async function parseWithGemini(text: string): Promise<LLMResumeData> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  
  if (!apiKey) {
    throw new Error('VITE_GEMINI_API_KEY not found in environment');
  }

  const prompt = `You are an AI Resume Parser. Extract structured data from the following resume text.

Return ONLY valid JSON with this exact structure:

{
  "summary": "Professional summary or objective",
  "personal_info": {
    "name": "Full name",
    "email": "email@example.com",
    "phone": "phone number",
    "location": "city, country",
    "linkedin": "LinkedIn URL",
    "portfolio": "Portfolio URL"
  },
  "education": [
    {
      "degree": "Degree name",
      "institution": "University name",
      "year": "Year",
      "gpa": "GPA",
      "achievements": []
    }
  ],
  "experience": [
    {
      "role": "Job title",
      "company": "Company name",
      "duration": "Date range",
      "location": "Location",
      "responsibilities": [],
      "achievements": []
    }
  ],
  "skills": {
    "technical": [],
    "soft": [],
    "languages": [],
    "tools": []
  },
  "projects": [
    {
      "name": "Project name",
      "description": "Description",
      "technologies": [],
      "link": "URL",
      "highlights": []
    }
  ],
  "certifications": [
    {
      "name": "Certification name",
      "issuer": "Issuer",
      "date": "Date",
      "expires": "Expiry",
      "credential_id": "ID"
    }
  ],
  "achievements": [
    {
      "title": "Achievement title",
      "description": "Description",
      "date": "Date"
    }
  ],
  "rating": {
    "overall_score": 75,
    "category_scores": {
      "formatting": 80,
      "content": 75,
      "skills": 70,
      "experience": 80,
      "impact": 65
    },
    "strengths": ["Strength 1", "Strength 2", "Strength 3"],
    "improvements": ["Improvement 1", "Improvement 2", "Improvement 3"],
    "ats_friendly": true
  }
}

Rating Guidelines - ANALYZE THIS SPECIFIC RESUME:
- overall_score: 0-100 based on THIS resume's actual quality (analyze the actual content)
- category_scores: Rate THIS resume's formatting, content, skills, experience, impact (each 0-100)
- strengths: List 3-5 SPECIFIC things THIS ACTUAL RESUME does well (reference actual content from the resume)
- improvements: List 3-5 SPECIFIC, ACTIONABLE suggestions for THIS PARTICULAR RESUME (based on what's missing or could be better)
- ats_friendly: true if THIS resume format is ATS-compatible, false otherwise

IMPORTANT: 
- Analyze the ACTUAL resume content below
- Give UNIQUE feedback specific to this person's resume
- Reference ACTUAL details from their resume (skills, companies, achievements)
- Scores should reflect THIS resume's quality, not a generic score
- Every resume should get DIFFERENT feedback based on its unique content

Resume Text:
${text}`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.4,  // Increased for more varied, specific responses
          topP: 0.95,
          topK: 40,
          maxOutputTokens: 4096,
        },
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.status}`);
  }

  const data = await response.json();
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';

  console.log('🔍 Raw Gemini response (first 200 chars):', rawText.substring(0, 200));

  // Clean markdown formatting - handle ALL variations
  let cleanText = rawText
    .replace(/```json\n*/gi, '')     // Remove ```json
    .replace(/```javascript\n*/gi, '') // Remove ```javascript
    .replace(/```\n*/g, '')           // Remove all other ```
    .replace(/`/g, '')                // Remove any remaining backticks
    .trim();

  // If text starts with any non-JSON character, try to find JSON object
  if (!cleanText.startsWith('{') && !cleanText.startsWith('[')) {
    const jsonMatch = cleanText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      cleanText = jsonMatch[0];
    }
  }

  console.log('🧹 Cleaned text (first 200 chars):', cleanText.substring(0, 200));

  try {
    return JSON.parse(cleanText);
  } catch (parseError) {
    console.error('❌ JSON parse error:', parseError);
    console.error('🔍 Attempted to parse:', cleanText.substring(0, 500));
    throw new Error('LLM returned invalid JSON. Please try again.');
  }
}

/**
 * Parse resume using Groq API (client-side)
 */
async function parseWithGroq(text: string): Promise<LLMResumeData> {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;
  
  if (!apiKey) {
    throw new Error('VITE_GROQ_API_KEY not found in environment');
  }

  const prompt = `You are an AI Resume Parser and Career Advisor. Extract structured data from the following resume text and provide a comprehensive rating.

Return ONLY valid JSON with this exact structure:

{
  "summary": "Professional summary",
  "personal_info": {"name": "", "email": "", "phone": "", "location": "", "linkedin": "", "portfolio": ""},
  "education": [{"degree": "", "institution": "", "year": "", "gpa": "", "achievements": []}],
  "experience": [{"role": "", "company": "", "duration": "", "location": "", "responsibilities": [], "achievements": []}],
  "skills": {"technical": [], "soft": [], "languages": [], "tools": []},
  "projects": [{"name": "", "description": "", "technologies": [], "link": "", "highlights": []}],
  "certifications": [{"name": "", "issuer": "", "date": "", "expires": "", "credential_id": ""}],
  "achievements": [{"title": "", "description": "", "date": ""}],
  "rating": {
    "overall_score": 75,
    "category_scores": {
      "formatting": 80,
      "content": 75,
      "skills": 70,
      "experience": 80,
      "impact": 65
    },
    "strengths": ["Strength 1", "Strength 2", "Strength 3"],
    "improvements": ["Improvement 1", "Improvement 2", "Improvement 3"],
    "ats_friendly": true
  }
}

Rating Guidelines - ANALYZE THIS SPECIFIC RESUME:
CRITICAL: You MUST analyze the ACTUAL resume content and provide UNIQUE, PERSONALIZED feedback.

- overall_score: Based on THIS person's actual resume quality
- category_scores: Rate THIS resume specifically (each 0-100)
- strengths: List 3-5 SPECIFIC things THIS RESUME does well (mention actual skills, companies, or achievements from the resume)
- improvements: List 3-5 ACTIONABLE suggestions for THIS PERSON based on what's in their resume
- ats_friendly: Analyze THIS resume's format

INSTRUCTIONS:
1. Read the resume carefully and analyze its ACTUAL content
2. Reference SPECIFIC details (skills, companies, projects, achievements)
3. Give feedback that's UNIQUE to this person's background
4. Scores must VARY based on actual quality (junior dev ≠ senior architect)
5. Make strengths and improvements reference ACTUAL resume content

Resume Text:
${text}`;

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile', // Updated to latest model
      temperature: 0.4,  // Increased for more specific, varied feedback
      messages: [
        { role: 'system', content: 'You are an expert AI Resume Parser and Career Advisor. Analyze each resume individually and provide SPECIFIC, UNIQUE feedback based on the actual content. Return only valid JSON.' },
        { role: 'user', content: prompt },
      ],
      max_tokens: 4096,
    }),
  });

  if (!response.ok) {
    throw new Error(`Groq API error: ${response.status}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content || '{}';

  console.log('🔍 Raw Groq response (first 200 chars):', 
    typeof content === 'string' ? content.substring(0, 200) : JSON.stringify(content).substring(0, 200)
  );

  if (typeof content === 'string') {
    // Clean any markdown formatting from Groq response
    let cleanText = content
      .replace(/```json\n*/gi, '')
      .replace(/```javascript\n*/gi, '')
      .replace(/```\n*/g, '')
      .replace(/`/g, '')
      .trim();

    // Extract JSON if wrapped in text
    if (!cleanText.startsWith('{') && !cleanText.startsWith('[')) {
      const jsonMatch = cleanText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        cleanText = jsonMatch[0];
      }
    }

    console.log('🧹 Cleaned Groq text (first 200 chars):', cleanText.substring(0, 200));

    try {
      return JSON.parse(cleanText);
    } catch (parseError) {
      console.error('❌ Groq JSON parse error:', parseError);
      console.error('🔍 Attempted to parse:', cleanText.substring(0, 500));
      throw new Error('LLM returned invalid JSON. Please try again.');
    }
  }

  return content;
}

/**
 * MAIN: Parse resume client-side (fallback when Edge Function unavailable)
 */
export async function parseResumeClientSide(file: File): Promise<LLMResumeData> {
  console.log('🔄 Using CLIENT-SIDE parsing (Edge Function fallback)');
  
  // Extract text from PDF
  console.log('📄 Extracting text from PDF...');
  const text = await extractPdfText(file);
  
  if (!text || text.length < 50) {
    throw new Error('Could not extract sufficient text from PDF');
  }
  
  console.log(`📝 Extracted ${text.length} characters`);
  
  // Try Gemini first
  try {
    console.log('🤖 Parsing with Gemini (client-side)...');
    const result = await parseWithGemini(text);
    return {
      ...result,
      _meta: {
        parser: 'gemini',
        parsed_at: new Date().toISOString(),
      },
    };
  } catch (error) {
    console.warn('⚠️  Gemini failed, trying Groq:', error);
  }
  
  // Fallback to Groq
  console.log('🤖 Parsing with Groq (client-side)...');
  const result = await parseWithGroq(text);
  return {
    ...result,
    _meta: {
      parser: 'groq',
      parsed_at: new Date().toISOString(),
    },
  };
}

