# 📋 Complete Page Integration Guide

This guide provides **detailed instructions** for integrating each page with the Express backend API. Follow these steps to make all pages properly display data and perform operations.

---

## 🎯 Overview

Your app has the following pages that need API integration:

1. **Job Search** (`/job-search`) - Search and display jobs
2. **Companies** (`/companies`) - Search and display company details
3. **Job Trends** (`/trends`) - Display job market trends
4. **Tech News** (`/news`) - Display tech news articles

---

## 🔧 Step 1: Create API Service Layer

First, create a centralized API service to communicate with the Express backend.

### Create: `src/services/expressApi.ts`

```typescript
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
      throw new Error('No response from server. Please check if the backend is running.');
    }
    
    throw new Error(error.message || 'Unknown error occurred');
  }
});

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
  getDetails: async (companyName: string, country = 'US'): Promise<{ success: boolean; data: CompanyDetails }> => {
    const response = await api.get('/api/company/details', {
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

export const checkBackendHealth = async (): Promise<boolean> => {
  try {
    const response = await api.get('/health');
    return response.data.status === 'healthy';
  } catch {
    return false;
  }
};

export default api;
```

---

## 📄 Step 2: Update Environment Variables

### Update: `.env`

Add the Express backend URL:

```env
# Frontend
VITE_API_BASE=http://localhost:3001
VITE_EXPRESS_API_URL=http://localhost:3001
VITE_SUPABASE_PROJECT_ID="uyxjaehdoivsewqmuzke"
VITE_SUPABASE_PUBLISHABLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5eGphZWhkb2l2c2V3cW11emtlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUwOTU4NDksImV4cCI6MjA3MDY3MTg0OX0.Yh6He9XxGbZQ54Gjm-U3_p5eAKdGckOUdFKWRL4ZR4c"
VITE_SUPABASE_URL="https://uyxjaehdoivsewqmuzke.supabase.co"
GEMINI_API_KEY="your_gemini_api_key_here"

# RapidAPI JSearch Configuration
RAPIDAPI_KEY=your_rapidapi_key_here
RAPIDAPI_HOST=jsearch.p.rapidapi.com
RAPIDAPI_BASE=https://jsearch.p.rapidapi.com

# Express Backend Configuration
PORT=3001
NODE_ENV=development
```

---

## 📋 Step 3: Update Job Search Page

### Update: `src/components/JobSearchCard.tsx`

Replace the existing implementation with Express backend integration:

