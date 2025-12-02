# Skill Bridge Advanced - Career Development Platform

A comprehensive career development platform featuring AI-powered skill analysis, resume optimization, personalized learning roadmaps, and real-time job search.

## Project info

**URL**: https://lovable.dev/projects/fcf6bb5f-829a-4a89-b2ac-07564552e325

## 🚀 Features

- **AI-Powered Skills Analysis** - Analyze your skills and get personalized recommendations
- **Resume Analysis & ATS Optimization** - Get detailed feedback on your resume
- **Career Roadmaps** - Generate personalized learning paths
- **Job Market Trends** - Stay updated with real-time market insights
- **Real-Time Job Search** - Search millions of jobs via RapidAPI JSearch integration
- **Tech News Feed** - Stay informed about the latest tech trends
- **Company Insights** - Research companies and prepare for interviews

## 🛠️ Technologies

This project is built with:

- **Frontend**: React 18, TypeScript, Vite
- **UI Components**: shadcn-ui, Tailwind CSS
- **Backend**: Supabase (Database + Edge Functions)
- **AI**: Google Gemini API
- **Job Search**: RapidAPI JSearch API
- **State Management**: React Query
- **Routing**: React Router v6

## 📋 Prerequisites

- Node.js 18+ & npm
- Supabase account (for backend services)
- RapidAPI account with JSearch subscription
- Google Gemini API key

## ⚙️ Environment Setup

Create a `.env` file in the project root with the following variables:

```env
# Supabase Configuration
VITE_SUPABASE_PROJECT_ID=your_project_id
VITE_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
VITE_SUPABASE_URL=your_supabase_url

# Google Gemini API (for AI features)
GEMINI_API_KEY=your_gemini_api_key

# RapidAPI JSearch Configuration (Server-side only)
RAPIDAPI_KEY=your_x-rapidapi-key
RAPIDAPI_HOST=jsearch.p.rapidapi.com
RAPIDAPI_BASE=https://jsearch.p.rapidapi.com
```

### Getting API Keys

#### 1. RapidAPI JSearch Setup

