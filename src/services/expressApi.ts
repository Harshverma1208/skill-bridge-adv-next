import axios, { AxiosError } from 'axios';

// Base URL for Express backend
const API_BASE_URL = import.meta.env.VITE_EXPRESS_API_URL || 'http://localhost:3001';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Response interceptor for error handling
api.interceptors.response.use(
  response => response,
  (error: AxiosError) => {
    console.error('API Error:', error);
    
    if (error.response?.data) {
      const errorData = error.response.data as any;
      throw new Error(errorData.error || error.message);
    }
    
    if (error.request) {
      throw new Error('No response from server. Please check if the backend is running on http://localhost:3001');
    }
    
    throw new Error(error.message || 'Unknown error occurred');
  }
);

// ============================================
// JOB SEARCH API
// ============================================

export interface JobSearchParams {
  query: string;
  location?: string;
  country?: string;
  page?: number;
  num_pages?: number;
  date_posted?: 'all' | 'today' | '3days' | 'week' | 'month';
  remote_jobs_only?: boolean;
  employment_types?: string;
}

export interface Job {
  job_id: string;
  job_title: string;
  employer_name: string;
  employer_logo?: string;
  job_city?: string;
  job_state?: string;
  job_country: string;
  job_employment_type: string;
  job_min_salary?: number;
  job_max_salary?: number;
  job_salary_currency?: string;
  job_salary_period?: string;
  job_is_remote: boolean;
  job_apply_link: string;
  job_description: string;
  job_posted_at_datetime_utc: string;
  job_posted_at_timestamp?: number;
}

export interface JobSearchResponse {
  success: boolean;
  count: number;
  data: Job[];
  parameters?: any;
}

export const jobsApi = {
  /**
   * Search for jobs
   */
  search: async (params: JobSearchParams): Promise<JobSearchResponse> => {
    const response = await api.get<JobSearchResponse>('/api/jobs', { params });
    return response.data;
  },

  /**
   * Get job details by ID
   */
  getDetails: async (jobId: string, extendedDetails = false): Promise<any> => {
    const response = await api.get(`/api/jobs/${jobId}`, {
      params: { extended_publisher_details: extendedDetails }
    });
    return response.data;
  }
};

// ============================================
// COMPANY API
// ============================================

export interface CompanyDetails {
  company_name: string;
  total_jobs: number;
  average_salary: number | null;
  salary_range: {
    min: number;
    max: number;
    currency: string;
  } | null;
  locations: string[];
  employment_types: string[];
  sample_job_titles: string[];
  sample_jobs: Array<{
    job_id: string;
    job_title: string;
    job_city: string;
    job_state: string;
    job_country: string;
    job_posted_at: string;
    job_employment_type: string;
    job_apply_link: string;
  }>;
}

export interface CompanyDetailsResponse {
  success: boolean;
  data: CompanyDetails;
}

export const companyApi = {
  /**
   * Search for companies
   */
  search: async (companyName: string, page = 1): Promise<any> => {
    const response = await api.get('/api/company/search', {
      params: { query: companyName, page }
    });
    return response.data;
  },

  /**
   * Get detailed company information
   */
  getDetails: async (companyName: string, country = 'US'): Promise<CompanyDetailsResponse> => {
    const response = await api.get<CompanyDetailsResponse>('/api/company/details', {
      params: { company: companyName, country }
    });
    return response.data;
  },

  /**
   * Get company salary information
   */
  getSalaries: async (companyName: string, jobTitle?: string, country = 'US'): Promise<any> => {
    const response = await api.get('/api/company/salaries', {
      params: { company: companyName, job_title: jobTitle, country }
    });
    return response.data;
  }
};

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Check if Express backend is healthy and running
 */
export const checkBackendHealth = async (): Promise<boolean> => {
  try {
    const response = await api.get('/health');
    return response.data.status === 'healthy';
  } catch {
    return false;
  }
};

/**
 * Get API information
 */
export const getApiInfo = async (): Promise<any> => {
  try {
    const response = await api.get('/');
    return response.data;
  } catch (error) {
    console.error('Failed to get API info:', error);
    return null;
  }
};

export default api;