```typescript
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, MapPin, Briefcase, DollarSign, ExternalLink, Clock, Building2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { jobsApi, Job } from '@/services/expressApi';

interface JobSearchCardProps {
  defaultQuery?: string;
  defaultLocation?: string;
}

export function JobSearchCard({ defaultQuery = '', defaultLocation = 'US' }: JobSearchCardProps) {
  const [query, setQuery] = useState(defaultQuery);
  const [location, setLocation] = useState('');
  const [country, setCountry] = useState(defaultLocation);
  const [datePosted, setDatePosted] = useState<'all' | 'today' | '3days' | 'week' | 'month'>('month');
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasSearched, setHasSearched] = useState(false);
  const { toast } = useToast();

  const handleSearch = async (page: number = 1) => {
    if (!query.trim()) {
      toast({
        title: 'Search Query Required',
        description: 'Please enter a job title, skill, or company name',
        variant: 'destructive'
      });
      return;
    }

    setIsLoading(true);
    setHasSearched(true);

    try {
      const response = await jobsApi.search({
        query: query.trim(),
        location: location || undefined,
        country: country.toUpperCase(),
        page,
        num_pages: 1,
        date_posted: datePosted === 'all' ? undefined : datePosted,
        remote_jobs_only: remoteOnly
      });

      if (response.success && response.data) {
        setJobs(response.data);
        setCurrentPage(page);

        toast({
          title: 'Jobs Found!',
          description: `Found ${response.count} job opportunities`
        });
      } else {
        toast({
          title: 'No Results',
          description: 'No jobs found matching your criteria',
          variant: 'destructive'
        });
        setJobs([]);
      }
    } catch (error: any) {
      console.error('Job search error:', error);
      toast({
        title: 'Search Failed',
        description: error.message || 'An error occurred while searching for jobs',
        variant: 'destructive'
      });
      setJobs([]);
    } finally {
      setIsLoading(false);
    }
  };

  const formatSalary = (job: Job) => {
    if (job.job_min_salary && job.job_max_salary) {
      const currency = job.job_salary_currency || '$';
      const period = job.job_salary_period || 'year';
      return `${currency}${job.job_min_salary.toLocaleString()} - ${job.job_max_salary.toLocaleString()} / ${period}`;
    }
    return null;
  };

  const formatLocation = (job: Job) => {
    return [job.job_city, job.job_state, job.job_country].filter(Boolean).join(', ') || 'Location not specified';
  };

  return (
    <div className="space-y-6">
      {/* Search Filters Card */}
      <Card className="glass-card border-glass-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="w-5 h-5 text-primary" />
            Job Search
          </CardTitle>
          <CardDescription>
            Search for job opportunities powered by Express Backend + RapidAPI
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search Query */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Job Title, Skills, or Company</label>
            <Input
              placeholder="e.g., Frontend Developer, React, Google"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch(1)}
              className="w-full"
            />
          </div>

          {/* Location */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Location (Optional)</label>
            <Input
              placeholder="e.g., San Francisco, Remote"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full"
            />
          </div>

          {/* Filters Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Country</label>
              <Select value={country} onValueChange={setCountry}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="US">United States</SelectItem>
                  <SelectItem value="GB">United Kingdom</SelectItem>
                  <SelectItem value="CA">Canada</SelectItem>
                  <SelectItem value="AU">Australia</SelectItem>
                  <SelectItem value="DE">Germany</SelectItem>
                  <SelectItem value="FR">France</SelectItem>
                  <SelectItem value="IN">India</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Posted Date</label>
              <Select value={datePosted} onValueChange={(val) => setDatePosted(val as any)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="3days">Last 3 Days</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Remote Jobs</label>
              <Button
                variant={remoteOnly ? 'default' : 'outline'}
                className="w-full"
                onClick={() => setRemoteOnly(!remoteOnly)}
              >
                {remoteOnly ? 'Remote Only' : 'All Locations'}
              </Button>
            </div>
          </div>

          {/* Search Button */}
          <Button
            onClick={() => handleSearch(1)}
            disabled={isLoading}
            className="w-full"
            size="lg"
          >
            {isLoading ? (
              <>
                <span className="animate-spin mr-2">⏳</span>
                Searching...
              </>
            ) : (
              <>
                <Search className="w-4 h-4 mr-2" />
                Search Jobs
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Loading State */}
      {isLoading && (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="glass-card border-glass-border">
              <CardContent className="p-6">
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2 mb-4" />
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* No Results */}
      {!isLoading && hasSearched && jobs.length === 0 && (
        <Card className="glass-card border-glass-border">
          <CardContent className="p-12 text-center">
            <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Jobs Found</h3>
            <p className="text-muted-foreground">
              Try adjusting your search criteria or filters
            </p>
          </CardContent>
        </Card>
      )}

      {/* Job Results */}
      {!isLoading && jobs.length > 0 && (
        <div className="space-y-4">
          {jobs.map((job) => (
            <Card key={job.job_id} className="glass-card border-glass-border hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  {/* Company Logo */}
                  {job.employer_logo && (
                    <div className="flex-shrink-0">
                      <img
                        src={job.employer_logo}
                        alt={job.employer_name}
                        className="w-16 h-16 object-contain rounded-lg border border-glass-border"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                  )}

                  {/* Job Details */}
                  <div className="flex-grow space-y-3">
                    {/* Title and Company */}
                    <div>
                      <h3 className="text-xl font-bold text-foreground mb-1">
                        {job.job_title}
                      </h3>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Building2 className="w-4 h-4" />
                        <span className="font-medium">{job.employer_name}</span>
                      </div>
                    </div>

                    {/* Job Meta Information */}
                    <div className="flex flex-wrap gap-4 text-sm">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <MapPin className="w-4 h-4" />
                        <span>{formatLocation(job)}</span>
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Briefcase className="w-4 h-4" />
                        <span>{job.job_employment_type}</span>
                      </div>
                      {formatSalary(job) && (
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <DollarSign className="w-4 h-4" />
                          <span>{formatSalary(job)}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        <span>{new Date(job.job_posted_at_datetime_utc).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {/* Badges */}
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary">{job.job_employment_type}</Badge>
                      {job.job_is_remote && (
                        <Badge variant="default" className="bg-green-600">
                          Remote
                        </Badge>
                      )}
                    </div>

                    {/* Description Preview */}
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {job.job_description.slice(0, 200)}...
                    </p>

                    {/* Apply Button */}
                    <div className="pt-2">
                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => window.open(job.job_apply_link, '_blank')}
                        className="gap-2"
                      >
                        Apply Now
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Pagination */}
          <div className="flex justify-center gap-2">
            <Button
              variant="outline"
              onClick={() => handleSearch(currentPage - 1)}
              disabled={currentPage === 1 || isLoading}
            >
              Previous
            </Button>
            <span className="flex items-center px-4 text-sm text-muted-foreground">
              Page {currentPage}
            </span>
            <Button
              variant="outline"
              onClick={() => handleSearch(currentPage + 1)}
              disabled={jobs.length < 10 || isLoading}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default JobSearchCard;
```

