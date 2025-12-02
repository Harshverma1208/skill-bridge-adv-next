export interface GeminiResumeResponse {
  personal_info?: {
    name?: string;
    email?: string;
    phone?: string;
  };
  skills?: string[];
  experience?: Array<{
    role: string;
    org: string;
    duration?: string;
    description?: string;
  }>;
  education?: Array<{
    degree: string;
    institution: string;
    year?: string;
  }>;
  projects?: Array<{
    name: string;
    description?: string;
    technologies?: string[];
  }>;
  analysis?: {
    ats_score?: number;
    technical_skills?: string[];
    soft_skills?: string[];
    missing_skills?: string[];
    recommendations?: string[];
    improvement_areas?: string[];
    experience_summary?: string;
  };
}

export async function analyzeResumeWithGemini(resumeText: string, targetRole?: string) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('Gemini API key is not configured');
  }

  const prompt = `
Analyze the following resume. ${targetRole ? `Focus on suitability for ${targetRole}.` : ''}
Return ONLY strict JSON matching this TypeScript interface:
{
  "personal_info": { "name": string, "email": string, "phone": string },
  "skills": string[],
  "experience": [{ "role": string, "org": string, "duration": string, "description": string }],
  "education": [{ "degree": string, "institution": string, "year": string }],
  "projects": [{ "name": string, "description": string, "technologies": string[] }],
  "analysis": {
    "ats_score": number (0-100),
    "technical_skills": string[],
    "soft_skills": string[],
    "missing_skills": string[],
    "recommendations": string[],
    "improvement_areas": string[],
    "experience_summary": string
  }
}

Resume:
${resumeText}
`;

  const response = await fetch(
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=' + apiKey,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          topP: 0.9,
          topK: 40,
          maxOutputTokens: 2048,
        },
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.status}`);
  }

  const data = await response.json();
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const cleanText = rawText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  const parsed: GeminiResumeResponse = JSON.parse(cleanText);

  return parsed;
}

