// JSearch API Service - Frontend integration layer
// This service communicates with the Supabase Edge Function that securely calls RapidAPI

import { supabase } from '@/integrations/supabase/client';
import type {
  JobSearchRequest,
  JobDetailsRequest,
  SalaryEstimateRequest,
  JobSearchResponse,
  JobDetailsResponse,
  SalaryEstimateResponse,
  JSearchAPIResponse,
  JobPosting,
  JobCardData,
  formatJobForCard
} from './jsearch-types';

export { formatJobForCard } from './jsearch-types';

class JSearchAPIService {
  private readonly functionName = 'jsearch-jobs';

  /**
   * Search for jobs using various filters
   * @param params - Search parameters including query, location, filters
   * @returns Promise with job search results
   */
  async searchJobs(params: JobSearchRequest): Promise<JSearchAPIResponse<JobSearchResponse>> {
    try {
      const { data, error } = await supabase.functions.invoke(this.functionName, {
        body: {
          action: 'search',
          ...params
        }
      });

      if (error) throw error;

      return {
        success: true,
        data: data as JobSearchResponse,
        timestamp: new Date().toISOString()
      };
    } catch (error: any) {
      console.error('Job search error:', error);
      return {
        success: false,
        error: error.message || 'Failed to search jobs',
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Get detailed information about a specific job
   * @param params - Job ID and extended details flag
   * @returns Promise with job details
   */
  async getJobDetails(params: JobDetailsRequest): Promise<JSearchAPIResponse<JobDetailsResponse>> {
    try {
      const { data, error } = await supabase.functions.invoke(this.functionName, {
        body: {
          action: 'details',
          ...params
        }
      });

      if (error) throw error;

      return {
        success: true,
        data: data as JobDetailsResponse,
        timestamp: new Date().toISOString()
      };
    } catch (error: any) {
      console.error('Job details error:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch job details',
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Get estimated salary information for a job title and location
   * @param params - Job title and location
   * @returns Promise with salary estimates
   */
  async getEstimatedSalaries(params: SalaryEstimateRequest): Promise<JSearchAPIResponse<SalaryEstimateResponse>> {
    try {
      const { data, error } = await supabase.functions.invoke(this.functionName, {
        body: {
          action: 'salary',
          ...params
        }
      });

      if (error) throw error;

      return {
        success: true,
        data: data as SalaryEstimateResponse,
        timestamp: new Date().toISOString()
      };
    } catch (error: any) {
      console.error('Salary estimation error:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch salary estimates',
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Quick search helper - returns formatted job cards
   * @param query - Search query (e.g., "frontend developer in San Francisco")
   * @param page - Page number (default: 1)
   * @returns Promise with formatted job cards
   */
  async quickSearch(query: string, page: number = 1): Promise<JSearchAPIResponse<JobCardData[]>> {
    try {
      const response = await this.searchJobs({
        query,
        page,
        num_pages: 1,
        date_posted: 'month'
      });

      if (!response.success || !response.data) {
        return {
          success: false,
          error: response.error || 'No results found'
        };
      }

      const jobCards = response.data.data.map(formatJobForCard);

      return {
        success: true,
        data: jobCards,
        timestamp: new Date().toISOString()
      };
    } catch (error: any) {
      console.error('Quick search error:', error);
      return {
        success: false,
        error: error.message || 'Search failed'
      };
    }
  }

  /**
   * Search for remote jobs only
   * @param query - Job search query
   * @param page - Page number
   * @returns Promise with remote job results
   */
  async searchRemoteJobs(query: string, page: number = 1): Promise<JSearchAPIResponse<JobSearchResponse>> {
    return this.searchJobs({
      query,
      page,
      num_pages: 1,
      remote_jobs_only: true,
      date_posted: 'month'
    });
  }

  /**
   * Search for entry-level jobs
   * @param query - Job search query
   * @param page - Page number
   * @returns Promise with entry-level job results
   */
  async searchEntryLevelJobs(query: string, page: number = 1): Promise<JSearchAPIResponse<JobSearchResponse>> {
    return this.searchJobs({
      query,
      page,
      num_pages: 1,
      job_requirements: 'no_experience',
      date_posted: 'month'
    });
  }

  /**
   * Search for jobs by location
   * @param role - Job role (e.g., "software engineer")
   * @param location - Location (e.g., "San Francisco, CA")
   * @param page - Page number
   * @returns Promise with location-based job results
   */
  async searchJobsByLocation(
    role: string,
    location: string,
    page: number = 1
  ): Promise<JSearchAPIResponse<JobSearchResponse>> {
    return this.searchJobs({
      query: `${role} in ${location}`,
      page,
      num_pages: 1,
      date_posted: 'month'
    });
  }

  /**
   * Get jobs posted recently (within specified days)
   * @param query - Job search query
   * @param datePosted - Time range ('today', '3days', 'week', 'month')
   * @param page - Page number
   * @returns Promise with recent job results
   */
  async searchRecentJobs(
    query: string,
    datePosted: 'today' | '3days' | 'week' | 'month' = 'week',
    page: number = 1
  ): Promise<JSearchAPIResponse<JobSearchResponse>> {
    return this.searchJobs({
      query,
      page,
      num_pages: 1,
      date_posted: datePosted
    });
  }

  /**
   * Search for jobs by employment type
   * @param query - Job search query
   * @param employmentType - Type of employment
   * @param page - Page number
   * @returns Promise with filtered job results
   */
  async searchJobsByType(
    query: string,
    employmentType: 'FULLTIME' | 'CONTRACTOR' | 'PARTTIME' | 'INTERN',
    page: number = 1
  ): Promise<JSearchAPIResponse<JobSearchResponse>> {
    return this.searchJobs({
      query,
      page,
      num_pages: 1,
      employment_types: employmentType,
      date_posted: 'month'
    });
  }
}

// Export singleton instance
export const jSearchAPI = new JSearchAPIService();

// Export individual functions for convenience
export const {
  searchJobs,
  getJobDetails,
  getEstimatedSalaries,
  quickSearch,
  searchRemoteJobs,
  searchEntryLevelJobs,
  searchJobsByLocation,
  searchRecentJobs,
  searchJobsByType
} = jSearchAPI;

// Export the class for advanced usage
export default JSearchAPIService;


