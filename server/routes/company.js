import express from 'express';
import axios from 'axios';

const router = express.Router();

/**
 * GET /api/company/search
 * 
 * Search for companies using JSearch API
 * 
 * Query Parameters:
 * - query: Company name (e.g., "Google", "Microsoft")
 * - page: Page number (default: 1)
 * - num_pages: Number of pages to fetch (default: 1)
 * 
 * Example: /api/company/search?query=Google&page=1
 */
router.get('/search', async (req, res) => {
  try {
    const {
      query,
      page = '1',
      num_pages = '1'
    } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        error: 'Company query parameter is required'
      });
    }

    console.log(`[COMPANY SEARCH] Query: "${query}", Page: ${page}`);

    // Make request to JSearch API for company search
    const response = await axios.get(`${process.env.RAPIDAPI_BASE}/search`, {
      params: {
        query: `${query} jobs`,
        page,
        num_pages
      },
      headers: {
        'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
        'X-RapidAPI-Host': process.env.RAPIDAPI_HOST
      }
    });

    console.log(`[COMPANY SEARCH] Found ${response.data.data?.length || 0} results`);

    res.json({
      success: true,
      count: response.data.data?.length || 0,
      data: response.data.data || [],
      parameters: response.data.parameters || {}
    });

  } catch (error) {
    console.error('[COMPANY SEARCH ERROR]', error.response?.data || error.message);
    
    res.status(error.response?.status || 500).json({
      success: false,
      error: error.response?.data?.message || error.message || 'Failed to fetch company data',
      details: error.response?.data || null
    });
  }
});

/**
 * GET /api/company/details
 * 
 * Get detailed information about a company including job counts and salaries
 * 
 * Query Parameters:
 * - company: Company name (required)
 * - country: Country code (e.g., "US", "UK", "CA")
 * 
 * Example: /api/company/details?company=Google&country=US
 */
router.get('/details', async (req, res) => {
  try {
    const { company, country = 'US' } = req.query;

    if (!company) {
      return res.status(400).json({
        success: false,
        error: 'Company parameter is required'
      });
    }

    console.log(`[COMPANY DETAILS] Fetching details for: "${company}"`);

    // Make request to JSearch API to get company jobs
    const response = await axios.get(`${process.env.RAPIDAPI_BASE}/search`, {
      params: {
        query: `${company}`,
        country: country,
        num_pages: '3' // Fetch multiple pages for better data
      },
      headers: {
        'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
        'X-RapidAPI-Host': process.env.RAPIDAPI_HOST
      }
    });

    const jobs = response.data.data || [];
    
    // Aggregate company data from jobs
    const companyData = aggregateCompanyData(jobs, company);

    console.log(`[COMPANY DETAILS] Analyzed ${jobs.length} jobs for ${company}`);

    res.json({
      success: true,
      data: companyData
    });

  } catch (error) {
    console.error('[COMPANY DETAILS ERROR]', error.response?.data || error.message);
    
    res.status(error.response?.status || 500).json({
      success: false,
      error: error.response?.data?.message || error.message || 'Failed to fetch company details',
      details: error.response?.data || null
    });
  }
});

/**
 * GET /api/company/salaries
 * 
 * Get estimated salary information for a company
 * 
 * Query Parameters:
 * - company: Company name (required)
 * - job_title: Job title filter (optional)
 * - country: Country code (default: "US")
 * 
 * Example: /api/company/salaries?company=Google&job_title=Software Engineer
 */
router.get('/salaries', async (req, res) => {
  try {
    const { company, job_title, country = 'US' } = req.query;

    if (!company) {
      return res.status(400).json({
        success: false,
        error: 'Company parameter is required'
      });
    }

    const searchQuery = job_title ? `${job_title} at ${company}` : company;
    
    console.log(`[COMPANY SALARIES] Query: "${searchQuery}"`);

    // Make request to JSearch API for estimated salaries
    const response = await axios.get(`${process.env.RAPIDAPI_BASE}/estimated-salary`, {
      params: {
        job_title: job_title || 'Software Engineer',
        location: country,
        radius: 100
      },
      headers: {
        'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
        'X-RapidAPI-Host': process.env.RAPIDAPI_HOST
      }
    });

    console.log(`[COMPANY SALARIES] Successfully fetched salary data`);

    res.json({
      success: true,
      data: response.data.data || []
    });

  } catch (error) {
    console.error('[COMPANY SALARIES ERROR]', error.response?.data || error.message);
    
    res.status(error.response?.status || 500).json({
      success: false,
      error: error.response?.data?.message || error.message || 'Failed to fetch salary data',
      details: error.response?.data || null
    });
  }
});

/**
 * Helper function to aggregate company data from job listings
 */
function aggregateCompanyData(jobs, companyName) {
  const companyJobs = jobs.filter(job => 
    job.employer_name?.toLowerCase().includes(companyName.toLowerCase())
  );

  // Extract salary information
  const salaries = companyJobs
    .filter(job => job.job_min_salary && job.job_max_salary)
    .map(job => ({
      min: job.job_min_salary,
      max: job.job_max_salary,
      avg: (job.job_min_salary + job.job_max_salary) / 2,
      currency: job.job_salary_currency
    }));

  // Calculate average salary
  const avgSalary = salaries.length > 0
    ? salaries.reduce((sum, s) => sum + s.avg, 0) / salaries.length
    : null;

  // Extract unique locations
  const locations = [...new Set(companyJobs.map(job => job.job_city).filter(Boolean))];

  // Extract employment types
  const employmentTypes = [...new Set(companyJobs.map(job => job.job_employment_type).filter(Boolean))];

  // Extract job titles
  const jobTitles = companyJobs.slice(0, 10).map(job => job.job_title);

  return {
    company_name: companyName,
    total_jobs: companyJobs.length,
    average_salary: avgSalary ? Math.round(avgSalary) : null,
    salary_range: salaries.length > 0 ? {
      min: Math.min(...salaries.map(s => s.min)),
      max: Math.max(...salaries.map(s => s.max)),
      currency: salaries[0]?.currency || 'USD'
    } : null,
    locations: locations.slice(0, 10),
    employment_types: employmentTypes,
    sample_job_titles: jobTitles,
    sample_jobs: companyJobs.slice(0, 5).map(job => ({
      job_id: job.job_id,
      job_title: job.job_title,
      job_city: job.job_city,
      job_state: job.job_state,
      job_country: job.job_country,
      job_posted_at: job.job_posted_at_datetime_utc,
      job_employment_type: job.job_employment_type,
      job_apply_link: job.job_apply_link
    }))
  };
}

export default router;


