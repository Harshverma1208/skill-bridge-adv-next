# 🚀 Deploy Edge Function - REQUIRED STEP

## ⚠️ CRITICAL: You Must Deploy First!

The error "Failed to send a request to the Edge Function" happens because **the function isn't deployed yet**.

---

## Quick Fix (3 Steps)

### Step 1: Login to Supabase CLI

```bash
npx supabase login
```

A browser window will open → Click "Allow Access"

---

### Step 2: Link Your Project

```bash
npx supabase link --project-ref uyxjaehdoivsewqmuzke
```

This connects to your Supabase project.

---

### Step 3: Deploy the Function

```bash
npx supabase functions deploy parse-resume
```

**Expected Output:**
```
Deploying function parse-resume...
Deployed successfully!
Function URL: https://uyxjaehdoivsewqmuzke.supabase.co/functions/v1/parse-resume
```

---

## Set API Keys (Required)

```bash
npx supabase secrets set GEMINI_API_KEY="your_gemini_api_key_here"
npx supabase secrets set GROQ_API_KEY="your_groq_api_key_here"
```

---

## Verify Deployment

```bash
npx supabase functions list
```

Should show:
```
parse-resume    deployed    2024-11-28 ...
```

---

## If You Don't Have Supabase CLI

### Option 1: Install Supabase CLI

```bash
npm install -g supabase
```

Then run the 3 steps above.

---

### Option 2: Use Supabase Dashboard

1. Go to: https://supabase.com/dashboard/project/uyxjaehdoivsewqmuzke
2. Click "Edge Functions" in sidebar
3. Click "Deploy new function"
4. Name: `parse-resume`
5. Copy-paste the code from `supabase/functions/parse-resume/index.ts`
6. Click "Deploy"
7. Go to "Settings" → Add secrets:
   - GEMINI_API_KEY
   - GROQ_API_KEY

---

## Test After Deployment

```bash
# Test with curl
curl -X POST https://uyxjaehdoivsewqmuzke.supabase.co/functions/v1/parse-resume \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5eGphZWhkb2l2c2V3cW11emtlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUwOTU4NDksImV4cCI6MjA3MDY3MTg0OX0.Yh6He9XxGbZQ54Gjm-U3_p5eAKdGckOUdFKWRL4ZR4c" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@test.pdf"
```

---

## Then Test in UI

1. Refresh the page: http://localhost:8080
2. Go to Resume Check
3. Upload a PDF
4. It should work now! ✅



