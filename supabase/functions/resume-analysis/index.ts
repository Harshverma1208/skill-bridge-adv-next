import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const geminiApiKey = "your_gemini_api_key_here";
const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ResumeAnalysisRequest {
  resumeText: string;
  targetRole?: string;
  userId: string;
}

async function callGeminiForResumeAnalysis(resumeText: string, targetRole?: string): Promise<any> {
  const prompt = `
Analyze this resume text and provide a comprehensive analysis. ${targetRole ? `Focus on fit for ${targetRole} role.` : ''}

Resume Text:
${resumeText}

Return ONLY valid JSON with this exact structure:
{
  "ats_score": 85,
  "technical_skills": ["JavaScript", "React", "Node.js"],
  "soft_skills": ["Communication", "Leadership", "Problem Solving"],
  "extracted_skills": ["JavaScript", "React", "Node.js", "Communication"],
  "missing_skills": ["Docker", "AWS", "TypeScript"],
  "improvement_areas": ["Add quantified achievements", "Include more technical keywords", "Improve formatting"],
  "recommendations": ["Learn cloud technologies", "Get AWS certification", "Add portfolio projects"],
  "experience_summary": "3+ years in web development with strong frontend skills"
}

Scoring criteria:
- ATS Score: 0-100 based on keyword density, formatting, and relevance
- Focus on skills that match current job market demands
- Identify gaps compared to industry standards
`;

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${geminiApiKey}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [{
        parts: [{
          text: prompt
        }]
      }],
      generationConfig: {
        temperature: 0.3,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 2048,
      }
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.status}`);
  }

  const data = await response.json();
  const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  
  // Clean and parse JSON
  const cleanResponse = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  return JSON.parse(cleanResponse);
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    if (!geminiApiKey) {
      throw new Error('Gemini API key not configured');
    }

    const { resumeText, targetRole, userId }: ResumeAnalysisRequest = await req.json();
    
    if (!resumeText || !userId) {
      throw new Error('Resume text and user ID are required');
    }

    console.log(`Analyzing resume for user: ${userId}`);
    
    // Get AI analysis
    const analysis = await callGeminiForResumeAnalysis(resumeText, targetRole);
    
    // Store in database
    const { data, error } = await supabase
      .from('user_resume_analysis')
      .upsert({
        user_id: userId,
        ats_score: analysis.ats_score,
        technical_skills: analysis.technical_skills,
        soft_skills: analysis.soft_skills,
        extracted_skills: analysis.extracted_skills,
        missing_skills: analysis.missing_skills,
        improvement_areas: analysis.improvement_areas,
        recommendations: analysis.recommendations,
        experience_summary: analysis.experience_summary,
        analysis_date: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      console.error('Database error:', error);
      throw new Error('Failed to save analysis');
    }

    console.log('Resume analysis completed successfully');
    
    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in resume-analysis function:', error);
    
    return new Response(JSON.stringify({ 
      error: error.message || 'Failed to analyze resume' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});