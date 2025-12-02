# RapidAPI JSearch Integration Guide

## 📖 Quick Reference

This document provides a quick reference for the RapidAPI JSearch integration in the Skill Bridge project.

## 🗂️ File Structure

```
skill-bridge-adv-main/
├── .env                                    # Environment variables (API keys)
├── supabase/
│   ├── functions/
│   │   └── jsearch-jobs/
│   │       └── index.ts                    # Edge Function (backend API proxy)
│   └── migrations/
│       └── 20250821120000_jsearch_integration.sql  # Database tables
├── src/
│   ├── lib/
│   │   ├── jsearch-api.ts                  # Frontend API service
│   │   └── jsearch-types.ts                # TypeScript types
│   ├── components/
│   │   └── JobSearchCard.tsx               # Job search UI component
│   └── pages/
│       └── JobSearch.tsx                   # Job search page
└── README.md                                # Full documentation
```

## 🔑 Environment Variables

Add these to your `.env` file:

```env
RAPIDAPI_KEY=your_x-rapidapi-key
RAPIDAPI_HOST=jsearch.p.rapidapi.com
RAPIDAPI_BASE=https://jsearch.p.rapidapi.com
```

## 🚀 Quick Start

### 1. Subscribe to RapidAPI JSearch

1. Visit: https://rapidapi.com/letscrape-6bRBa3QguO5/api/jsearch
2. Click "Subscribe to Test"
3. Choose a plan (Free tier available)
4. Copy your API key

### 2. Set Up Environment

```bash
# Add to .env file
echo "RAPIDAPI_KEY=your_key_here" >> .env
echo "RAPIDAPI_HOST=jsearch.p.rapidapi.com" >> .env
echo "RAPIDAPI_BASE=https://jsearch.p.rapidapi.com" >> .env
```

### 3. Deploy Database Migration

```bash
# If using Supabase CLI
supabase db push

# Or manually run the SQL in Supabase dashboard
# File: supabase/migrations/20250821120000_jsearch_integration.sql
```

### 4. Deploy Edge Function

```bash
# Deploy the jsearch-jobs function
supabase functions deploy jsearch-jobs

# Set secrets
supabase secrets set RAPIDAPI_KEY=your_key
supabase secrets set RAPIDAPI_HOST=jsearch.p.rapidapi.com
supabase secrets set RAPIDAPI_BASE=https://jsearch.p.rapidapi.com
```

### 5. Use in Your App

```typescript
import { jSearchAPI } from '@/lib/jsearch-api';

// Simple search
const results = await jSearchAPI.quickSearch('React Developer');

// Or use the component
import { JobSearchCard } from '@/components/JobSearchCard';
<JobSearchCard defaultQuery="Frontend Developer" />
```

## 📝 API Usage Examples

### Basic Job Search

```typescript
import { jSearchAPI } from '@/lib/jsearch-api';

const searchJobs = async () => {
  const response = await jSearchAPI.searchJobs({
    query: 'software engineer',
    page: 1,
    num_pages: 1,
    country: 'us',
    date_posted: 'month'
  });

  if (response.success) {
    const jobs = response.data?.data;
    console.log(`Found ${jobs?.length} jobs`);
  }
};
```

### Remote Jobs Only

```typescript
const remoteJobs = await jSearchAPI.searchRemoteJobs('Python Developer');
```

### Entry-Level Jobs

```typescript
const entryLevelJobs = await jSearchAPI.searchEntryLevelJobs('Data Analyst');
```

### Jobs by Location

```typescript
const jobs = await jSearchAPI.searchJobsByLocation(
  'DevOps Engineer', 
  'San Francisco, CA'
);
```

### Get Job Details

```typescript
const details = await jSearchAPI.getJobDetails({
  job_id: 'abc123',
  extended_publisher_details: true
});
```

### Salary Estimates

```typescript
const salaries = await jSearchAPI.getEstimatedSalaries({
  job_title: 'Software Engineer',
  location: 'New York, NY',
  radius: 50
});
```

