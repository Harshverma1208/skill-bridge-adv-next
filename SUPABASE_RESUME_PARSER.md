# Supabase Resume Parser - Complete Guide

## Overview

The Resume Parser now runs **entirely on Supabase Edge Functions** - no Express backend required! This provides a serverless, scalable solution for AI-powered resume parsing.

### 🎯 Key Benefits

✅ **No Backend Server Needed** - Runs on Supabase infrastructure  
✅ **Serverless & Scalable** - Automatic scaling with demand  
✅ **Gemini + Groq Support** - Automatic fallback between AI providers  
✅ **Production Ready** - Deploy anywhere with zero backend maintenance  
✅ **Client-Side PDF Preview** - Instant visual feedback  
✅ **Dynamic UI** - Each resume produces unique structured output

---

## Architecture

```
┌─────────────────────────────────────────┐
│           FRONTEND (React)              │
│  ┌───────────────────────────────────┐  │
│  │  ResumeCheck.tsx                  │  │
│  │  - Upload PDF                     │  │
│  │  - Preview PDF                    │  │
│  │  - Call Supabase Function         │  │
│  └──────────┬────────────────────────┘  │
│             │                            │
│  ┌──────────▼────────────────────────┐  │
│  │  resumeParser.ts (Service)        │  │
│  │  - parseResumeWithLLM()           │  │
│  └──────────┬────────────────────────┘  │
│             │                            │
│  ┌──────────▼────────────────────────┐  │
│  │  ResumeParsedView.tsx             │  │
│  │  - Dynamic sections               │  │
│  │  - 8+ data types                  │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
             │
             │ Supabase Client
             ▼
┌─────────────────────────────────────────┐
│      SUPABASE EDGE FUNCTION             │
│  ┌───────────────────────────────────┐  │
│  │  parse-resume/index.ts            │  │
│  │  - Extract PDF text               │  │
│  │  - Call Gemini API                │  │
│  │  - Fallback to Groq               │  │
│  │  - Validate & return JSON         │  │
│  └──────────┬───────────┬────────────┘  │
└─────────────┼───────────┼───────────────┘
              │           │
     ┌────────▼──────┐ ┌─▼─────────┐
     │  Gemini API   │ │ Groq API  │
     │  (Primary)    │ │ (Backup)  │
     └───────────────┘ └───────────┘
```

---

## Setup Guide

### Step 1: Configure Environment Variables

Add to your `.env` file:

```env
# Supabase Configuration (Required)
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key

# LLM API Keys (At least ONE required)
GEMINI_API_KEY=your_gemini_key
VITE_GEMINI_API_KEY=your_gemini_key

# OR use Groq
GROQ_API_KEY=your_groq_key
VITE_GROQ_API_KEY=your_groq_key
```

### Step 2: Deploy Edge Function

```bash
# Login to Supabase
supabase login

# Link your project
supabase link --project-ref your-project-ref

# Deploy the parse-resume function
supabase functions deploy parse-resume

# Set environment variables in Supabase
supabase secrets set GEMINI_API_KEY=your_key_here
supabase secrets set GROQ_API_KEY=your_key_here
```

### Step 3: Test Locally (Optional)

```bash
# Start Supabase locally
supabase start

# Serve function locally
supabase functions serve parse-resume --env-file .env

# Frontend will connect to local function
npm run dev
```

### Step 4: Start Frontend

```bash
npm run dev
```

Navigate to `/resume-check` and upload a PDF!

---

## How It Works

### 1. User Upload Flow

1. User uploads PDF file on Resume Check page
2. Frontend creates blob URL for instant preview
3. File sent to Supabase Edge Function via `supabase.functions.invoke()`

### 2. Edge Function Processing

```typescript
// Simplified flow
1. Receive PDF file (multipart/form-data)
2. Extract text from PDF buffer
3. Try Gemini API with structured prompt
4. If Gemini fails, fallback to Groq
5. Validate JSON structure
6. Return parsed data + metadata
```

### 3. Frontend Display

1. Receive structured JSON
2. ResumeParsedView dynamically renders sections
3. Only shows sections with data
4. Beautiful card-based UI with icons

---

## Extracted Data Structure

```typescript
{
  summary: string,
  personal_info: {
    name, email, phone, location, linkedin, portfolio
  },
  education: [
    { degree, institution, year, gpa, achievements[] }
  ],
  experience: [
    { role, company, duration, location, 
      responsibilities[], achievements[] }
  ],
  skills: {
    technical[], soft[], languages[], tools[]
  },
  projects: [
    { name, description, technologies[], 
      link, highlights[] }
  ],
  certifications: [
    { name, issuer, date, expires, credential_id }
  ],
  achievements: [
    { title, description, date }
  ],
  _meta: {
    parser: 'gemini' | 'groq',
    parsed_at: ISO timestamp
  }
}
```

---

## Edge Function API

### Endpoint

```
POST https://[your-project].supabase.co/functions/v1/parse-resume
```

### Request

**Headers:**
```
Authorization: Bearer [anon-key]
Content-Type: multipart/form-data
```

**Body:**
```typescript
FormData {
  resume: File (PDF, max 5MB)
}
```

### Response

**Success (200):**
```json
{
  "success": true,
  "message": "Resume parsed successfully",
  "data": {
    "summary": "...",
    "personal_info": {...},
    "education": [...],
    "experience": [...],
    "skills": {...},
    "projects": [...],
    "certifications": [...],
    "achievements": [...],
    "_meta": {
      "parser": "gemini",
      "parsed_at": "2024-11-28T..."
    }
  }
}
```

