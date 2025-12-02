/**
 * Supabase Edge Function: Parse Resume with LLM
 * 
 * Extracts text from PDF using PDF.js and uses Gemini or Groq to parse resume data
 * into structured JSON format.
 * 
 * FIXES:
 * - CORS handling with OPTIONS preflight
 * - Large file support (20MB limit)
 * - Proper error responses
 * - PDF.js text extraction
 * - Gemini + Groq fallback
 */

// Import PDF.js from CDN
import {
  getDocument,
} from "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.0.379/+esm";

// Environment variables for LLM APIs
const GEMINI_KEY = Deno.env.get("GEMINI_API_KEY") || Deno.env.get("VITE_GEMINI_API_KEY");
const GROQ_KEY = Deno.env.get("GROQ_API_KEY") || Deno.env.get("VITE_GROQ_API_KEY");

// ------------------------------
// ENTRYPOINT: Serve Function
// ------------------------------
Deno.serve(
  {
    maxRequestBodySize: 20_000_000, // 20MB for PDF uploads
  },
  async (req) => {
    // Handle CORS preflight (OPTIONS)
    if (req.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: cors(),
      });
    }

    try {
      return await handle(req);
    } catch (err) {
      console.error("❌ Edge Function Error:", err);
      return json({ 
        success: false,
        error: err.message || "Unknown error occurred",
        message: "Failed to parse resume. Please try again."
      }, 500);
    }
  }
);

// ------------------------------
// MAIN HANDLER
// ------------------------------
async function handle(req: Request) {
  console.log("📥 Parse resume function invoked");
  
  const contentType = req.headers.get("content-type") ?? "";

  if (!contentType.includes("multipart/form-data")) {
    return json({ 
      success: false,
      error: "Expected multipart/form-data" 
    }, 400);
  }

  // Parse form data
  const form = await req.formData();
  const file = form.get("file") as File;

  if (!file) {
    return json({ 
      success: false,
      error: "No file uploaded. Expected 'file' field in form data." 
    }, 400);
  }

  console.log(`📄 Processing file: ${file.name} (${file.size} bytes)`);

  // Validate file type
  if (file.type !== "application/pdf") {
    return json({
      success: false,
      error: `Invalid file type: ${file.type}. Only PDF files are supported.`
    }, 400);
  }

  // Validate file size (5MB limit for better performance)
  if (file.size > 5 * 1024 * 1024) {
    return json({
      success: false,
      error: "File size exceeds 5MB limit."
    }, 400);
  }

  // Convert PDF to text
  const pdfArray = new Uint8Array(await file.arrayBuffer());
  const text = await extractPdfText(pdfArray);

  if (!text || text.trim().length < 50) {
    return json({
      success: false,
      error: "Could not extract sufficient text from PDF. Ensure it's a text-based PDF, not a scanned image."
    }, 400);
  }

  console.log(`📝 Extracted ${text.length} characters from PDF`);

  // Parse via AI
  const parsed = await parseWithAI(text);

  console.log("✅ Resume parsed successfully");

  return json({ 
    success: true, 
    message: "Resume parsed successfully",
    data: parsed 
  }, 200);
}

// ------------------------------
// PDF PARSING (Using PDF.js)
// ------------------------------
async function extractPdfText(pdfBytes: Uint8Array): Promise<string> {
  try {
    console.log("🔄 Extracting text from PDF...");
    
    const loadingTask = getDocument({ data: pdfBytes });
    const pdf = await loadingTask.promise;
    const maxPages = pdf.numPages;

    console.log(`📄 PDF has ${maxPages} pages`);

    let text = "";

    for (let i = 1; i <= maxPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const strings = content.items.map((item: any) => item.str || "").join(" ");
      text += "\n" + strings;
    }

    console.log(`✅ PDF text extraction complete: ${text.length} chars`);
    return text.trim();
  } catch (error) {
    console.error("❌ PDF extraction failed:", error);
    throw new Error("Failed to extract text from PDF. The file may be corrupted or image-based.");
  }
}