---

## 📋 Step 4: Update Companies Page

### Update: `src/pages/Companies.tsx`

Replace the mock data implementation with Express backend integration:

```typescript
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Navigation } from '@/components/Navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Building2, Search, MapPin, Users, DollarSign, Briefcase } from 'lucide-react';
import { companyApi, CompanyDetails } from '@/services/expressApi';
import { useToast } from '@/hooks/use-toast';

const Companies = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCompany, setSelectedCompany] = useState<string>('');
  const { toast } = useToast();

  // Popular companies list
  const popularCompanies = [
    'Google', 'Microsoft', 'Amazon', 'Apple', 'Meta',
    'Netflix', 'Tesla', 'Salesforce', 'Adobe', 'Oracle'
  ];

  // Query to fetch company details
  const { data: companyData, isLoading, error, refetch } = useQuery<{ success: boolean; data: CompanyDetails }>({
    queryKey: ['company', selectedCompany],
    queryFn: () => companyApi.getDetails(selectedCompany, 'US'),
    enabled: !!selectedCompany,
    staleTime: 5 * 60 * 1000 // Cache for 5 minutes
  });

  const handleSearch = () => {
    if (!searchTerm.trim()) {
      toast({
        title: 'Enter Company Name',
        description: 'Please enter a company name to search',
        variant: 'destructive'
      });
      return;
    }
    setSelectedCompany(searchTerm.trim());
  };

  const handlePopularCompanyClick = (company: string) => {
    setSearchTerm(company);
    setSelectedCompany(company);
  };

  const company = companyData?.data;

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center px-4 py-2 rounded-full glass-card border-glass-border text-sm mb-4">
            <Building2 className="w-4 h-4 text-primary mr-2" />
            <span className="text-foreground">Company Discovery</span>
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Explore Companies
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Discover companies, their job openings, salary ranges, and locations
          </p>
        </div>

        {/* Search */}
        <Card className="glass-card border-glass-border mb-8">
          <CardContent className="p-6">
            <div className="flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search company name (e.g., Google, Microsoft)"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="pl-10"
                />
              </div>
              <Button onClick={handleSearch} disabled={isLoading}>
                <Search className="w-4 h-4 mr-2" />
                Search
              </Button>
            </div>

            {/* Popular Companies */}
            <div className="mt-4">
              <p className="text-sm text-muted-foreground mb-2">Popular Companies:</p>
              <div className="flex flex-wrap gap-2">
                {popularCompanies.map((comp) => (
                  <Button
                    key={comp}
                    variant="outline"
                    size="sm"
                    onClick={() => handlePopularCompanyClick(comp)}
                    className="text-xs"
                  >
                    {comp}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Loading State */}
        {isLoading && (
          <Card className="glass-card border-glass-border">
            <CardContent className="text-center py-12">
              <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
              <p className="text-muted-foreground">Loading company details...</p>
            </CardContent>
          </Card>
        )}

        {/* Error State */}
        {error && (
          <Card className="glass-card border-glass-border">
            <CardContent className="text-center py-12">
              <p className="text-red-500 mb-4">Error: {(error as Error).message}</p>
              <Button onClick={() => refetch()} variant="outline">
                Try Again
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Company Details */}
        {company && !isLoading && !error && (
          <div className="space-y-6">
            {/* Company Header */}
            <Card className="glass-card border-glass-border">
              <CardContent className="p-6">
                <h2 className="text-3xl font-bold mb-6">{company.company_name}</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {/* Total Jobs */}
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary/10 rounded-lg">
                      <Briefcase className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Jobs</p>
                      <p className="text-2xl font-bold">{company.total_jobs}</p>
                    </div>
                  </div>

                  {/* Average Salary */}
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-green-500/10 rounded-lg">
                      <DollarSign className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Avg Salary</p>
                      <p className="text-2xl font-bold">
                        {company.average_salary 
                          ? `$${company.average_salary.toLocaleString()}`
                          : 'N/A'}
                      </p>
                    </div>
                  </div>

                  {/* Salary Range */}
                  {company.salary_range && (
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-blue-500/10 rounded-lg">
                        <DollarSign className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Salary Range</p>
                        <p className="text-sm font-semibold">
                          ${company.salary_range.min.toLocaleString()} - ${company.salary_range.max.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Locations */}
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-purple-500/10 rounded-lg">
                      <MapPin className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Locations</p>
                      <p className="text-2xl font-bold">{company.locations.length}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Locations */}
            <Card className="glass-card border-glass-border">
              <CardContent className="p-6">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary" />
                  Office Locations
                </h3>
                <div className="flex flex-wrap gap-2">
                  {company.locations.map((location, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm border border-primary/20"
                    >
                      {location}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Sample Job Titles */}
            <Card className="glass-card border-glass-border">
              <CardContent className="p-6">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-primary" />
                  Available Positions
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {company.sample_job_titles.map((title, idx) => (
                    <div
                      key={idx}
                      className="p-3 border border-glass-border rounded-lg hover:bg-primary/5 transition-colors"
                    >
                      <p className="font-medium">{title}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Job Postings */}
            <Card className="glass-card border-glass-border">
              <CardContent className="p-6">
                <h3 className="text-xl font-bold mb-4">Recent Job Postings</h3>
                <div className="space-y-4">
                  {company.sample_jobs.map((job) => (
                    <div
                      key={job.job_id}
                      className="p-4 border border-glass-border rounded-lg hover:shadow-md transition-shadow"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-semibold text-lg">{job.job_title}</h4>
                          <p className="text-sm text-muted-foreground">
                            {job.job_city}, {job.job_state}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => window.open(job.job_apply_link, '_blank')}
                        >
                          Apply
                        </Button>
                      </div>
                      <div className="flex gap-2 text-xs">
                        <span className="px-2 py-1 bg-primary/10 rounded">{job.job_employment_type}</span>
                        <span className="px-2 py-1 bg-gray-500/10 rounded">
                          {new Date(job.job_posted_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Empty State */}
        {!selectedCompany && !isLoading && (
          <Card className="glass-card border-glass-border">
            <CardContent className="text-center py-12">
              <Building2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">
                Search for a company to view details
              </p>
              <p className="text-sm text-muted-foreground">
                Try searching for: Google, Microsoft, Amazon, or any other company
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Companies;
```

