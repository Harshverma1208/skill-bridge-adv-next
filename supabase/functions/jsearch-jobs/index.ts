import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const rapidApiKey = Deno.env.get('RAPIDAPI_KEY')!;
const rapidApiHost = Deno.env.get('RAPIDAPI_HOST') || 'jsearch.p.rapidapi.com';
const rapidApiBase = Deno.env.get('RAPIDAPI_BASE') || 'https://jsearch.p.rapidapi.com';

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface JobSearchRequest {
  query: string;
  page?: number;
  num_pages?: number;
  country?: string;
  date_posted?: string;
  remote_jobs_only?: boolean;
  employment_types?: string;
  job_requirements?: string;
  radius?: number;
  refreshCache?: boolean;
}

interface JobDetailsRequest {
  job_id: string;
  extended_publisher_details?: boolean;
}

interface JobSearchResponse {
  status: string;
  request_id: string;
  parameters: any;
  data: JobPosting[];
  meta?: {
    total_results: number;
    page: number;
    num_pages: number;
  };
}

interface JobPosting {
  job_id: string;
  employer_name: string;
  employer_logo?: string;
  employer_website?: string;
  job_employment_type: string;
  job_title: string;
  job_apply_link: string;
  job_apply_is_direct: boolean;
  job_description: string;
  job_is_remote: boolean;
  job_posted_at_timestamp: number;
  job_posted_at_datetime_utc: string;
  job_city?: string;
  job_state?: string;
  job_country: string;
  job_latitude?: number;
  job_longitude?: number;
  job_benefits?: string[];
  job_google_link?: string;
  job_offer_expiration_datetime_utc?: string;
  job_offer_expiration_timestamp?: number;
  job_required_experience?: {
    no_experience_required: boolean;
    required_experience_in_months: number;
    experience_mentioned: boolean;
    experience_preferred: boolean;
  };
  job_required_skills?: string[];
  job_required_education?: {
    postgraduate_degree: boolean;
    professional_degree: boolean;
    high_school: boolean;
    associates_degree: boolean;
    bachelors_degree: boolean;
    degree_mentioned: boolean;
    degree_preferred: boolean;
    professional_degree_mentioned: boolean;
  };
  job_experience_in_place_of_education?: boolean;
  job_min_salary?: number;
  job_max_salary?: number;
  job_salary_currency?: string;
  job_salary_period?: string;
  job_highlights?: {
    Qualifications?: string[];
    Responsibilities?: string[];
    Benefits?: string[];
  };
  job_job_title?: string;
  job_posting_language?: string;
  job_onet_soc?: string;
  job_onet_job_zone?: string;
  job_occupational_categories?: string[];
  job_naics_code?: string;
  job_naics_name?: string;
}

// Cache helper functions
async function getCachedJobSearch(cacheKey: string): Promise<JobSearchResponse | null> {
  try {
    const { data, error } = await supabase
      .from('jsearch_cache')
      .select('response, last_updated')
      .eq('cache_key', cacheKey)
      .order('last_updated', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error || !data) return null;

    // Cache validity: 1 hour for job searches
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    if (data.last_updated < oneHourAgo) return null;

    return data.response as JobSearchResponse;
  } catch {
    return null;
  }
}

async function setCachedJobSearch(cacheKey: string, response: JobSearchResponse): Promise<void> {
  try {
    await supabase.from('jsearch_cache').upsert({
      cache_key: cacheKey,
      response,
      last_updated: new Date().toISOString()
    });
  } catch (error) {
    console.error('Cache set error:', error);
  }
}

// Rate limiting helper
async function checkRateLimit(endpoint: string): Promise<boolean> {
  try {
    const { data } = await supabase
      .from('api_rate_limits')
      .select('request_count, last_reset')
      .eq('endpoint', endpoint)
      .maybeSingle();

    const now = new Date();
    const hourAgo = new Date(now.getTime() - 60 * 60 * 1000);

    if (!data || new Date(data.last_reset) < hourAgo) {
      // Reset counter
      await supabase.from('api_rate_limits').upsert({
        endpoint,
        request_count: 1,
        last_reset: now.toISOString()
      });
      return true;
    }

    // Check if under limit (adjust per your RapidAPI tier)
    const MAX_REQUESTS_PER_HOUR = 100;
    if (data.request_count >= MAX_REQUESTS_PER_HOUR) {
      return false;
    }

    // Increment counter
    await supabase.from('api_rate_limits').update({
      request_count: data.request_count + 1
    }).eq('endpoint', endpoint);

    return true;
  } catch (error) {
    console.error('Rate limit check error:', error);
    return true; // Fail open
  }
}