// ------------------------------
// LLM PARSING (Gemini Preferred, Groq Fallback)
// ------------------------------
async function parseWithAI(text: string): Promise<any> {
  const prompt = `You are an AI Resume Parser and Career Advisor. Extract structured data from the following resume text and provide a comprehensive rating.

Return ONLY valid JSON with this exact structure:

{
  "summary": "Professional summary or objective (extract if present, or generate brief one)",
  "personal_info": {
    "name": "Full name",
    "email": "email@example.com",
    "phone": "phone number",
    "location": "city, country if available",
    "linkedin": "LinkedIn URL if available",
    "portfolio": "Portfolio/Website URL if available"
  },
  "education": [
    {
      "degree": "Degree name",
      "institution": "University/College name",
      "year": "Graduation year or date range",
      "gpa": "GPA if mentioned",
      "achievements": ["Achievement 1", "Achievement 2"]
    }
  ],
  "experience": [
    {
      "role": "Job title",
      "company": "Company name",
      "duration": "Date range (e.g., Jan 2020 - Present)",
      "location": "Location if available",
      "responsibilities": ["Responsibility 1", "Responsibility 2"],
      "achievements": ["Achievement 1", "Achievement 2"]
    }
  ],
  "skills": {
    "technical": ["Technical skill 1", "Technical skill 2"],
    "soft": ["Soft skill 1", "Soft skill 2"],
    "languages": ["Programming/Spoken language 1", "Language 2"],
    "tools": ["Tool 1", "Tool 2"]
  },
  "projects": [
    {
      "name": "Project name",
      "description": "Brief description",
      "technologies": ["Tech 1", "Tech 2"],
      "link": "Project URL if available",
      "highlights": ["Key achievement 1", "Key achievement 2"]
    }
  ],
  "certifications": [
    {
      "name": "Certification name",
      "issuer": "Issuing organization",
      "date": "Issue date",
      "expires": "Expiry date if applicable",
      "credential_id": "ID if available"
    }
  ],
  "achievements": [
    {
      "title": "Achievement title",
      "description": "Brief description",
      "date": "Date if available"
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
CRITICAL: You MUST analyze the ACTUAL resume content and provide UNIQUE, PERSONALIZED feedback.

Scoring (0-100 for each):
- overall_score: Based on THIS person's actual resume quality
- formatting: How well THIS resume is structured
- content: Quality of information in THIS resume
- skills: How well THIS person presents their skills
- experience: Quality of THIS person's work history
- impact: How well THIS person demonstrates achievements

Strengths (3-5 items):
- Reference ACTUAL content from the resume
- Example: "Strong backend development skills with 5 years Java experience"
- Example: "Excellent quantified achievements like '40% revenue increase'"
- Example: "Clear career progression from Junior to Senior Developer"
- BE SPECIFIC to what YOU SEE in this resume

Improvements (3-5 items):
- Give SPECIFIC advice for THIS resume
- Example: "Add metrics to your Software Engineer role at Tech Corp (2019-2021)"
- Example: "Expand your Python projects section with outcomes"
- Example: "Include your AWS certification in a dedicated section"
- Reference actual gaps or weaknesses YOU observe

ATS Analysis:
- Analyze THIS resume's actual formatting for ATS compatibility

MAKE EVERY RESUME GET DIFFERENT FEEDBACK!

Important:
- Return ONLY valid JSON, no markdown or extra text
- If a section is not found, return empty array [] or empty object {}
- Extract all information accurately
- Be thorough but precise

Resume Text:
${text}`;

  // Try Gemini first
  if (GEMINI_KEY) {
    try {
      console.log("🤖 Parsing with Gemini...");
      const result = await callGemini(prompt);
      return {
        ...result,
        _meta: {
          parser: "gemini",
          parsed_at: new Date().toISOString()
        }
      };
    } catch (error) {
      console.warn("⚠️  Gemini failed, trying Groq fallback:", error.message);
      // Continue to Groq fallback
    }
  }

  // Fallback to Groq
  if (GROQ_KEY) {
    console.log("🤖 Parsing with Groq...");
    const result = await callGroq(prompt);
    return {
      ...result,
      _meta: {
        parser: "groq",
        parsed_at: new Date().toISOString()
      }
    };
  }

  throw new Error("No AI keys found. Please set GEMINI_API_KEY or GROQ_API_KEY in Supabase secrets.");
}