## 🎨 UI Component Usage

### JobSearchCard Component

```typescript
import { JobSearchCard } from '@/components/JobSearchCard';

// Basic usage
<JobSearchCard />

// With defaults
<JobSearchCard 
  defaultQuery="React Developer"
  defaultLocation="us"
/>
```

### Custom Implementation

```typescript
import { jSearchAPI, formatJobForCard } from '@/lib/jsearch-api';
import type { JobCardData } from '@/lib/jsearch-types';

const MyJobSearch = () => {
  const [jobs, setJobs] = useState<JobCardData[]>([]);

  const handleSearch = async (query: string) => {
    const response = await jSearchAPI.quickSearch(query);
    if (response.success && response.data) {
      setJobs(response.data);
    }
  };

  return (
    <div>
      <input onChange={(e) => handleSearch(e.target.value)} />
      {jobs.map(job => (
        <div key={job.id}>
          <h3>{job.title}</h3>
          <p>{job.company}</p>
          <a href={job.applyLink}>Apply</a>
        </div>
      ))}
    </div>
  );
};
```

## 🔒 Security Features

### API Key Protection

✅ **Keys stored server-side only** - Never exposed to client
- Edge Function acts as secure proxy
- Frontend only calls Supabase function
- RapidAPI key never reaches browser

### Rate Limiting

✅ **Built-in rate limiting** - Prevents quota exhaustion
- Default: 100 requests/hour per endpoint
- Configurable in Edge Function
- Tracked in `api_rate_limits` table

### Caching

✅ **Smart caching** - Reduces API calls & costs
- Cache TTL: 1 hour
- Stored in `jsearch_cache` table
- Automatic cleanup of old entries

### Request Validation

✅ **Input validation** - Prevents abuse
- Query parameter sanitization
- Type checking via TypeScript
- Error handling with fallbacks

## 📊 Database Tables

### jsearch_cache

Stores cached API responses.

```sql
CREATE TABLE jsearch_cache (
  id BIGSERIAL PRIMARY KEY,
  cache_key TEXT UNIQUE NOT NULL,
  response JSONB NOT NULL,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Usage:** Automatic via Edge Function

### api_rate_limits

Tracks API usage to prevent quota exhaustion.

```sql
CREATE TABLE api_rate_limits (
  id BIGSERIAL PRIMARY KEY,
  endpoint TEXT UNIQUE NOT NULL,
  request_count INTEGER DEFAULT 0,
  last_reset TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Query current usage:**
```sql
SELECT * FROM api_rate_limits;
```

### user_saved_jobs

Stores jobs saved by users.

```sql
CREATE TABLE user_saved_jobs (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL,
  job_id TEXT NOT NULL,
  job_data JSONB NOT NULL,
  saved_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  status TEXT DEFAULT 'saved'
);
```

**Save a job:**
```typescript
import { supabase } from '@/integrations/supabase/client';

await supabase.from('user_saved_jobs').insert({
  user_id: user.id,
  job_id: job.job_id,
  job_data: job,
  status: 'saved'
});
```

### user_job_search_history

Tracks user search queries.

```sql
CREATE TABLE user_job_search_history (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL,
  search_query TEXT NOT NULL,
  filters JSONB,
  results_count INTEGER,
  searched_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## 🛠️ Customization

### Adjust Rate Limits

Edit `supabase/functions/jsearch-jobs/index.ts`:

```typescript
const MAX_REQUESTS_PER_HOUR = 200; // Increase for paid tiers
```

### Change Cache TTL

Edit cache validity check:

```typescript
// Current: 1 hour
const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

// Change to 30 minutes
const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
```

### Add Custom Filters

Extend `JobSearchRequest` type in `src/lib/jsearch-types.ts`:

```typescript
export interface JobSearchRequest {
  // ... existing fields
  custom_filter?: string;
}
```

## 🧪 Testing

### Test Edge Function Directly

```bash
curl -X POST https://your-project.supabase.co/functions/v1/jsearch-jobs \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "action": "search",
    "query": "developer",
    "country": "us"
  }'