// Search for jobs
async function searchJobs(params: JobSearchRequest): Promise<JobSearchResponse> {
  const {
    query,
    page = 1,
    num_pages = 1,
    country = 'us',
    date_posted = 'all',
    remote_jobs_only = false,
    employment_types,
    job_requirements,
    radius,
    refreshCache = false
  } = params;

  // Check cache first
  const cacheKey = `search:${JSON.stringify(params)}`;
  if (!refreshCache) {
    const cached = await getCachedJobSearch(cacheKey);
    if (cached) return cached;
  }

  // Check rate limit
  const canProceed = await checkRateLimit('jsearch-search');
  if (!canProceed) {
    throw new Error('Rate limit exceeded. Please try again later.');
  }

  // Build query parameters
  const queryParams = new URLSearchParams({
    query,
    page: page.toString(),
    num_pages: num_pages.toString(),
    date_posted
  });

  if (country) queryParams.append('country', country);
  if (remote_jobs_only) queryParams.append('remote_jobs_only', 'true');
  if (employment_types) queryParams.append('employment_types', employment_types);
  if (job_requirements) queryParams.append('job_requirements', job_requirements);
  if (radius) queryParams.append('radius', radius.toString());

  const url = `${rapidApiBase}/search?${queryParams.toString()}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'x-rapidapi-host': rapidApiHost,
      'x-rapidapi-key': rapidApiKey
    }
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`RapidAPI error: ${response.status} - ${errorText}`);
  }

  const data: JobSearchResponse = await response.json();

  // Cache the response
  await setCachedJobSearch(cacheKey, data);

  return data;
}

// Get job details
async function getJobDetails(params: JobDetailsRequest): Promise<any> {
  const { job_id, extended_publisher_details = false } = params;

  // Check cache first
  const cacheKey = `details:${job_id}:${extended_publisher_details}`;
  const cached = await getCachedJobSearch(cacheKey);
  if (cached) return cached;

  // Check rate limit
  const canProceed = await checkRateLimit('jsearch-details');
  if (!canProceed) {
    throw new Error('Rate limit exceeded. Please try again later.');
  }

  const queryParams = new URLSearchParams({
    job_id,
    extended_publisher_details: extended_publisher_details.toString()
  });

  const url = `${rapidApiBase}/job-details?${queryParams.toString()}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'x-rapidapi-host': rapidApiHost,
      'x-rapidapi-key': rapidApiKey
    }
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`RapidAPI error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();

  // Cache the response
  await setCachedJobSearch(cacheKey, data);

  return data;
}

// Estimated salary for a job search
async function getEstimatedSalaries(params: {
  job_title: string;
  location: string;
  radius?: number;
}): Promise<any> {
  // Check rate limit
  const canProceed = await checkRateLimit('jsearch-salary');
  if (!canProceed) {
    throw new Error('Rate limit exceeded. Please try again later.');
  }

  const queryParams = new URLSearchParams({
    job_title: params.job_title,
    location: params.location
  });

  if (params.radius) queryParams.append('radius', params.radius.toString());

  const url = `${rapidApiBase}/estimated-salary?${queryParams.toString()}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'x-rapidapi-host': rapidApiHost,
      'x-rapidapi-key': rapidApiKey
    }
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`RapidAPI error: ${response.status} - ${errorText}`);
  }

  return await response.json();
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const contentType = req.headers.get('content-type') || '';
    const body = contentType.includes('application/json') ? await req.json().catch(() => ({})) : {};
    const { action, ...params } = body;

    let result;

    switch (action) {
      case 'search':
        result = await searchJobs(params as JobSearchRequest);
        break;

      case 'details':
        result = await getJobDetails(params as JobDetailsRequest);
        break;

      case 'salary':
        result = await getEstimatedSalaries(params);
        break;

      default:
        throw new Error(`Unknown action: ${action}. Use 'search', 'details', or 'salary'.`);
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200
    });

  } catch (error: any) {
    console.error('JSearch API error:', error);
    
    const errorResponse = {
      success: false,
      error: error.message || 'An error occurred',
      timestamp: new Date().toISOString()
    };

    const status = error.message.includes('Rate limit') ? 429 : 500;

    return new Response(JSON.stringify(errorResponse), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status
    });
  }
});


