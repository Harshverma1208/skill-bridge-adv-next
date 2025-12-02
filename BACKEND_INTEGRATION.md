# Express Backend Integration Guide

This guide explains how to integrate the new Express backend with your existing Skill Bridge frontend.

## 📁 Project Structure

You now have two separate servers:

```
skill-bridge-adv-main/
├── src/                    # React frontend (Vite)
├── server/                 # Express backend (NEW!)
│   ├── index.js           # Main server
│   ├── routes/
│   │   ├── jobs.js        # Job endpoints
│   │   └── company.js     # Company endpoints
│   ├── package.json
│   ├── README.md
│   ├── QUICKSTART.md
│   └── FRONTEND_EXAMPLES.md
├── .env                    # Shared environment variables
└── package.json           # Frontend dependencies
```

## 🚀 Running Both Servers

### Terminal 1: Frontend (Vite)
```bash
npm run dev
# Runs on http://localhost:8080
```

### Terminal 2: Backend (Express)
```bash
cd server
npm start
# Runs on http://localhost:3001
```

## 🔌 Integration Options

You have **two ways** to use the JSearch API in your frontend:

### Option 1: Direct API Calls (Current)
Your frontend currently uses Supabase Edge Functions or direct API calls.

### Option 2: Through Express Backend (New)
You can now route requests through your Express backend for:
- Better error handling
- Request caching
- Rate limiting
- Additional data processing
- Centralized API key management

## 📝 Example: Updating JobSearch Component

### Before (Direct/Supabase)

```jsx
// src/pages/JobSearch.tsx
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

const fetchJobs = async (query: string) => {
  const { data, error } = await supabase.functions.invoke('jsearch-jobs', {
    body: { query, country: 'US' }
  });
  if (error) throw error;
  return data;
};
```

### After (Express Backend)

```jsx
// src/pages/JobSearch.tsx
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3001';

const fetchJobs = async (query: string, location?: string) => {
  const response = await axios.get(`${API_BASE}/api/jobs`, {
    params: { query, location, country: 'US', page: 1 }
  });
  
  if (!response.data.success) {
    throw new Error(response.data.error);
  }
  
  return response.data.data;
};

export const JobSearch = () => {
  const [query, setQuery] = useState('Software Developer');
  const [location, setLocation] = useState('');

  const { data: jobs, isLoading, error } = useQuery({
    queryKey: ['jobs', query, location],
    queryFn: () => fetchJobs(query, location),
    enabled: !!query
  });

  if (isLoading) return <div>Loading jobs...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div className="job-search">
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Job title"
      />
      <input
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        placeholder="Location"
      />
      
      <div className="results">
        {jobs?.map(job => (
          <JobCard key={job.job_id} job={job} />
        ))}
      </div>
    </div>
  );
};
```

## 🎯 Creating an API Service Layer

For cleaner code, create a centralized API service:

```typescript
// src/services/api.ts

import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Response interceptor for error handling
api.interceptors.response.use(
  response => response,
  error => {
    console.error('API Error:', error);
    if (error.response?.data?.error) {
      throw new Error(error.response.data.error);
    }
    throw error;
  }
);

export const jobsApi = {
  search: async (params: {
    query: string;
    location?: string;
    country?: string;
    page?: number;
    remote_jobs_only?: boolean;
  }) => {
    const response = await api.get('/api/jobs', { params });
    return response.data;
  },

  getDetails: async (jobId: string) => {
    const response = await api.get(`/api/jobs/${jobId}`);
    return response.data;
  }
};

export const companyApi = {
  search: async (query: string) => {
    const response = await api.get('/api/company/search', {
      params: { query }
    });
    return response.data;
  },

  getDetails: async (company: string, country = 'US') => {
    const response = await api.get('/api/company/details', {
      params: { company, country }
    });
    return response.data;
  },

  getSalaries: async (company: string, job_title?: string) => {
    const response = await api.get('/api/company/salaries', {
      params: { company, job_title }
    });
    return response.data;
  }
};

export default api;
```

### Using the API Service

```tsx
// src/pages/JobSearch.tsx
import { useQuery } from '@tanstack/react-query';
import { jobsApi } from '@/services/api';

export const JobSearch = () => {
  const [query, setQuery] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['jobs', query],
    queryFn: () => jobsApi.search({ query, country: 'US' }),
    enabled: !!query
  });

  // Use data.data for the jobs array
  const jobs = data?.data || [];

  return (
    <div>
      {jobs.map(job => (
        <JobCard key={job.job_id} job={job} />
      ))}
    </div>
  );
};
```

## 🔧 Environment Configuration

Add to your `.env` file (already done):

```env
# Frontend
VITE_API_BASE=http://localhost:3001

# Backend (already present)
RAPIDAPI_KEY=your_rapidapi_key_here
RAPIDAPI_HOST=jsearch.p.rapidapi.com
RAPIDAPI_BASE=https://jsearch.p.rapidapi.com
PORT=3001
```

## 🌐 CORS Configuration

The Express backend is already configured to allow requests from any origin:

