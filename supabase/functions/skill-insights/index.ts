import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const geminiApiKey = "your_gemini_api_key_here";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface SkillInsightsRequest {
  type: 'news' | 'trends' | 'skills' | 'recommendations' | 'all';
  userProfile?: {
    skills?: string[];
    interests?: string[];
    experienceLevel?: string;
    targetRole?: string;
  };
}

interface SkillInsightsResponse {
  news?: Array<{ title: string; summary: string; link: string }>;
  trends?: Array<{ field: string; growth: string; demand: string }>;
  skills?: Array<{ name: string; status: string }>;
  recommendations?: Array<{ type: string; title: string; link: string }>;
}

async function callGeminiAPI(prompt: string): Promise<any> {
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
        temperature: 0.7,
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
  return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

function createPrompt(type: string, userProfile?: any): string {
  const baseContext = `You are a skill enhancement AI assistant. Always respond with valid JSON only, no extra text.`;
  
  switch (type) {
    case 'news':
      return `${baseContext}
Fetch and summarize the latest 5 industry news articles related to jobs, AI, web development, blockchain, data science, cloud computing, and other trending technologies.
Return JSON format:
{
  "news": [
    { "title": "Article Title", "summary": "Brief actionable summary", "link": "https://example.com" }
  ]
}`;

    case 'trends':
      return `${baseContext}
Analyze current job market trends across technology fields. Focus on demand, growth, and emerging technologies.
Return JSON format:
{
  "trends": [
    { "field": "AI/Machine Learning", "growth": "25% YoY", "demand": "Very High" },
    { "field": "Cloud Computing", "growth": "20% YoY", "demand": "High" }
  ]
}`;

    case 'skills':
      const userSkills = userProfile?.skills?.join(', ') || 'general tech skills';
      return `${baseContext}
Analyze these skills: ${userSkills}
For each skill, determine if it's in-demand, emerging, or becoming outdated in the current job market.
Return JSON format:
{
  "skills": [
    { "name": "React", "status": "in-demand" },
    { "name": "Python", "status": "in-demand" }
  ]
}`;

    case 'recommendations':
      const profile = userProfile ? `User profile: Skills: ${userProfile.skills?.join(', ')}, Experience: ${userProfile.experienceLevel}, Target Role: ${userProfile.targetRole}` : 'General tech professional';
      return `${baseContext}
Based on this profile: ${profile}
Recommend 5 relevant courses, projects, or articles for career growth.
Return JSON format:
{
  "recommendations": [
    { "type": "course", "title": "Advanced React Patterns", "link": "https://example.com" },
    { "type": "project", "title": "Build a Full-Stack App", "link": "https://github.com/example" }
  ]
}`;

    case 'all':
      return `${baseContext}
Provide comprehensive skill insights including:
1. Latest 3 tech industry news
2. Top 3 job market trends
3. Analysis of popular skills status
4. Top 3 recommendations for career growth

Return JSON format:
{
  "news": [{ "title": "", "summary": "", "link": "" }],
  "trends": [{ "field": "", "growth": "", "demand": "" }],
  "skills": [{ "name": "", "status": "in-demand/emerging/outdated" }],
  "recommendations": [{ "type": "course/project/article", "title": "", "link": "" }]
}`;

    default:
      throw new Error('Invalid request type');
  }
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    if (!geminiApiKey) {
      throw new Error('Gemini API key not configured');
    }

    const { type, userProfile }: SkillInsightsRequest = await req.json();
    
    console.log(`Processing skill insights request: ${type}`);
    
    const prompt = createPrompt(type, userProfile);
    const geminiResponse = await callGeminiAPI(prompt);
    
    // Try to parse JSON response from Gemini
    let parsedResponse: SkillInsightsResponse;
    try {
      // Clean up the response - remove markdown code blocks if present
      const cleanResponse = geminiResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      parsedResponse = JSON.parse(cleanResponse);
    } catch (parseError) {
      console.error('Failed to parse Gemini response:', geminiResponse);
      throw new Error('Failed to parse AI response');
    }

    console.log('Successfully processed skill insights');
    
    return new Response(JSON.stringify(parsedResponse), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in skill-insights function:', error);
    
    // Return fallback response
    const fallbackResponse: SkillInsightsResponse = {
      news: [{ title: "Service Unavailable", summary: "Unable to fetch latest news at the moment", link: "#" }],
      trends: [{ field: "Technology", growth: "N/A", demand: "Data unavailable" }],
      skills: [{ name: "General Skills", status: "in-demand" }],
      recommendations: [{ type: "article", title: "Keep Learning", link: "#" }]
    };

    return new Response(JSON.stringify(fallbackResponse), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});