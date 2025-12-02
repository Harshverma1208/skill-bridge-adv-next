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

interface JobPosting {
  title: string;
  company: string;
  description: string;
  skills?: string[];
}

interface JobTrendsAIResult {
  skills: Array<{ name: string; demand_score: number }>;
  roles: Array<{ title: string; trend_reason: string }>;
  outlook: string;
}

interface JobTrendsRequest {
  domain?: string;
  location?: string;
  refreshCache?: boolean;
  postings?: JobPosting[];
}

// Fetch from a few public job APIs (best-effort)
async function fetchExternalJobs(domain: string): Promise<JobPosting[]> {
  const sources: Array<Promise<JobPosting[]>> = [];

  // Remotive API
  sources.push((async () => {
    try {
      const res = await fetch(`https://remotive.com/api/remote-jobs?search=${encodeURIComponent(domain)}`);
      if (!res.ok) return [] as JobPosting[];
      const json = await res.json();
      const jobs = (json?.jobs || []).slice(0, 20).map((j: any) => ({
        title: j.title || '',
        company: j.company_name || '',
        description: `${j.job_description || ''}`.slice(0, 1000),
        skills: (j.tags || []).slice(0, 10)
      }));
      return jobs;
    } catch {
      return [] as JobPosting[];
    }
  })());

  // Arbeitnow API
  sources.push((async () => {
    try {
      const res = await fetch(`https://api.arbeitnow.com/jobs-api`);
      if (!res.ok) return [] as JobPosting[];
      const json = await res.json();
      const jobs = (json?.data || [])
        .filter((j: any) => (j.title || '').toLowerCase().includes(domain.toLowerCase()))
        .slice(0, 20)
        .map((j: any) => ({
          title: j.title || '',
          company: j.company || '',
          description: `${j.description || ''}`.replace(/<[^>]*>/g, '').slice(0, 1000),
          skills: (j.tags || []).slice(0, 10)
        }));
      return jobs;
    } catch {
      return [] as JobPosting[];
    }
  })());

  const results = await Promise.allSettled(sources);
  const postings: JobPosting[] = [];
  for (const r of results) {
    if (r.status === 'fulfilled') postings.push(...r.value);
  }
  return postings.slice(0, 50);
}

async function generateTrendsFromPostings(jobPostings: JobPosting[]): Promise<JobTrendsAIResult> {
  const prompt = `
You are an AI labor market analyst. 
Input: A list of recent job postings (title, company, description, skills) from multiple sources.

Task: 
1. Identify top emerging skills (ranked with demand %).
2. Highlight trending roles (with 1-line why).
3. Provide short-term (3-6 month) outlook in plain language.
4. Output only JSON.

Schema:
{
  "skills": [{ "name": string, "demand_score": number }],
  "roles": [{ "title": string, "trend_reason": string }],
  "outlook": string
}

Analyze the following job postings:
${JSON.stringify(jobPostings).slice(0, 6000)}
`;

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${geminiApiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.4, topK: 40, topP: 0.95, maxOutputTokens: 2048 }
    })
  });

  if (!response.ok) throw new Error(`Gemini API error: ${response.status}`);
  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  return JSON.parse(clean) as JobTrendsAIResult;
}

// 4-hour cache in a dedicated table: job_trends_ai_cache(domain, location, result, last_updated)
async function getCachedAI(domain: string, location?: string): Promise<JobTrendsAIResult | null> {
  try {
    let query = supabase
      .from('job_trends_ai_cache')
      .select('result, last_updated')
      .eq('domain', domain)
      .order('last_updated', { ascending: false })
      .limit(1);

    if (location) query = query.eq('location', location);

    const fourHoursAgo = new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString();
    query = query.gte('last_updated', fourHoursAgo);

    const { data, error } = await query.maybeSingle();
    if (error) return null;
    if (!data) return null;
    return (data.result as JobTrendsAIResult) || null;
  } catch {
    return null;
  }
}

async function setCachedAI(result: JobTrendsAIResult, domain: string, location?: string): Promise<void> {
  try {
    await supabase.from('job_trends_ai_cache').upsert({
      domain,
      location: location || null,
      result,
      last_updated: new Date().toISOString()
    });
  } catch {
    // ignore cache errors
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const contentType = req.headers.get('content-type') || '';
    const body = contentType.includes('application/json') ? await req.json().catch(() => ({})) : {};
    const { domain = 'technology', location, refreshCache = false, postings }: JobTrendsRequest = body;

    // Try cache first
    if (!refreshCache) {
      const cached = await getCachedAI(domain, location);
      if (cached) {
        return new Response(JSON.stringify(cached), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
    }

    // Build postings list
    let jobPostings: JobPosting[] = Array.isArray(postings) && postings.length > 0 ? postings : await fetchExternalJobs(domain);
    if (jobPostings.length === 0) {
      // Fallback minimal posting to avoid empty prompt
      jobPostings = [{ title: `${domain} Engineer`, company: 'Sample Co', description: `${domain} role working with modern stacks`, skills: [domain] }];
    }

    const aiResult = await generateTrendsFromPostings(jobPostings);
    await setCachedAI(aiResult, domain, location);

    return new Response(JSON.stringify(aiResult), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (error) {
    console.error('Error in job-trends function:', error);
    const fallback: JobTrendsAIResult = {
      skills: [
        { name: 'JavaScript', demand_score: 80 },
        { name: 'React', demand_score: 78 },
        { name: 'TypeScript', demand_score: 72 }
      ],
      roles: [
        { title: 'Frontend Developer', trend_reason: 'Strong demand for modern web apps' }
      ],
      outlook: 'Stable demand expected over next quarter.'
    };
    return new Response(JSON.stringify(fallback), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});