1. Visit [RapidAPI JSearch](https://rapidapi.com/letscrape-6bRBa3QguO5/api/jsearch)
2. Click **Subscribe to Test** and choose a plan (Free tier available)
3. Copy your `x-rapidapi-key` from the dashboard
4. Test the API using the example curl:

```bash
curl --request GET \
  --url 'https://jsearch.p.rapidapi.com/search?query=developer%20jobs%20in%20chicago&page=1&num_pages=1&country=us&date_posted=all' \
  --header 'x-rapidapi-host: jsearch.p.rapidapi.com' \
  --header 'x-rapidapi-key: YOUR_KEY_HERE'
```

#### 2. Supabase Setup

1. Create a project at [Supabase](https://supabase.com)
2. Get your project URL and anon key from Project Settings > API
3. Run the migrations in `supabase/migrations/` to set up tables
4. Deploy the Edge Functions in `supabase/functions/`

#### 3. Gemini API Setup

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Add it to your `.env` file

## 🏃‍♂️ Getting Started

### Local Development

```bash
# Step 1: Clone the repository
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory
cd skill-bridge-adv-main

# Step 3: Install dependencies
npm install

# Step 4: Set up environment variables
# Create .env file with the required credentials (see above)

# Step 5: Start the development server
npm run dev
```

The app will be available at `http://localhost:8080`

### Deploying Supabase Functions

```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Link your project
supabase link --project-ref your-project-id

# Deploy all functions
supabase functions deploy

# Deploy specific function (e.g., jsearch-jobs)
supabase functions deploy jsearch-jobs

# Set environment variables for functions
supabase secrets set RAPIDAPI_KEY=your_key
supabase secrets set RAPIDAPI_HOST=jsearch.p.rapidapi.com
supabase secrets set RAPIDAPI_BASE=https://jsearch.p.rapidapi.com
supabase secrets set GEMINI_API_KEY=your_gemini_key
```

## 📚 RapidAPI JSearch Integration

### Overview

The job search feature is powered by RapidAPI's JSearch API, providing access to millions of real-time job postings worldwide.

### Architecture

```
Frontend (React)
    ↓
Frontend API Service (src/lib/jsearch-api.ts)
    ↓
Supabase Edge Function (supabase/functions/jsearch-jobs/)
    ↓
RapidAPI JSearch
```

**Security Features:**
- API keys stored server-side only (never exposed to client)
- Request caching (1-hour TTL) to reduce API calls
- Rate limiting to prevent quota exhaustion
- Exponential backoff for failed requests

### API Endpoints

The `jsearch-jobs` Edge Function supports three actions:

#### 1. Job Search

```typescript
import { jSearchAPI } from '@/lib/jsearch-api';

const response = await jSearchAPI.searchJobs({
  query: 'Frontend Developer in San Francisco',
  page: 1,
  num_pages: 1,
  country: 'us',
  date_posted: 'month',
  remote_jobs_only: false
});
```

#### 2. Job Details

```typescript
const response = await jSearchAPI.getJobDetails({
  job_id: 'abc123',
  extended_publisher_details: true
});
```

#### 3. Salary Estimates

```typescript
const response = await jSearchAPI.getEstimatedSalaries({
  job_title: 'Software Engineer',
  location: 'San Francisco, CA',
  radius: 100
});
```

### Helper Functions

```typescript
// Quick search with defaults
await jSearchAPI.quickSearch('React Developer', 1);

// Search remote jobs only
await jSearchAPI.searchRemoteJobs('Python Developer');

// Search entry-level positions
await jSearchAPI.searchEntryLevelJobs('Data Analyst');

// Search by location
await jSearchAPI.searchJobsByLocation('DevOps Engineer', 'New York, NY');
```

### Database Tables

The integration creates several tables:

- `jsearch_cache` - Caches API responses (1-hour TTL)
- `api_rate_limits` - Tracks API usage per endpoint
- `user_saved_jobs` - Stores jobs saved by users
- `user_job_search_history` - Tracks search queries

### Usage Example

```typescript
import { JobSearchCard } from '@/components/JobSearchCard';

// Use the pre-built component
<JobSearchCard 
  defaultQuery="Software Engineer" 
  defaultLocation="us" 
/>
```

Or use the API directly:

```typescript
import { jSearchAPI } from '@/lib/jsearch-api';

const searchJobs = async () => {
  const response = await jSearchAPI.searchJobs({
    query: 'full stack developer',
    country: 'us',
    date_posted: 'week',
    page: 1
  });

  if (response.success) {
    console.log('Jobs:', response.data?.data);
  } else {
    console.error('Error:', response.error);
  }
};
```

## 🔒 Security Best Practices

1. **Never commit API keys** to version control
2. **Use environment variables** for all sensitive data
3. **Rotate keys regularly** on RapidAPI dashboard
4. **Monitor usage** to detect anomalies
5. **Set up billing alerts** to avoid unexpected charges
6. **Use RLS policies** on Supabase tables

## 📊 Monitoring & Observability

### Rate Limiting

The integration includes built-in rate limiting (default: 100 requests/hour). Adjust in:

```typescript
// supabase/functions/jsearch-jobs/index.ts
const MAX_REQUESTS_PER_HOUR = 100; // Adjust based on your RapidAPI tier
```

### Caching

Cache TTL is set to 1 hour. To manually clear cache:

```sql
-- Clear all cache
DELETE FROM jsearch_cache;

-- Clear old cache (older than 24 hours)
SELECT cleanup_old_jsearch_cache();
```

### API Usage Tracking

Monitor your usage in the RapidAPI dashboard and via the `api_rate_limits` table.

## 🧪 Testing

Test the RapidAPI integration:

```bash
# Test from command line
curl --request GET \
  --url 'https://your-supabase-url.functions.supabase.co/jsearch-jobs' \
  --header 'Authorization: Bearer YOUR_ANON_KEY' \
  --header 'Content-Type: application/json' \
  --data '{
    "action": "search",
    "query": "developer jobs",
    "page": 1,
    "country": "us"
  }'
```

Or use the test page in your app at `/job-search`.

## 🚀 Deployment

### Deploy to Vercel/Netlify

```bash
# Build for production
npm run build

# Preview the build
npm run preview
```

Set environment variables in your deployment platform:
- `VITE_SUPABASE_*` variables (client-side)
- Deploy Supabase functions separately
- Set secrets in Supabase for `RAPIDAPI_KEY`, etc.

## 📖 API Documentation

### Available Endpoints

| Endpoint | Description | Rate Limit |
|----------|-------------|------------|
| `/search` | Search for jobs | 100/hour |
| `/job-details` | Get detailed job info | 100/hour |
| `/estimated-salary` | Get salary estimates | 100/hour |

### Query Parameters

See [JSearch API Documentation](https://rapidapi.com/letscrape-6bRBa3QguO5/api/jsearch) for full parameter reference.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For issues or questions:
- Check the [RapidAPI JSearch Documentation](https://rapidapi.com/letscrape-6bRBa3QguO5/api/jsearch)
- Review Supabase Edge Functions [Documentation](https://supabase.com/docs/guides/functions)
- Open an issue in this repository

## 🎯 Roadmap

- [ ] Add job application tracking
- [ ] Implement saved search alerts
- [ ] Add salary comparison tools
- [ ] Integrate company reviews
- [ ] Add interview preparation resources

---

Built with ❤️ using React, Supabase, and RapidAPI
