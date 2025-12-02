// TypeScript types for JSearch RapidAPI integration

export interface JobSearchRequest {
  query: string;
  page?: number;
  num_pages?: number;
  country?: string;
  date_posted?: 'all' | 'today' | '3days' | 'week' | 'month';
  remote_jobs_only?: boolean;
  employment_types?: 'FULLTIME' | 'CONTRACTOR' | 'PARTTIME' | 'INTERN';
  job_requirements?: 'under_3_years_experience' | 'more_than_3_years_experience' | 'no_experience' | 'no_degree';
  radius?: number;
  refreshCache?: boolean;
}

export interface JobDetailsRequest {
  job_id: string;
  extended_publisher_details?: boolean;
}

export interface SalaryEstimateRequest {
  job_title: string;
  location: string;
  radius?: number;
}

export interface JobRequiredExperience {
  no_experience_required: boolean;
  required_experience_in_months: number;
  experience_mentioned: boolean;
  experience_preferred: boolean;
}

export interface JobRequiredEducation {
  postgraduate_degree: boolean;
  professional_degree: boolean;
  high_school: boolean;
  associates_degree: boolean;
  bachelors_degree: boolean;
  degree_mentioned: boolean;
  degree_preferred: boolean;
  professional_degree_mentioned: boolean;
}

export interface JobHighlights {
  Qualifications?: string[];
  Responsibilities?: string[];
  Benefits?: string[];
}

export interface JobPosting {
  job_id: string;
  employer_name: string;
  employer_logo?: string;
  employer_website?: string;
  employer_company_type?: string;
  job_publisher: string;
  job_employment_type: string;
  job_title: string;
  job_apply_link: string;
  job_apply_is_direct: boolean;
  job_apply_quality_score: number;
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
  job_required_experience?: JobRequiredExperience;
  job_required_skills?: string[];
  job_required_education?: JobRequiredEducation;
  job_experience_in_place_of_education?: boolean;
  job_min_salary?: number;
  job_max_salary?: number;
  job_salary_currency?: string;
  job_salary_period?: string;
  job_highlights?: JobHighlights;
  job_job_title?: string;
  job_posting_language?: string;
  job_onet_soc?: string;
  job_onet_job_zone?: string;
  job_occupational_categories?: string[];
  job_naics_code?: string;
  job_naics_name?: string;
}

export interface JobSearchResponse {
  status: string;
  request_id: string;
  parameters: {
    query: string;
    page: number;
    num_pages: number;
  };
  data: JobPosting[];
}

export interface JobDetailsResponse {
  status: string;
  request_id: string;
  parameters: {
    job_id: string;
  };
  data: JobPosting[];
}

export interface SalaryEstimate {
  location: string;
  job_title: string;
  publisher_name: string;
  publisher_link: string;
  min_salary: number;
  max_salary: number;
  median_salary: number;
  salary_period: string;
  salary_currency: string;
}

export interface SalaryEstimateResponse {
  status: string;
  request_id: string;
  parameters: {
    job_title: string;
    location: string;
    radius: number;
  };
  data: SalaryEstimate[];
}

// API Response wrapper
export interface JSearchAPIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp?: string;
}

// Utility types for filtering and sorting
export type DatePosted = 'all' | 'today' | '3days' | 'week' | 'month';
export type EmploymentType = 'FULLTIME' | 'CONTRACTOR' | 'PARTTIME' | 'INTERN';
export type JobRequirement = 'under_3_years_experience' | 'more_than_3_years_experience' | 'no_experience' | 'no_degree';
export type SalaryPeriod = 'YEAR' | 'MONTH' | 'WEEK' | 'DAY' | 'HOUR';

// Helper type for job filters
export interface JobFilters {
  country?: string;
  date_posted?: DatePosted;
  remote_only?: boolean;
  employment_type?: EmploymentType;
  experience_level?: JobRequirement;
  min_salary?: number;
  max_salary?: number;
}

// Pagination helpers
export interface PaginationParams {
  page: number;
  num_pages: number;
  total_results?: number;
}

// Job card display data (simplified for UI)
export interface JobCardData {
  id: string;
  title: string;
  company: string;
  location: string;
  salary?: string;
  type: string;
  isRemote: boolean;
  postedDate: string;
  logo?: string;
  description: string;
  applyLink: string;
}

// Convert API response to UI-friendly format
export function formatJobForCard(job: JobPosting): JobCardData {
  const salary = job.job_min_salary && job.job_max_salary
    ? `${job.job_salary_currency || '$'}${job.job_min_salary.toLocaleString()} - ${job.job_salary_currency || '$'}${job.job_max_salary.toLocaleString()} / ${job.job_salary_period || 'year'}`
    : undefined;

  const location = [job.job_city, job.job_state, job.job_country]
    .filter(Boolean)
    .join(', ') || 'Location not specified';

  const postedDate = new Date(job.job_posted_at_datetime_utc).toLocaleDateString();

  return {
    id: job.job_id,
    title: job.job_title,
    company: job.employer_name,
    location,
    salary,
    type: job.job_employment_type,
    isRemote: job.job_is_remote,
    postedDate,
    logo: job.employer_logo,
    description: job.job_description,
    applyLink: job.job_apply_link
  };
}


