import express from 'express';
import axios from 'axios';

const router = express.Router();

/**
 * GET /api/jobs
 * 
 * Search for jobs using JSearch API
 * 
 * Query Parameters:
 * - query: Search query (e.g., "Software Engineer", "Data Analyst")
 * - location: Location filter (e.g., "New York", "Remote")
 * - country: Country code (e.g., "US", "UK", "CA")
 * - page: Page number (default: 1)
 * - num_pages: Number of pages to fetch (default: 1)
 * - date_posted: Filter by date (e.g., "today", "3days", "week", "month")
 * - remote_jobs_only: Boolean to filter remote jobs only (default: false)
 * - employment_types: Employment type (e.g., "FULLTIME", "PARTTIME", "CONTRACTOR")
 * 
 * Example: /api/jobs?query=Python Developer&location=Remote&country=US
 */
router.get('/', async (req, res) => {
  try {
    // Extract query parameters
    const {
      query = 'Software Developer',
      location,
      country = 'US',
      page = '1',
      num_pages = '1',
      date_posted,
      remote_jobs_only = 'false',
      employment_types
    } = req.query;

    console.log(`[JOB SEARCH] Query: "${query}", Location: "${location || 'Any'}", Country: "${country}"`);

    // Prepare request parameters for JSearch API
    const params = {
      query,
      page,
      num_pages
    };

    // Add optional parameters if provided
    if (location) params.location = location;
    if (country) params.country = country;
    if (date_posted) params.date_posted = date_posted;
    if (remote_jobs_only === 'true') params.remote_jobs_only = true;
    if (employment_types) params.employment_types = employment_types;

    // Make request to JSearch API
    const response = await axios.get(`${process.env.RAPIDAPI_BASE}/search`, {
      params,
      headers: {
        'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
        'X-RapidAPI-Host': process.env.RAPIDAPI_HOST
      }
    });

    console.log(`[JOB SEARCH] Found ${response.data.data?.length || 0} jobs`);

    // Return the job search results
    res.json({
      success: true,
      count: response.data.data?.length || 0,
      data: response.data.data || [],
      parameters: response.data.parameters || {}
    });

  } catch (error) {
    console.error('[JOB SEARCH ERROR]', error.response?.data || error.message);
    
    res.status(error.response?.status || 500).json({
      success: false,
      error: error.response?.data?.message || error.message || 'Failed to fetch jobs',
      details: error.response?.data || null
    });
  }
});

/**
 * GET /api/jobs/:id
 * 
 * Get detailed information about a specific job
 * 
 * Path Parameters:
 * - id: Job ID from JSearch
 * 
 * Query Parameters:
 * - extended_publisher_details: Boolean to get extended publisher info (default: false)
 * 
 * Example: /api/jobs/abc123?extended_publisher_details=true
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { extended_publisher_details = 'false' } = req.query;

    console.log(`[JOB DETAILS] Fetching job ID: ${id}`);

    // Make request to JSearch API for job details
    const response = await axios.get(`${process.env.RAPIDAPI_BASE}/job-details`, {
      params: {
        job_id: id,
        extended_publisher_details: extended_publisher_details === 'true'
      },
      headers: {
        'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
        'X-RapidAPI-Host': process.env.RAPIDAPI_HOST
      }
    });

    console.log(`[JOB DETAILS] Successfully fetched job details`);

    res.json({
      success: true,
      data: response.data.data?.[0] || response.data.data || null
    });

  } catch (error) {
    console.error('[JOB DETAILS ERROR]', error.response?.data || error.message);
    
    res.status(error.response?.status || 500).json({
      success: false,
      error: error.response?.data?.message || error.message || 'Failed to fetch job details',
      details: error.response?.data || null
    });
  }
});

export default router;


