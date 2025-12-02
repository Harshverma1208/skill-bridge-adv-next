# 🚀 Deployment Guide - RapidAPI JSearch Integration

## Prerequisites Checklist

Before deploying, ensure you have:

- [ ] RapidAPI account with JSearch subscription
- [ ] Supabase project created
- [ ] Node.js 18+ installed
- [ ] Git repository set up

## Step 1: Get Your RapidAPI Key

1. **Subscribe to JSearch API**
   - Visit: https://rapidapi.com/letscrape-6bRBa3QguO5/api/jsearch
   - Click "Subscribe to Test"
   - Choose a plan (Free tier available for testing)
   - Copy your `x-rapidapi-key`

2. **Test Your Key**
   ```bash
   curl --request GET \
     --url 'https://jsearch.p.rapidapi.com/search?query=developer&page=1&num_pages=1&country=us' \
     --header 'x-rapidapi-host: jsearch.p.rapidapi.com' \
     --header 'x-rapidapi-key: YOUR_KEY_HERE'
   ```

## Step 2: Set Up Supabase

### A. Install Supabase CLI

**Windows (PowerShell):**
```powershell
scoop install supabase
```

Or download from: https://github.com/supabase/cli/releases

**Mac/Linux:**
```bash
brew install supabase/tap/supabase
```

### B. Login to Supabase
```bash
supabase login
```

### C. Link Your Project
```bash
cd skill-bridge-adv-main
supabase link --project-ref your-project-ref
```

Find your project ref in Supabase Dashboard > Settings > General

## Step 3: Deploy Database Migration

```bash
# Run the migration to create tables
supabase db push
```

This creates:
- `jsearch_cache` - API response cache
- `api_rate_limits` - Usage tracking
- `user_saved_jobs` - Save jobs feature
- `user_job_search_history` - Search history

**Verify tables created:**
```sql
-- Run in Supabase SQL Editor
SELECT table_name 
FROM information_schema.tables 
WHERE table_name IN (
  'jsearch_cache', 
  'api_rate_limits', 
  'user_saved_jobs', 
  'user_job_search_history'
);
```

## Step 4: Deploy Edge Function

### A. Deploy the Function
```bash
supabase functions deploy jsearch-jobs
```

### B. Set Environment Secrets
```bash
supabase secrets set RAPIDAPI_KEY=your_rapidapi_key_here
supabase secrets set RAPIDAPI_HOST=jsearch.p.rapidapi.com
supabase secrets set RAPIDAPI_BASE=https://jsearch.p.rapidapi.com
supabase secrets set GEMINI_API_KEY=your_gemini_key
```

### C. Verify Secrets
```bash
supabase secrets list
```

## Step 5: Test the Integration

### A. Test from Browser

1. Start dev server: `npm run dev`
2. Navigate to: `http://localhost:8080/api-test`
3. Click "Run API Tests"
4. All tests should pass ✅

### B. Test Edge Function Directly

```bash
curl -X POST https://YOUR_PROJECT.supabase.co/functions/v1/jsearch-jobs \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "action": "search",
    "query": "software engineer",
    "country": "us",
    "page": 1
  }'
```

Replace:
- `YOUR_PROJECT` with your Supabase project ref
- `YOUR_ANON_KEY` with your anon key (Dashboard > Settings > API)

### C. Expected Response

```json
{
  "status": "OK",
  "request_id": "...",
  "data": [
    {
      "job_id": "...",
      "job_title": "Software Engineer",
      "employer_name": "...",
      "job_city": "...",
      "job_apply_link": "...",
      ...
    }
  ]
}
```

## Step 6: Verify Database Caching

```sql
-- Check cache is working
SELECT 
  COUNT(*) as cached_items,
  MAX(last_updated) as last_cached
FROM jsearch_cache;

-- Check API usage
SELECT * FROM api_rate_limits;
```

## Step 7: Deploy Frontend

### Option A: Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

**Set environment variables in Vercel:**
- Go to Project > Settings > Environment Variables
- Add all `VITE_*` variables from `.env`
- Note: Server-side secrets stay in Supabase

### Option B: Netlify

```bash
# Install Netlify CLI
npm i -g netlify-cli

# Deploy
netlify deploy --prod
```

**Set environment variables in Netlify:**
- Go to Site settings > Environment variables
- Add all `VITE_*` variables

### Option C: Manual Build

```bash
npm run build
# Upload dist/ folder to your hosting provider
```

## Common Deployment Issues

### Issue 1: "Edge Function not found"

**Solution:**
```bash
# Redeploy the function
supabase functions deploy jsearch-jobs

# Check it exists
supabase functions list
```

### Issue 2: "API key invalid"

**Solution:**
```bash
# Verify secrets
supabase secrets list

# Reset the key
supabase secrets set RAPIDAPI_KEY=new_key
```

### Issue 3: "No results found"

**Causes:**
- RapidAPI quota exceeded
- Invalid API key
- Network issues

**Solutions:**
1. Check quota in RapidAPI dashboard
2. Verify key is active
3. Test with curl directly
4. Check Supabase function logs:
   ```bash
   supabase functions logs jsearch-jobs
   ```

