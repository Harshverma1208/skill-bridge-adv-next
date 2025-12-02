# Frontend API Usage Examples

This document provides examples of how to call the Express backend API from your frontend application.

## Base URL

```javascript
const API_BASE_URL = 'http://localhost:3001';
```

---

## 1. Job Search Examples

### Example 1A: Search Jobs with Fetch (Vanilla JS/React)

```javascript
// Search for jobs
async function searchJobs(query, location = '', country = 'US') {
  try {
    const params = new URLSearchParams({
      query,
      country,
      page: '1',
      num_pages: '1'
    });
    
    // Add location if provided
    if (location) {
      params.append('location', location);
    }

    const response = await fetch(`http://localhost:3001/api/jobs?${params}`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.success) {
      console.log(`Found ${data.count} jobs`);
      return data.data; // Array of job listings
    } else {
      console.error('Job search failed:', data.error);
      return [];
    }
  } catch (error) {
    console.error('Error fetching jobs:', error);
    return [];
  }
}

// Usage
searchJobs('Python Developer', 'Remote', 'US')
  .then(jobs => {
    jobs.forEach(job => {
      console.log(`${job.job_title} at ${job.employer_name}`);
      console.log(`Location: ${job.job_city}, ${job.job_state}`);
      console.log(`Salary: ${job.job_min_salary} - ${job.job_max_salary} ${job.job_salary_currency}`);
      console.log('---');
    });
  });
```

### Example 1B: Search Jobs with Axios

```javascript
import axios from 'axios';

async function searchJobsAxios(query, location = '', country = 'US') {
  try {
    const response = await axios.get('http://localhost:3001/api/jobs', {
      params: {
        query,
        location,
        country,
        page: 1,
        num_pages: 1,
        remote_jobs_only: false
      }
    });

    if (response.data.success) {
      console.log(`Found ${response.data.count} jobs`);
      return response.data.data;
    }
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
    return [];
  }
}

// Usage
searchJobsAxios('Full Stack Developer', 'New York', 'US')
  .then(jobs => console.log('Jobs:', jobs));
```

### Example 1C: React Component - Job Search

```jsx
import React, { useState } from 'react';
import axios from 'axios';