**Error (500):**
```json
{
  "success": false,
  "error": "Error message",
  "message": "Failed to parse resume..."
}
```

---

## Environment Variables

### Frontend (.env in root)

```env
# Supabase (Required)
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=eyJhbGc...

# LLM Keys (for Edge Function - optional if set in Supabase)
VITE_GEMINI_API_KEY=AIzaSy...
VITE_GROQ_API_KEY=gsk_...
```

### Supabase Secrets (via CLI)

```bash
# Set secrets for Edge Function
supabase secrets set GEMINI_API_KEY=your_key
supabase secrets set GROQ_API_KEY=your_key

# List current secrets
supabase secrets list
```

---

## Deployment

### Deploy to Production

```bash
# Deploy Edge Function
supabase functions deploy parse-resume

# Verify deployment
supabase functions list
```

### Deploy Frontend

```bash
# Build frontend
npm run build

# Deploy to Vercel/Netlify/any host
# No backend configuration needed!
```

---

## Testing

### Test Edge Function

```bash
# Using curl
curl -X POST \
  'https://[project].supabase.co/functions/v1/parse-resume' \
  -H 'Authorization: Bearer [anon-key]' \
  -F 'resume=@test-resume.pdf'
```

### Test from Frontend

1. Go to `/resume-check`
2. Upload a PDF
3. Check browser console for logs
4. Verify structured output displays

---

## Troubleshooting

### "No LLM API keys configured"

**Cause:** Edge Function can't find Gemini or Groq keys

**Solution:**
```bash
supabase secrets set GEMINI_API_KEY=your_key
supabase functions deploy parse-resume
```

### "Failed to extract text from PDF"

**Cause:** PDF is image-based or corrupted

**Solution:** 
- Use text-based PDF (not scanned)
- Try OCR tool to convert scanned PDF
- Ensure PDF is not password-protected

### "Supabase function error"

**Cause:** Function not deployed or timeout

**Solution:**
```bash
# Redeploy function
supabase functions deploy parse-resume

# Check logs
supabase functions logs parse-resume
```

### Frontend can't connect

**Cause:** Supabase credentials incorrect

**Solution:**
- Verify `VITE_SUPABASE_URL` in `.env`
- Verify `VITE_SUPABASE_PUBLISHABLE_KEY`
- Check Supabase dashboard for correct values

---

## Performance

### Typical Metrics

- **Upload → Parse**: 4-10 seconds
- **PDF Text Extraction**: ~1 second
- **LLM Processing**: 3-8 seconds
- **UI Render**: <100ms

### Limits

- **File Size**: 5MB max
- **Function Timeout**: 60 seconds
- **Gemini Free**: 60 requests/min
- **Groq Free**: 30 requests/min

---

## Cost Estimate

### Supabase

- Edge Functions: **2M free executions/month**
- Database: Free tier sufficient
- Storage: Not used for resume parsing

### LLM APIs

- **Gemini**: Free tier → 60 requests/min
- **Groq**: Free tier → 30 requests/min

**Estimated cost for 1000 resumes/month**: $0 (free tier)

---

## Security

✅ **Authentication Required** - User must be signed in  
✅ **File Type Validation** - PDF only  
✅ **Size Limits** - Max 5MB  
✅ **API Keys Secure** - Stored in Supabase secrets  
✅ **No File Storage** - Processed in memory only  
✅ **CORS Configured** - Proper origin handling

---

## Migration from Express

If you previously had Express backend:

### What Changed

❌ **Removed:**
- Express server (`server/` folder for resume parsing)
- Backend health checks
- "Backend not running" warnings
- npm start for parsing

✅ **Added:**
- Supabase Edge Function
- Serverless architecture
- Zero maintenance backend

### Migration Steps

1. Deploy Edge Function (see Step 2 above)
2. Update `.env` with Supabase credentials
3. Remove Express server start commands
4. Test resume upload flow

---

## Files Structure

### Edge Function

```
supabase/functions/parse-resume/
└── index.ts          # Main function (PDF → LLM → JSON)
```

### Frontend

```
src/
├── components/
│   └── ResumeParsedView.tsx    # Dynamic UI
├── pages/
│   └── ResumeCheck.tsx          # Main page
└── services/
    └── resumeParser.ts          # Supabase client
```

---

## Benefits Over Express

| Feature | Express | Supabase |
|---------|---------|----------|
| **Deployment** | Requires server | Serverless |
| **Scaling** | Manual | Automatic |
| **Maintenance** | Updates needed | Zero maintenance |
| **Cost** | Server hosting | Free tier |
| **CORS** | Manual config | Built-in |
| **Logs** | Manual setup | Built-in dashboard |

---

## Future Enhancements

Potential improvements:

- [ ] OCR support for scanned PDFs
- [ ] DOCX file support
- [ ] Batch processing
- [ ] Resume comparison with job descriptions
- [ ] ATS score calculation
- [ ] Resume optimization suggestions

---

## Support & Resources

- [Supabase Edge Functions Docs](https://supabase.com/docs/guides/functions)
- [Gemini API Docs](https://ai.google.dev/docs)
- [Groq API Docs](https://console.groq.com/docs)

---

## Quick Commands Reference

```bash
# Deploy function
supabase functions deploy parse-resume

# View logs
supabase functions logs parse-resume --tail

# Set secrets
supabase secrets set GEMINI_API_KEY=xxx

# Test locally
supabase functions serve parse-resume

# Start frontend
npm run dev
```

---

**✨ Enjoy your serverless, AI-powered resume parser!**



