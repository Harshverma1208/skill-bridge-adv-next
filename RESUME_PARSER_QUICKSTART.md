# 🚀 Resume Parser - Quick Start

## Get Started in 3 Minutes (No Backend!)

### Step 1: Get API Keys (1 minute)

Choose **ONE** (or both for fallback):

#### Gemini (Recommended)
Visit: https://makersuite.google.com/app/apikey
Click "Create API Key" → Copy

#### Groq (Alternative)
Visit: https://console.groq.com/
Sign up → Get API Key → Copy

---

### Step 2: Configure Supabase Secrets (1 minute)

```bash
# Set your LLM API key in Supabase
supabase secrets set GEMINI_API_KEY=paste_your_key_here

# OR use Groq
supabase secrets set GROQ_API_KEY=paste_your_key_here
```

---

### Step 3: Deploy Edge Function (30 seconds)

```bash
supabase functions deploy parse-resume
```

---

### Step 4: Start Frontend (30 seconds)

```bash
npm run dev
```

---

### Step 5: Test It! ✨

1. Go to: `http://localhost:5173`
2. Sign in
3. Navigate to **Resume Check** page
4. Upload PDF resume
5. Watch AI parse it instantly!

---

## That's It - No Backend Server Needed! 🎉

---

## What You Get

✨ **Serverless** - Runs on Supabase infrastructure  
✨ **Zero Maintenance** - No backend to manage  
✨ **Auto-Scaling** - Handles any traffic  
✨ **AI-Powered** - Gemini or Groq parsing  
✨ **8+ Sections** - Complete structured data  
✨ **Dynamic UI** - Each resume is unique  

---

## Troubleshooting

### "No LLM API keys configured"
```bash
supabase secrets set GEMINI_API_KEY=your_key
supabase functions deploy parse-resume
```

### "Cannot find Supabase credentials"
Add to `.env`:
```env
VITE_SUPABASE_URL=your_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_key
```

### "Function not found"
```bash
supabase functions deploy parse-resume
```

---

## Need More Help?

📖 See `SUPABASE_RESUME_PARSER.md` for complete documentation

---

**Happy Parsing! 🎯**