```javascript
// server/index.js
app.use(cors({
  origin: '*', // Allows all origins
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));
```

For production, update this to only allow your frontend domain:

```javascript
app.use(cors({
  origin: 'https://your-frontend-domain.com',
  methods: ['GET', 'POST'],
  credentials: true
}));
```

## 📊 Updating Existing Pages

### 1. Companies Page

```tsx
// src/pages/Companies.tsx
import { companyApi } from '@/services/api';

export const Companies = () => {
  const [selectedCompany, setSelectedCompany] = useState('Google');

  const { data, isLoading } = useQuery({
    queryKey: ['company', selectedCompany],
    queryFn: () => companyApi.getDetails(selectedCompany),
    enabled: !!selectedCompany
  });

  const company = data?.data;

  return (
    <div>
      <h1>{company?.company_name}</h1>
      <p>Total Jobs: {company?.total_jobs}</p>
      <p>Avg Salary: ${company?.average_salary?.toLocaleString()}</p>
      <p>Locations: {company?.locations.join(', ')}</p>
    </div>
  );
};
```

### 2. Job Search Page

```tsx
// src/pages/JobSearch.tsx
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { jobsApi } from '@/services/api';
import { JobSearchCard } from '@/components/JobSearchCard';

export const JobSearch = () => {
  const [filters, setFilters] = useState({
    query: 'Software Engineer',
    location: '',
    country: 'US',
    remote_jobs_only: false
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ['jobs', filters],
    queryFn: () => jobsApi.search(filters),
    enabled: !!filters.query
  });

  const jobs = data?.data || [];

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-4xl font-bold mb-6">Job Search</h1>
      
      {/* Search Filters */}
      <div className="mb-6 space-y-4">
        <input
          type="text"
          value={filters.query}
          onChange={(e) => setFilters({ ...filters, query: e.target.value })}
          placeholder="Job title or keywords"
          className="w-full p-3 border rounded"
        />
        
        <input
          type="text"
          value={filters.location}
          onChange={(e) => setFilters({ ...filters, location: e.target.value })}
          placeholder="Location (optional)"
          className="w-full p-3 border rounded"
        />
        
        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={filters.remote_jobs_only}
            onChange={(e) => setFilters({ ...filters, remote_jobs_only: e.target.checked })}
          />
          <span>Remote jobs only</span>
        </label>
      </div>

      {/* Results */}
      {isLoading && <div>Loading jobs...</div>}
      {error && <div className="text-red-500">Error: {error.message}</div>}
      
      <div className="grid gap-4">
        {jobs.map(job => (
          <JobSearchCard key={job.job_id} {...job} />
        ))}
      </div>

      {jobs.length === 0 && !isLoading && (
        <div className="text-center py-12">
          <p className="text-gray-500">No jobs found. Try different search terms.</p>
        </div>
      )}
    </div>
  );
};
```

## 🧪 Testing the Integration

### 1. Start Both Servers

```bash
# Terminal 1
npm run dev

# Terminal 2
cd server && npm start
```

### 2. Test the Backend

```bash
cd server
npm test
```

### 3. Test in Browser

Open http://localhost:8080 and try:
- Searching for jobs
- Viewing company details
- Filtering by location

## 📦 Deployment Considerations

### Deploying Backend Separately

1. **Deploy Backend** (Railway, Render, etc.)
   - Set environment variables
   - Get backend URL (e.g., https://api.yourdomain.com)

2. **Update Frontend** `.env`:
   ```env
   VITE_API_BASE=https://api.yourdomain.com
   ```

3. **Update Backend CORS**:
   ```javascript
   app.use(cors({
     origin: 'https://yourdomain.com'
   }));
   ```

### Keeping Supabase Functions

You can keep both options and let users choose:

```typescript
const USE_EXPRESS_BACKEND = import.meta.env.VITE_USE_EXPRESS === 'true';

const fetchJobs = USE_EXPRESS_BACKEND 
  ? fetchJobsFromExpress 
  : fetchJobsFromSupabase;
```

## 🎯 Benefits of Express Backend

1. **Centralized Logic** - All API calls in one place
2. **Better Error Handling** - Custom error messages
3. **Caching** - Reduce API calls and costs
4. **Rate Limiting** - Protect your API keys
5. **Data Transformation** - Process data before sending to frontend
6. **Logging** - Track usage and errors
7. **Testing** - Easier to test backend logic

## 📚 Documentation

- **server/README.md** - Full backend documentation
- **server/QUICKSTART.md** - Quick start guide
- **server/FRONTEND_EXAMPLES.md** - Detailed React examples
- **server/test-api.js** - API testing script

## 🎉 Summary

You now have a complete Express backend that:
- ✅ Connects to JSearch API
- ✅ Provides clean REST endpoints
- ✅ Handles errors gracefully
- ✅ Supports CORS for frontend access
- ✅ Includes comprehensive documentation
- ✅ Has a test suite
- ✅ Works alongside your existing Vite frontend

Choose to use it for all API calls, or selectively for specific features!











