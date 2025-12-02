/**
 * Job Trends Service - Real-time JSearch API Integration
 * Fetches live job data for trend analysis
 */

interface JSearchJobData {
  job_id: string;
  job_title: string;
  employer_name: string;
  employer_logo?: string;
  job_city?: string;
  job_state?: string;
  job_country?: string;
  job_employment_type?: string;
  job_min_salary?: number;
  job_max_salary?: number;
  job_salary_currency?: string;
  job_required_skills?: string[];
  job_apply_link: string;
  job_posted_at_datetime_utc?: string;
}

interface JSearchResponse {
  success: boolean;
  data?: JSearchJobData[];
  total_jobs?: number;
  error?: string;
}

export interface JobTrendsQuery {
  query: string;
  location?: string;
  num_pages?: number;
  date_posted?: 'all' | 'today' | '3days' | 'week' | 'month';
}

export interface JobTrendsData {
  rawData: JSearchJobData[];
  totalJobs: number;
  companies: Map<string, number>;
  skills: Map<string, number>;
  salaries: number[];
  locations: Map<string, number>;
  employmentTypes: Map<string, number>;
  timestamp: string;
}

/**
 * Fetch job trends data from JSearch API
 */
export async function fetchJobTrends(params: JobTrendsQuery): Promise<JobTrendsData> {
  const apiKey = import.meta.env.VITE_RAPIDAPI_KEY || import.meta.env.RAPIDAPI_KEY;
  
  if (!apiKey) {
    throw new Error('RapidAPI key is not configured');
  }

  const baseUrl = 'https://jsearch.p.rapidapi.com/search';
  
  // Build query parameters
  const queryParams = new URLSearchParams({
    query: params.query,
    page: '1',
    num_pages: (params.num_pages || 3).toString(),
    date_posted: params.date_posted || 'month',
  });

  if (params.location) {
    queryParams.set('query', `${params.query} in ${params.location}`);
  }

  try {
    const response = await fetch(`${baseUrl}?${queryParams.toString()}`, {
      method: 'GET',
      headers: {
        'X-RapidAPI-Key': apiKey,
        'X-RapidAPI-Host': 'jsearch.p.rapidapi.com',
      },
    });

    if (!response.ok) {
      throw new Error(`JSearch API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();

    if (!data.data || !Array.isArray(data.data)) {
      throw new Error('Invalid response from JSearch API');
    }

    // Process and normalize the data
    return normalizeJobData(data.data);
  } catch (error) {
    console.error('Error fetching job trends:', error);
    throw error;
  }
}

/**
 * Fetch multiple queries for comprehensive trend analysis
 */
export async function fetchComprehensiveJobTrends(
  queries: string[],
  location: string = 'India'
): Promise<JobTrendsData> {
  try {
    // Fetch data for all queries in parallel
    const promises = queries.map((query) =>
      fetchJobTrends({
        query,
        location,
        num_pages: 2,
        date_posted: 'month',
      })
    );

    const results = await Promise.allSettled(promises);

    // Combine all successful results
    let allJobs: JSearchJobData[] = [];
    const companies = new Map<string, number>();
    const skills = new Map<string, number>();
    const salaries: number[] = [];
    const locations = new Map<string, number>();
    const employmentTypes = new Map<string, number>();

    results.forEach((result) => {
      if (result.status === 'fulfilled') {
        const data = result.value;
        allJobs = [...allJobs, ...data.rawData];

        // Merge companies
        data.companies.forEach((count, company) => {
          companies.set(company, (companies.get(company) || 0) + count);
        });

        // Merge skills
        data.skills.forEach((count, skill) => {
          skills.set(skill, (skills.get(skill) || 0) + count);
        });

        // Merge salaries
        salaries.push(...data.salaries);

        // Merge locations
        data.locations.forEach((count, location) => {
          locations.set(location, (locations.get(location) || 0) + count);
        });

        // Merge employment types
        data.employmentTypes.forEach((count, type) => {
          employmentTypes.set(type, (employmentTypes.get(type) || 0) + count);
        });
      }
    });

    return {
      rawData: allJobs,
      totalJobs: allJobs.length,
      companies,
      skills,
      salaries,
      locations,
      employmentTypes,
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Error fetching comprehensive job trends:', error);
    throw error;
  }
}

/**
 * Normalize and extract insights from raw job data
 */
function normalizeJobData(jobs: JSearchJobData[]): JobTrendsData {
  const companies = new Map<string, number>();
  const skills = new Map<string, number>();
  const salaries: number[] = [];
  const locations = new Map<string, number>();
  const employmentTypes = new Map<string, number>();

  jobs.forEach((job) => {
    // Count companies
    if (job.employer_name) {
      companies.set(job.employer_name, (companies.get(job.employer_name) || 0) + 1);
    }

    // Extract skills (if available)
    if (job.job_required_skills && Array.isArray(job.job_required_skills)) {
      job.job_required_skills.forEach((skill: string) => {
        const normalizedSkill = skill.trim();
        if (normalizedSkill) {
          skills.set(normalizedSkill, (skills.get(normalizedSkill) || 0) + 1);
        }
      });
    }

    // Extract skills from job title (common tech keywords)
    const titleSkills = extractSkillsFromTitle(job.job_title);
    titleSkills.forEach((skill) => {
      skills.set(skill, (skills.get(skill) || 0) + 1);
    });

    // Collect salaries
    if (job.job_min_salary && job.job_max_salary) {
      const avgSalary = (job.job_min_salary + job.job_max_salary) / 2;
      salaries.push(avgSalary);
    }

    // Count locations
    const location = job.job_city || job.job_state || job.job_country || 'Unknown';
    locations.set(location, (locations.get(location) || 0) + 1);

    // Count employment types
    const empType = job.job_employment_type || 'FULLTIME';
    employmentTypes.set(empType, (employmentTypes.get(empType) || 0) + 1);
  });

  return {
    rawData: jobs,
    totalJobs: jobs.length,
    companies,
    skills,
    salaries,
    locations,
    employmentTypes,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Extract common tech skills from job title
 */
function extractSkillsFromTitle(title: string): string[] {
  const titleLower = title.toLowerCase();
  const skills: string[] = [];

  const skillKeywords = [
    'react', 'angular', 'vue', 'node', 'python', 'java', 'javascript', 'typescript',
    'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'devops', 'ml', 'ai',
    'data science', 'machine learning', 'cloud', 'backend', 'frontend', 'fullstack',
    'sql', 'nosql', 'mongodb', 'postgresql', 'redis', 'kafka', 'spark',
    'tensorflow', 'pytorch', 'nlp', 'computer vision', 'blockchain'
  ];

  skillKeywords.forEach((keyword) => {
    if (titleLower.includes(keyword)) {
      // Capitalize first letter
      skills.push(keyword.charAt(0).toUpperCase() + keyword.slice(1));
    }
  });

  return skills;
}

/**
 * Calculate salary statistics
 */
export function calculateSalaryStats(salaries: number[]) {
  if (salaries.length === 0) {
    return { median: 0, mean: 0, percentile10: 0, percentile90: 0 };
  }

  const sorted = [...salaries].sort((a, b) => a - b);
  const mean = salaries.reduce((sum, val) => sum + val, 0) / salaries.length;
  const median = sorted[Math.floor(sorted.length / 2)];
  const percentile10 = sorted[Math.floor(sorted.length * 0.1)];
  const percentile90 = sorted[Math.floor(sorted.length * 0.9)];

  return { median, mean, percentile10, percentile90 };
}

/**
 * Get top N items from a Map
 */
export function getTopN<K>(map: Map<K, number>, n: number): Array<[K, number]> {
  return Array.from(map.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, n);
}



