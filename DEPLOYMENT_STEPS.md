# Deployment Steps - Resume Parser

## Complete Deployment Guide

Follow these steps to deploy the Supabase-powered resume parser to production.

---

## Prerequisites

- [x] Supabase account
- [x] Supabase CLI installed (`npm install -g supabase`)
- [x] Gemini or Groq API key
- [x] Git repository

---

## Step 1: Setup Supabase Project

### 1.1 Create Project

1. Go to https://app.supabase.com
2. Click "New Project"
3. Fill in details:
   - Name: skill-bridge
   - Database Password: (save this)
   - Region: (choose closest)
4. Wait for project to initialize (~2 minutes)

### 1.2 Get Credentials

From project dashboard, copy:
- **Project URL**: `https://xxx.supabase.co`
- **Anon/Public Key**: `eyJhbGc...`
- **Project Ref**: Found in Settings → General

---

## Step 2: Configure Local Environment

### 2.1 Update .env

```env
# Supabase
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=eyJhbGc...

# LLM (optional - will set in Supabase)
VITE_GEMINI_API_KEY=AIzaSy...
VITE_GROQ_API_KEY=gsk_...
```

### 2.2 Login to Supabase CLI

```bash
supabase login
```

Browser window opens → Allow access

### 2.3 Link Project

```bash
supabase link --project-ref your-project-ref
```

---

## Step 3: Deploy Edge Function

### 3.1 Set Secrets

```bash
# Gemini (recommended)
supabase secrets set GEMINI_API_KEY=AIzaSy...

# OR Groq (alternative)
supabase secrets set GROQ_API_KEY=gsk_...

# OR both (for fallback)
supabase secrets set GEMINI_API_KEY=AIzaSy...
supabase secrets set GROQ_API_KEY=gsk_...
```

### 3.2 Deploy Function

```bash
supabase functions deploy parse-resume
```

**Expected output:**
```
Deploying function parse-resume...
Deployed successfully!
URL: https://xxx.supabase.co/functions/v1/parse-resume
```

### 3.3 Verify Deployment

```bash
# List functions
supabase functions list

# Should show:
# - parse-resume (deployed)
```

---

## Step 4: Test Locally

### 4.1 Start Supabase Locally (Optional)

```bash
supabase start
```

### 4.2 Serve Function Locally (Optional)

```bash
supabase functions serve parse-resume --env-file .env
```

### 4.3 Start Frontend

```bash
npm run dev
```

### 4.4 Test Upload

1. Go to `http://localhost:5173`
2. Sign in
3. Navigate to Resume Check
4. Upload a PDF
5. Verify parsing works

---

## Step 5: Deploy Frontend

### Option A: Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# Follow prompts
# Add environment variables in Vercel dashboard:
#   VITE_SUPABASE_URL
#   VITE_SUPABASE_PUBLISHABLE_KEY
```

### Option B: Netlify

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Build
npm run build

# Deploy
netlify deploy --prod --dir=dist

# Add environment variables in Netlify dashboard
```

### Option C: Any Static Host

```bash
# Build
npm run build

# Upload dist/ folder to:
# - Cloudflare Pages
# - GitHub Pages
# - AWS S3
# - Your hosting provider
```

---

## Step 6: Configure Production Environment

### 6.1 Add Environment Variables

In your hosting dashboard, add:

```
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=eyJhbGc...
```

### 6.2 Set Custom Domain (Optional)

Follow your host's custom domain setup:
- Add DNS records
- Configure SSL
- Update CORS in Supabase if needed

---

## Step 7: Verify Production

### 7.1 Test Production Site

1. Visit your deployed URL
2. Sign in
3. Go to Resume Check
4. Upload test PDF
5. Verify parsing works

### 7.2 Check Function Logs

```bash
supabase functions logs parse-resume --tail
```

Watch for:
- Successful invocations
- No errors
- LLM API responses

---

## Step 8: Monitor & Optimize

### 8.1 Setup Monitoring

1. Supabase Dashboard → Functions
2. View metrics:
   - Invocation count
   - Error rate
   - Response time

### 8.2 Enable Edge Caching (Optional)

If using CDN, configure caching for:
- Static assets: Cache-Control: max-age=31536000
- API calls: No cache (dynamic)

---

## Rollback Plan

If something goes wrong:

### Rollback Function

```bash
# View deployments
supabase functions list-versions parse-resume

# Rollback to previous version
supabase functions deploy parse-resume --version-id previous-id
```

### Rollback Frontend

```bash
# Vercel
vercel rollback

# Netlify
# Use dashboard to rollback
```

---

## Security Checklist

- [x] API keys in Supabase secrets (not in code)
- [x] CORS configured properly
- [x] RLS (Row Level Security) enabled on Supabase tables
- [x] Authentication required for uploads
- [x] File size limits enforced (5MB)
- [x] File type validation (PDF only)
- [x] Environment variables set correctly

---

## Performance Optimization

### Edge Function

```bash
# Set timeout (if needed)
# In supabase/functions/parse-resume/index.ts
# Default: 60 seconds
```

### Frontend

```bash
# Enable compression
# Build with optimization
npm run build

# Verify bundle size
du -sh dist/
```

---

## Cost Estimate (Production)

### Supabase
- **Edge Functions**: 2M free/month → $0.00015 per additional
- **Database**: Free tier → $25/mo for Pro
- **Storage**: Not used → $0

### LLM APIs
- **Gemini**: 60 free req/min → paid after free tier
- **Groq**: 30 free req/min → paid after free tier

**Estimated monthly cost (1000 resumes)**: **$0** (within free tiers)

---

## Troubleshooting Production

### Function not working

```bash
# Check logs
supabase functions logs parse-resume

# Redeploy
supabase functions deploy parse-resume

# Verify secrets
supabase secrets list
```

### Frontend can't connect

1. Check environment variables in host
2. Verify Supabase URL is correct
3. Check CORS settings in Supabase dashboard
4. Clear browser cache

### Slow performance

1. Check function logs for timeouts
2. Verify LLM API rate limits
3. Test with smaller PDF
4. Check network latency

---

## Post-Deployment Checklist

- [x] Function deployed successfully
- [x] Secrets configured
- [x] Frontend deployed
- [x] Environment variables set
- [x] Production test successful
- [x] Logs monitoring setup
- [x] Error tracking configured
- [x] Custom domain (if applicable)
- [x] SSL certificate valid
- [x] Backup plan in place

---

## Maintenance

### Weekly

- Check function logs for errors
- Monitor usage metrics
- Verify API key quotas

### Monthly

- Review costs
- Check for security updates
- Test core functionality
- Update dependencies if needed

---

## Support Resources

- **Supabase Docs**: https://supabase.com/docs
- **Supabase Discord**: https://discord.supabase.com
- **Gemini API**: https://ai.google.dev/docs
- **Groq API**: https://console.groq.com/docs

---

## Quick Reference

```bash
# Login
supabase login

# Link project
supabase link --project-ref xxx

# Set secrets
supabase secrets set GEMINI_API_KEY=xxx

# Deploy function
supabase functions deploy parse-resume

# View logs
supabase functions logs parse-resume --tail

# Test locally
supabase functions serve parse-resume

# Build frontend
npm run build

# Deploy frontend
vercel  # or netlify deploy --prod
```

---

## Success!

Your resume parser is now live in production! 🎉

Users can now:
- Upload PDF resumes
- Get AI-powered parsing
- See beautiful structured output
- All without any backend to maintain!

---

**Congratulations on your deployment!** 🚀