const JobSearch = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.get('http://localhost:3001/api/jobs', {
        params: {
          query,
          location,
          country: 'US',
          page: 1
        }
      });

      if (response.data.success) {
        setJobs(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching jobs:', error);
      alert('Failed to fetch jobs');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="job-search">
      <h2>Job Search</h2>
      
      <form onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Job title or keywords"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Location (optional)"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Searching...' : 'Search Jobs'}
        </button>
      </form>

      <div className="job-results">
        <h3>Results: {jobs.length} jobs found</h3>
        {jobs.map((job) => (
          <div key={job.job_id} className="job-card">
            <h4>{job.job_title}</h4>
            <p><strong>{job.employer_name}</strong></p>
            <p>{job.job_city}, {job.job_state}, {job.job_country}</p>
            <p>
              {job.job_min_salary && job.job_max_salary
                ? `Salary: ${job.job_min_salary.toLocaleString()} - ${job.job_max_salary.toLocaleString()} ${job.job_salary_currency}`
                : 'Salary not disclosed'}
            </p>
            <p>{job.job_employment_type}</p>
            <a href={job.job_apply_link} target="_blank" rel="noopener noreferrer">
              Apply Now
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};

export default JobSearch;
```

---

## 2. Job Details Examples

### Example 2A: Get Job Details

```javascript
async function getJobDetails(jobId) {
  try {
    const response = await fetch(`http://localhost:3001/api/jobs/${jobId}?extended_publisher_details=true`);
    const data = await response.json();
    
    if (data.success) {
      console.log('Job Details:', data.data);
      return data.data;
    } else {
      console.error('Failed to fetch job details:', data.error);
      return null;
    }
  } catch (error) {
    console.error('Error:', error);
    return null;
  }
}

// Usage
getJobDetails('abc123xyz').then(job => {
  if (job) {
    console.log(`Job: ${job.job_title}`);
    console.log(`Company: ${job.employer_name}`);
    console.log(`Description: ${job.job_description}`);
  }
});
```

---

## 3. Company Search Examples

### Example 3A: Search Company with Fetch

```javascript
async function searchCompany(companyName) {
  try {
    const params = new URLSearchParams({
      query: companyName,
      page: '1'
    });

    const response = await fetch(`http://localhost:3001/api/company/search?${params}`);
    const data = await response.json();
    
    if (data.success) {
      console.log(`Found ${data.count} results for ${companyName}`);
      return data.data;
    }
  } catch (error) {
    console.error('Error searching company:', error);
    return [];
  }
}

// Usage
searchCompany('Google').then(jobs => {
  console.log('Google job listings:', jobs);
});
```

---

## 4. Company Details Examples

### Example 4A: Get Company Details (Aggregated Data)

```javascript
async function getCompanyDetails(companyName, country = 'US') {
  try {
    const params = new URLSearchParams({
      company: companyName,
      country
    });

    const response = await fetch(`http://localhost:3001/api/company/details?${params}`);
    const data = await response.json();
    
    if (data.success) {
      const company = data.data;
      console.log(`Company: ${company.company_name}`);
      console.log(`Total Jobs: ${company.total_jobs}`);
      console.log(`Average Salary: ${company.average_salary?.toLocaleString()} ${company.salary_range?.currency}`);
      console.log(`Locations: ${company.locations.join(', ')}`);
      console.log(`Sample Jobs:`, company.sample_jobs);
      
      return company;
    }
  } catch (error) {
    console.error('Error fetching company details:', error);
    return null;
  }
}

// Usage
getCompanyDetails('Microsoft', 'US');
```

### Example 4B: React Component - Company Details

```jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const CompanyDetails = ({ companyName }) => {
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCompanyDetails = async () => {
      try {
        const response = await axios.get('http://localhost:3001/api/company/details', {
          params: { company: companyName, country: 'US' }
        });

        if (response.data.success) {
          setCompany(response.data.data);
        }
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCompanyDetails();
  }, [companyName]);

  if (loading) return <div>Loading company details...</div>;
  if (!company) return <div>Company not found</div>;

  return (
    <div className="company-details">
      <h2>{company.company_name}</h2>
      
      <div className="stats">
        <div className="stat">
          <h3>Total Jobs</h3>
          <p>{company.total_jobs}</p>
        </div>
        
        <div className="stat">
          <h3>Average Salary</h3>
          <p>
            {company.average_salary 
              ? `${company.average_salary.toLocaleString()} ${company.salary_range?.currency}`
              : 'N/A'}
          </p>
        </div>
        
        {company.salary_range && (
          <div className="stat">
            <h3>Salary Range</h3>
            <p>
              {company.salary_range.min.toLocaleString()} - {company.salary_range.max.toLocaleString()} {company.salary_range.currency}
            </p>
          </div>
        )}
      </div>

      <div className="locations">
        <h3>Locations</h3>
        <ul>
          {company.locations.map((loc, idx) => (
            <li key={idx}>{loc}</li>
          ))}
        </ul>
      </div>

      <div className="jobs">
        <h3>Sample Job Titles</h3>
        <ul>
          {company.sample_job_titles.map((title, idx) => (
            <li key={idx}>{title}</li>
          ))}
        </ul>
      </div>

      <div className="job-listings">
        <h3>Recent Job Postings</h3>
        {company.sample_jobs.map((job) => (
          <div key={job.job_id} className="job-card">
            <h4>{job.job_title}</h4>
            <p>{job.job_city}, {job.job_state}</p>
            <p>{job.job_employment_type}</p>
            <p>Posted: {new Date(job.job_posted_at).toLocaleDateString()}</p>
            <a href={job.job_apply_link} target="_blank" rel="noopener noreferrer">
              Apply
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CompanyDetails;
```

---

## 5. Company Salaries Examples

### Example 5A: Get Company Salaries

```javascript
async function getCompanySalaries(companyName, jobTitle = '') {
  try {
    const params = new URLSearchParams({
      company: companyName,
      country: 'US'
    });
    
    if (jobTitle) {
      params.append('job_title', jobTitle);
    }

    const response = await fetch(`http://localhost:3001/api/company/salaries?${params}`);
    const data = await response.json();
    
    if (data.success) {
      console.log('Salary data:', data.data);
      return data.data;
    }
  } catch (error) {
    console.error('Error fetching salaries:', error);
    return [];
  }
}

// Usage
getCompanySalaries('Apple', 'Software Engineer').then(salaries => {
  salaries.forEach(salary => {
    console.log(`Location: ${salary.location}`);
    console.log(`Estimated Salary: ${salary.median_salary}`);
  });
});
```

---

## 6. Advanced Usage with React Query

### Example 6A: Using React Query for Job Search

```jsx
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

const useJobSearch = (query, location, country = 'US') => {
  return useQuery({
    queryKey: ['jobs', query, location, country],
    queryFn: async () => {
      const { data } = await axios.get('http://localhost:3001/api/jobs', {
        params: { query, location, country, page: 1 }
      });
      return data.data;
    },
    enabled: !!query, // Only run query if search term exists
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
};

// Usage in component
const JobSearchWithQuery = () => {
  const [searchTerm, setSearchTerm] = useState('React Developer');
  const [location, setLocation] = useState('Remote');
  
  const { data: jobs, isLoading, error } = useJobSearch(searchTerm, location);

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div>
      <h2>Job Results</h2>
      {jobs?.map(job => (
        <div key={job.job_id}>
          <h3>{job.job_title}</h3>
          <p>{job.employer_name}</p>
        </div>
      ))}
    </div>
  );
};
```

---

## 7. Complete Search Page Example

### Example 7A: Full Job Search Page

```jsx
import React, { useState } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:3001';

const JobSearchPage = () => {
  const [activeTab, setActiveTab] = useState('jobs');
  const [jobQuery, setJobQuery] = useState('');
  const [location, setLocation] = useState('');
  const [companyQuery, setCompanyQuery] = useState('');
  
  const [jobResults, setJobResults] = useState([]);
  const [companyResults, setCompanyResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const searchJobs = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await axios.get(`${API_BASE}/api/jobs`, {
        params: {
          query: jobQuery,
          location,
          country: 'US',
          page: 1
        }
      });

      if (response.data.success) {
        setJobResults(response.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to search jobs');
    } finally {
      setLoading(false);
    }
  };

  const searchCompany = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await axios.get(`${API_BASE}/api/company/details`, {
        params: {
          company: companyQuery,
          country: 'US'
        }
      });

      if (response.data.success) {
        setCompanyResults(response.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch company details');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="search-page">
      <div className="tabs">
        <button 
          onClick={() => setActiveTab('jobs')}
          className={activeTab === 'jobs' ? 'active' : ''}
        >
          Job Search
        </button>
        <button 
          onClick={() => setActiveTab('company')}
          className={activeTab === 'company' ? 'active' : ''}
        >
          Company Search
        </button>
      </div>

      {activeTab === 'jobs' && (
        <div className="job-search-section">
          <form onSubmit={searchJobs}>
            <input
              type="text"
              placeholder="Job title or keywords"
              value={jobQuery}
              onChange={(e) => setJobQuery(e.target.value)}
              required
            />
            <input
              type="text"
              placeholder="Location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
            <button type="submit" disabled={loading}>
              {loading ? 'Searching...' : 'Search'}
            </button>
          </form>

          {error && <div className="error">{error}</div>}

          <div className="results">
            {jobResults.map((job) => (
              <div key={job.job_id} className="job-card">
                <h3>{job.job_title}</h3>
                <p><strong>{job.employer_name}</strong></p>
                <p>{job.job_city}, {job.job_state}</p>
                <p>{job.job_employment_type}</p>
                {job.job_min_salary && (
                  <p>
                    💰 {job.job_min_salary.toLocaleString()} - {job.job_max_salary.toLocaleString()} {job.job_salary_currency}
                  </p>
                )}
                <a href={job.job_apply_link} target="_blank" rel="noopener noreferrer">
                  Apply Now →
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'company' && (
        <div className="company-search-section">
          <form onSubmit={searchCompany}>
            <input
              type="text"
              placeholder="Company name"
              value={companyQuery}
              onChange={(e) => setCompanyQuery(e.target.value)}
              required
            />
            <button type="submit" disabled={loading}>
              {loading ? 'Searching...' : 'Search'}
            </button>
          </form>

          {error && <div className="error">{error}</div>}

          {companyResults && (
            <div className="company-details">
              <h2>{companyResults.company_name}</h2>
              <div className="stats-grid">
                <div className="stat">
                  <h4>Total Jobs</h4>
                  <p>{companyResults.total_jobs}</p>
                </div>
                <div className="stat">
                  <h4>Avg Salary</h4>
                  <p>
                    {companyResults.average_salary?.toLocaleString() || 'N/A'} {companyResults.salary_range?.currency}
                  </p>
                </div>
              </div>
              <div className="locations">
                <h3>Locations</h3>
                <p>{companyResults.locations.join(', ')}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default JobSearchPage;
```

---

## API Response Examples

### Job Search Response
```json
{
  "success": true,
  "count": 10,
  "data": [
    {
      "job_id": "xyz123",
      "job_title": "Senior Software Engineer",
      "employer_name": "Google",
      "employer_logo": "https://...",
      "job_city": "Mountain View",
      "job_state": "CA",
      "job_country": "US",
      "job_employment_type": "FULLTIME",
      "job_min_salary": 120000,
      "job_max_salary": 180000,
      "job_salary_currency": "USD",
      "job_apply_link": "https://...",
      "job_description": "...",
      "job_posted_at_datetime_utc": "2025-10-20T12:00:00Z"
    }
  ],
  "parameters": {
    "query": "Software Engineer",
    "location": "Remote"
  }
}
```

### Company Details Response
```json
{
  "success": true,
  "data": {
    "company_name": "Google",
    "total_jobs": 25,
    "average_salary": 150000,
    "salary_range": {
      "min": 80000,
      "max": 250000,
      "currency": "USD"
    },
    "locations": ["Mountain View", "New York", "Seattle"],
    "employment_types": ["FULLTIME", "CONTRACTOR"],
    "sample_job_titles": ["Software Engineer", "Product Manager"],
    "sample_jobs": [...]
  }
}
```

---

## Error Handling Best Practices

```javascript
async function safeApiCall(url, params = {}) {
  try {
    const response = await axios.get(url, { params });
    
    if (response.data.success) {
      return { success: true, data: response.data.data };
    } else {
      return { success: false, error: response.data.error };
    }
  } catch (error) {
    console.error('API Error:', error);
    
    if (error.response) {
      // Server responded with error
      return {
        success: false,
        error: error.response.data?.error || 'Server error',
        status: error.response.status
      };
    } else if (error.request) {
      // Request made but no response
      return {
        success: false,
        error: 'No response from server. Please check your connection.'
      };
    } else {
      // Something else went wrong
      return {
        success: false,
        error: error.message || 'Unknown error occurred'
      };
    }
  }
}

// Usage
const result = await safeApiCall('http://localhost:3001/api/jobs', {
  query: 'Developer',
  country: 'US'
});

if (result.success) {
  console.log('Jobs:', result.data);
} else {
  console.error('Error:', result.error);
}
```

---

## Notes

- Replace `http://localhost:3001` with your actual backend URL in production
- Add proper authentication headers if you implement authentication
- Consider adding request debouncing for search inputs
- Use environment variables for the API base URL
- Implement proper loading states and error messages in your UI