// ------------------------------
// GEMINI API
// ------------------------------
async function callGemini(prompt: string) {
  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_KEY}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        temperature: 0.4,  // Increased for more varied, specific responses
        topP: 0.95,
        topK: 40,
        maxOutputTokens: 4096,
      },
    }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errorText}`);
  }

  const data = await res.json();
  const textResponse =
    data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";

  console.log("✅ Gemini response received");

  // Clean markdown formatting - handle ALL variations
  let cleanText = textResponse
    .replace(/```json\n*/gi, "")      // Remove ```json
    .replace(/```javascript\n*/gi, "") // Remove ```javascript  
    .replace(/```\n*/g, "")            // Remove all other ```
    .replace(/`/g, "")                 // Remove any remaining backticks
    .trim();

  // Extract JSON object if wrapped in text
  if (!cleanText.startsWith("{") && !cleanText.startsWith("[")) {
    const jsonMatch = cleanText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      cleanText = jsonMatch[0];
    }
  }

  console.log("🧹 Cleaned Gemini text length:", cleanText.length);

  return safeJson(cleanText);
}

// ------------------------------
// GROQ API
// ------------------------------
async function callGroq(prompt: string) {
  const url = "https://api.groq.com/openai/v1/chat/completions";

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${GROQ_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile", // Updated to latest stable model
      messages: [
        {
          role: "system",
          content: "You are an expert AI Resume Parser and Career Advisor. Analyze each resume individually and provide SPECIFIC, UNIQUE feedback based on the actual content. Return only valid JSON."
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.4,  // Increased for more specific, varied feedback
      max_tokens: 4096,
    }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Groq API error (${res.status}): ${errorText}`);
  }

  const data = await res.json();
  const textResponse = data?.choices?.[0]?.message?.content || "{}";

  console.log("✅ Groq response received");

  // Clean any markdown formatting
  let cleanText = textResponse
    .replace(/```json\n*/gi, "")
    .replace(/```javascript\n*/gi, "")
    .replace(/```\n*/g, "")
    .replace(/`/g, "")
    .trim();

  // Extract JSON if wrapped
  if (!cleanText.startsWith("{") && !cleanText.startsWith("[")) {
    const jsonMatch = cleanText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      cleanText = jsonMatch[0];
    }
  }

  console.log("🧹 Cleaned Groq text length:", cleanText.length);
  
  return safeJson(cleanText);
}

// ------------------------------
// UTIL: Safe JSON Parse
// ------------------------------
function safeJson(text: string) {
  try {
    return JSON.parse(text);
  } catch (error) {
    console.error("❌ JSON parse error:", error);
    console.error("🔍 Failed to parse text (first 500 chars):", text.substring(0, 500));
    
    // Return fallback structure
    return { 
      summary: "Error parsing resume. Please try again.",
      personal_info: {
        name: "",
        email: "",
        phone: "",
        location: "",
        linkedin: "",
        portfolio: ""
      },
      education: [],
      experience: [],
      skills: { 
        technical: [], 
        soft: [], 
        languages: [], 
        tools: [] 
      },
      projects: [],
      certifications: [],
      achievements: [],
      _error: "LLM returned invalid JSON format",
      _raw_output: text.substring(0, 1000)
    };
  }
}

// ------------------------------
// UTIL: JSON Response with CORS
// ------------------------------
function json(payload: any, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      ...cors(),
      "Content-Type": "application/json",
    },
  });
}

// ------------------------------
// UTIL: CORS HEADERS
// ------------------------------
function cors() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
}