### Issue 4: CORS errors

**Solution:**
The Edge Function handles CORS. If issues persist:
1. Check function is deployed correctly
2. Verify Supabase URL is correct in `.env`
3. Clear browser cache

### Issue 5: "Rate limit exceeded"

**Solution:**
```sql
-- Reset rate limits
DELETE FROM api_rate_limits WHERE endpoint = 'jsearch-search';
```

Or adjust limits in `supabase/functions/jsearch-jobs/index.ts`

## Monitoring & Maintenance

### Check API Usage

**RapidAPI Dashboard:**
- Visit: https://rapidapi.com/developer/dashboard
- Monitor requests, quota, errors

**Database Queries:**
```sql
-- Daily usage
SELECT 
  DATE(last_reset) as date,
  SUM(request_count) as total_requests
FROM api_rate_limits
WHERE last_reset > NOW() - INTERVAL '7 days'
GROUP BY DATE(last_reset);

-- Cache effectiveness
SELECT 
  COUNT(*) as total_cached,
  COUNT(CASE WHEN last_updated > NOW() - INTERVAL '1 hour' THEN 1 END) as fresh_cache,
  ROUND(100.0 * COUNT(CASE WHEN last_updated > NOW() - INTERVAL '1 hour' THEN 1 END) / COUNT(*), 2) as cache_hit_rate
FROM jsearch_cache;

-- Popular searches
SELECT 
  search_query,
  COUNT(*) as times_searched,
  MAX(searched_at) as last_searched
FROM user_job_search_history
GROUP BY search_query
ORDER BY times_searched DESC
LIMIT 10;
```

### Set Up Alerts

1. **RapidAPI Alerts:**
   - Go to RapidAPI Dashboard
   - Set quota warnings at 80%, 90%

2. **Supabase Monitoring:**
   - Dashboard > Reports
   - Monitor function invocations
   - Check error rates

3. **Custom Alerts:**
   - Use Supabase webhooks
   - Set up email notifications for errors

## Scaling Considerations

### Increase Rate Limits

Edit `supabase/functions/jsearch-jobs/index.ts`:
```typescript
const MAX_REQUESTS_PER_HOUR = 500; // Adjust based on your tier
```

Redeploy:
```bash
supabase functions deploy jsearch-jobs
```

### Optimize Caching

**Increase cache TTL:**
```typescript
// Change from 1 hour to 6 hours
const sixHoursAgo = new Date(Date.now() - 6 * 60 * 60 * 1000);
```

**Clean old cache:**
```sql
-- Run daily
DELETE FROM jsearch_cache 
WHERE last_updated < NOW() - INTERVAL '24 hours';
```

### Upgrade RapidAPI Tier

If hitting limits:
1. Visit RapidAPI dashboard
2. Upgrade to higher tier
3. Update rate limits in code
4. Redeploy function

## Production Checklist

Before going live:

- [ ] All tests passing in `/api-test`
- [ ] Edge Function deployed and accessible
- [ ] Secrets set correctly
- [ ] Database tables created
- [ ] RapidAPI quota sufficient for traffic
- [ ] Monitoring set up
- [ ] Error handling tested
- [ ] Cache working correctly
- [ ] Rate limits configured
- [ ] Frontend deployed
- [ ] Environment variables set
- [ ] HTTPS enabled
- [ ] Backup plan for API failures

## Security Checklist

- [ ] API keys in Supabase secrets (not in frontend)
- [ ] RLS policies enabled on user tables
- [ ] CORS configured correctly
- [ ] Input validation in place
- [ ] Error messages don't expose secrets
- [ ] Rate limiting active
- [ ] HTTPS only
- [ ] Regular key rotation scheduled

## Rollback Plan

If deployment fails:

1. **Revert Edge Function:**
   ```bash
   # Deploy previous version
   git checkout previous-version
   supabase functions deploy jsearch-jobs
   ```

2. **Revert Database:**
   ```bash
   # Restore from backup
   supabase db dump > backup.sql
   ```

3. **Disable Feature:**
   - Remove route from `App.tsx`
   - Hide navigation link

## Support & Resources

- **Documentation**: See `README.md`, `RAPIDAPI_INTEGRATION.md`
- **API Reference**: https://rapidapi.com/letscrape-6bRBa3QguO5/api/jsearch
- **Supabase Docs**: https://supabase.com/docs
- **Testing**: Use `RapidAPI_JSearch_Collection.postman_collection.json`

## Next Steps After Deployment

1. **Monitor for 24 hours**
   - Watch error rates
   - Check cache hit rates
   - Monitor API quota

2. **Optimize based on usage**
   - Adjust cache TTL
   - Update rate limits
   - Add popular search presets

3. **Enhance features**
   - Add job saving
   - Implement search alerts
   - Create salary comparison

4. **Collect feedback**
   - Monitor user behavior
   - Track search patterns
   - Gather user feedback

---

**Deployment Complete!** 🎉

Your RapidAPI JSearch integration is now live. Users can search millions of jobs at `/job-search`.