---

## 📋 Step 5: Update Job Trends Page (Use JSearch + Express Backend)

The Job Trends page currently uses Supabase Edge Functions. You can enhance it to also use the Express backend for job market data.

### Update: `src/pages/JobTrends.tsx`

Add a new tab that uses Express backend to fetch real job trends:

```typescript
// Add this import at the top
import { jobsApi } from '@/services/expressApi';

// Add a new state for Express backend trends
const [realTimeJobs, setRealTimeJobs] = useState<any[]>([]);
const [trendLoading, setTrendLoading] = useState(false);

// Add function to fetch real-time trends
const fetchRealTimeTrends = async (domain: string) => {
  setTrendLoading(true);
  try {
    const response = await jobsApi.search({
      query: domain,
      country: 'US',
      page: 1,
      num_pages: 3,
      date_posted: 'week'
    });

    if (response.success) {
      setRealTimeJobs(response.data);
      
      // Analyze job titles and extract trending skills
      const skills = extractSkillsFromJobs(response.data);
      setSkills(skills);
    }
  } catch (error) {
    console.error('Error fetching real-time trends:', error);
  } finally {
    setTrendLoading(false);
  }
};

// Helper function to extract skills from job descriptions
const extractSkillsFromJobs = (jobs: any[]) => {
  const skillsMap: Record<string, number> = {};
  
  jobs.forEach(job => {
    const text = `${job.job_title} ${job.job_description}`.toLowerCase();
    
    // Common tech skills to look for
    const techSkills = ['react', 'python', 'java', 'javascript', 'typescript', 'node', 'aws', 'docker', 'kubernetes', 'sql'];
    
    techSkills.forEach(skill => {
      if (text.includes(skill)) {
        skillsMap[skill] = (skillsMap[skill] || 0) + 1;
      }
    });
  });

  return Object.entries(skillsMap)
    .map(([name, count]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      demand_score: count
    }))
    .sort((a, b) => b.demand_score - a.demand_score)
    .slice(0, 10);
};

// Call this in useEffect
useEffect(() => {
  fetchRealTimeTrends(selectedIndustry);
}, [selectedIndustry]);
```