```

### Test Frontend API

```typescript
import { jSearchAPI } from '@/lib/jsearch-api';

// Run in browser console
jSearchAPI.quickSearch('test query').then(console.log);
```

### Test Component

Navigate to `/job-search` in your app and try a search.

## 📈 Monitoring

### Check Cache Hit Rate

```sql
SELECT 
  COUNT(*) as total_cached,
  COUNT(CASE WHEN last_updated > NOW() - INTERVAL '1 hour' THEN 1 END) as fresh_cache
FROM jsearch_cache;
```

### Monitor API Usage

```sql
SELECT 
  endpoint,
  request_count,
  last_reset
FROM api_rate_limits
ORDER BY last_reset DESC;
```

### View User Search Patterns

```sql
SELECT 
  search_query,
  COUNT(*) as search_count,
  AVG(results_count) as avg_results
FROM user_job_search_history
WHERE searched_at > NOW() - INTERVAL '7 days'
GROUP BY search_query
ORDER BY search_count DESC
LIMIT 10;
```

## 🚨 Troubleshooting

### Error: Rate limit exceeded

**Solution:** Wait 1 hour or increase `MAX_REQUESTS_PER_HOUR`

```sql
-- Reset rate limit manually
DELETE FROM api_rate_limits WHERE endpoint = 'jsearch-search';
```

### Error: API key invalid

**Solution:** Check Supabase secrets

```bash
supabase secrets list
supabase secrets set RAPIDAPI_KEY=your_new_key
```

### Error: No results found

**Solution:** 
1. Check RapidAPI dashboard for quota
2. Verify API key is active
3. Test directly with curl
4. Clear cache and retry

```sql
DELETE FROM jsearch_cache;
```

### Error: CORS issues

**Solution:** Edge Function already handles CORS. If issues persist:

```typescript
// Check corsHeaders in index.ts
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
```

## 📚 Additional Resources

- [RapidAPI JSearch Documentation](https://rapidapi.com/letscrape-6bRBa3QguO5/api/jsearch)
- [Supabase Edge Functions Docs](https://supabase.com/docs/guides/functions)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

## 💡 Best Practices

1. **Always use the frontend API service** - Don't call Edge Function directly
2. **Leverage caching** - Use `refreshCache: false` by default
3. **Handle errors gracefully** - Check `response.success` before accessing data
4. **Monitor usage** - Set up alerts in RapidAPI dashboard
5. **Use type safety** - Leverage TypeScript types for better DX
6. **Test thoroughly** - Especially before production deployment

## 🎯 Common Use Cases

### Build a Job Board

```typescript
import { JobSearchCard } from '@/components/JobSearchCard';

const JobBoard = () => (
  <div>
    <h1>Tech Jobs Board</h1>
    <JobSearchCard defaultQuery="software engineer" />
  </div>
);
```

### Create Job Alerts

```typescript
const createJobAlert = async (query: string, userEmail: string) => {
  const jobs = await jSearchAPI.quickSearch(query);
  
  if (jobs.success && jobs.data && jobs.data.length > 0) {
    // Send email notification
    await sendEmail(userEmail, {
      subject: `New jobs matching "${query}"`,
      jobs: jobs.data
    });
  }
};
```

### Salary Comparison Tool

```typescript
const compareSalaries = async (jobTitle: string, locations: string[]) => {
  const salaryPromises = locations.map(location =>
    jSearchAPI.getEstimatedSalaries({ job_title: jobTitle, location })
  );
  
  const results = await Promise.all(salaryPromises);
  return results.map((r, i) => ({
    location: locations[i],
    salary: r.data?.data[0]?.median_salary
  }));
};
```

---

**Need help?** Open an issue or check the main README.md for more details.


