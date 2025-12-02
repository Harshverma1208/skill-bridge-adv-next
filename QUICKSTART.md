# 🚀 Quick Start Guide - RapidAPI JSearch Integration

## 5-Minute Setup

Follow these steps to get the job search feature running in your Skill Bridge application.

## Step 1: Get Your RapidAPI Key (2 minutes)

1. Visit [RapidAPI JSearch](https://rapidapi.com/letscrape-6bRBa3QguO5/api/jsearch)
2. Click **"Subscribe to Test"**
3. Choose a plan:
   - **Free**: 0 requests/month, $0.00
   - **Basic**: 5,000 requests/month, ~$9.99
   - **Pro**: 25,000 requests/month, ~$29.99
4. Copy your **x-rapidapi-key** from the dashboard

## Step 2: Configure Environment (1 minute)

Add these lines to your `.env` file:

```env
RAPIDAPI_KEY=your_x-rapidapi-key_here
RAPIDAPI_HOST=jsearch.p.rapidapi.com
RAPIDAPI_BASE=https://jsearch.p.rapidapi.com
```

## Step 3: Deploy Database Tables (1 minute)

### Option A: Using Supabase CLI
```bash
supabase db push
```

### Option B: Using Supabase Dashboard
1. Go to your Supabase Dashboard
2. Navigate to **SQL Editor**
3. Copy the contents of `supabase/migrations/20250821120000_jsearch_integration.sql`
4. Paste and click **Run**

## Step 4: Deploy Edge Function (1 minute)

```bash
# Deploy the function
supabase functions deploy jsearch-jobs

# Set the secrets
supabase secrets set RAPIDAPI_KEY=your_actual_key_here
supabase secrets set RAPIDAPI_HOST=jsearch.p.rapidapi.com
supabase secrets set RAPIDAPI_BASE=https://jsearch.p.rapidapi.com
```

## Step 5: Test It! (30 seconds)

### In Browser
1. Start your dev server: `npm run dev`
2. Navigate to: `http://localhost:8080/job-search`
3. Search for "React Developer"
4. See results! 🎉

### Using Postman
1. Import `RapidAPI_JSearch_Collection.postman_collection.json`
2. Update the `supabase_url` and `supabase_anon_key` variables
3. Run the "Search Jobs - Basic" request

## ✅ Verification Checklist

- [ ] `.env` file has RapidAPI credentials
- [ ] Database tables created (check Supabase dashboard)
- [ ] Edge Function deployed (check Supabase Functions page)
- [ ] Secrets set in Supabase
- [ ] Frontend displays job search page at `/job-search`
- [ ] Search returns results

## 🎯 Quick Test Commands

### Test Database
```sql
-- Run in Supabase SQL Editor
SELECT table_name 
FROM information_schema.tables 
WHERE table_name IN ('jsearch_cache', 'api_rate_limits', 'user_saved_jobs');
```

### Test Edge Function
```bash
curl -X POST https://YOUR_PROJECT.supabase.co/functions/v1/jsearch-jobs \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"action":"search","query":"developer","country":"us","page":1}'
```

### Test Frontend
```typescript
// Open browser console on /job-search page
import { jSearchAPI } from '@/lib/jsearch-api';
const result = await jSearchAPI.quickSearch('test');
console.log(result);
```

## 🚨 Troubleshooting

### "Edge Function not found"
- Run: `supabase functions deploy jsearch-jobs`
- Verify in Supabase Dashboard > Edge Functions

### "API key invalid"
- Check secrets: `supabase secrets list`
- Update: `supabase secrets set RAPIDAPI_KEY=your_key`

### "No results found"
- Check RapidAPI quota in dashboard
- Test direct API call with curl
- Clear cache: `DELETE FROM jsearch_cache;`

### Database tables missing
- Run migration: `supabase db push`
- Or manually run SQL from migration file

## 📱 Usage Examples

### Simple Search
```typescript
import { jSearchAPI } from '@/lib/jsearch-api';

const jobs = await jSearchAPI.quickSearch('Software Engineer');
console.log(jobs);
```

### Use the Component
```typescript
import { JobSearchCard } from '@/components/JobSearchCard';

function MyPage() {
  return <JobSearchCard defaultQuery="React Developer" />;
}
```

### Advanced Search
```typescript
const results = await jSearchAPI.searchJobs({
  query: 'frontend developer in san francisco',
  country: 'us',
  remote_jobs_only: true,
  date_posted: 'week',
  page: 1
});

if (results.success) {
  console.log(`Found ${results.data?.data.length} jobs`);
}
```

## 📊 Monitor Your Usage

### Check API Calls
```sql
SELECT * FROM api_rate_limits;
```

### View Cache Stats
```sql
SELECT 
  COUNT(*) as cached_items,
  MIN(last_updated) as oldest_cache,
  MAX(last_updated) as newest_cache
FROM jsearch_cache;
```

### See User Searches
```sql
SELECT 
  search_query,
  COUNT(*) as times_searched
FROM user_job_search_history
GROUP BY search_query
ORDER BY times_searched DESC
LIMIT 10;
```

## 🎨 Customization

### Change Rate Limit
Edit `supabase/functions/jsearch-jobs/index.ts`:
```typescript
const MAX_REQUESTS_PER_HOUR = 200; // Increase for paid tiers
```

### Modify Cache Duration
```typescript
// Change from 1 hour to 30 minutes
const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
```

### Update Default Filters
Edit `src/components/JobSearchCard.tsx`:
```typescript
const [datePosted, setDatePosted] = useState('week'); // or 'today', '3days', 'month'
const [country, setCountry] = useState('us'); // or 'gb', 'ca', etc.
```

## 📚 Need More Help?

- **Full Documentation**: See `README.md`
- **Integration Details**: See `RAPIDAPI_INTEGRATION.md`
- **Implementation Summary**: See `INTEGRATION_SUMMARY.md`
- **API Testing**: Use `RapidAPI_JSearch_Collection.postman_collection.json`

## 🎉 You're All Set!

Your job search integration is now live! Visit `/job-search` in your app to start finding jobs.

### Next Steps:
1. Customize the UI to match your brand
2. Add job saving functionality
3. Implement search alerts
4. Monitor usage and optimize caching

---

**Time to Complete**: ~5 minutes  
**Difficulty**: Easy  
**Support**: Check the docs or open an issue

Happy job hunting! 🚀