---

## 📋 Step 6: Keep Tech News with Supabase (Already Working)

The Tech News page is already working well with Supabase Edge Functions, so you can keep it as is. However, if you want to fetch tech news from Express backend in the future, you would need to:

1. Add a tech news API endpoint to Express
2. Integrate a news API (like NewsAPI or RSS feeds)
3. Update the component to fetch from Express

For now, keep it using Supabase since it's already functional.

---

## 🔧 Step 7: Testing the Integration

### 1. Start Both Servers

```bash
# Terminal 1: Start Express Backend
cd server
npm start

# Terminal 2: Start Frontend
npm run dev
```

### 2. Test Each Page

1. **Job Search** (`/job-search`)
   - Enter "Software Engineer" and search
   - Try different filters (location, remote, date)
   - Verify jobs display correctly

2. **Companies** (`/companies`)
   - Search for "Google" or "Microsoft"
   - Verify company stats display
   - Check salary ranges and locations

3. **Job Trends** (`/trends`)
   - Select different industries
   - Verify trends display

4. **Tech News** (`/news`)
   - Should work as before with Supabase

---

## 🐛 Troubleshooting

### Backend Connection Issues

If you see "No response from server" errors:

```bash
# Check if Express backend is running
curl http://localhost:3001/health

# Expected response:
# {"status":"healthy","timestamp":"...","uptime":123.45}
```

### CORS Issues

If you see CORS errors in browser console:

1. Verify Express server is running
2. Check `server/index.js` has CORS enabled
3. Clear browser cache

### No Jobs Found

If searches return no results:

1. Check your RapidAPI key in `.env`
2. Verify API key is valid on RapidAPI dashboard
3. Check Express backend logs for errors

---

## ✅ Summary Checklist

- [ ] Create `src/services/expressApi.ts`
- [ ] Update `.env` with `VITE_EXPRESS_API_URL`
- [ ] Update `src/components/JobSearchCard.tsx`
- [ ] Update `src/pages/Companies.tsx`
- [ ] Optionally update `src/pages/JobTrends.tsx`
- [ ] Test all pages with both servers running
- [ ] Verify data displays correctly

---

## 📚 Next Steps

1. **Add Error Boundaries** - Wrap pages in error boundaries
2. **Add Loading States** - Improve loading UI
3. **Add Caching** - Use React Query for better caching
4. **Add Analytics** - Track search queries
5. **Deploy Both Servers** - Deploy frontend and backend separately

---

**🎉 After completing these steps, all your pages will be properly integrated with the Express backend and displaying real data from the JSearch API!**

