# Resume Parser - README

## 🎯 Overview

**AI-Powered Resume Parser** running entirely on **Supabase Edge Functions**. No backend server required!

Upload a PDF resume → AI extracts structured data → Beautiful dynamic UI displays results.

---

## ✨ Features

- **Serverless Architecture** - Runs on Supabase (zero backend maintenance)
- **AI-Powered** - Gemini or Groq LLM for intelligent parsing
- **8+ Data Sections** - Complete resume analysis
- **Dynamic UI** - Each resume produces unique output
- **PDF Preview** - Instant visual feedback
- **Production Ready** - Deploy anywhere, auto-scales

---

## 🚀 Quick Start

### 1. Get LLM API Key (1 min)

**Gemini** (recommended): https://makersuite.google.com/app/apikey  
**OR Groq** (alternative): https://console.groq.com/

### 2. Configure & Deploy (1 min)

```bash
# Set API key in Supabase
supabase secrets set GEMINI_API_KEY=your_key

# Deploy edge function
supabase functions deploy parse-resume
```

### 3. Start App (30 sec)

```bash
npm run dev
```

### 4. Test (30 sec)

1. Go to Resume Check page
2. Upload PDF
3. See magic! ✨

---

## 📊 What Gets Extracted

```
✅ Professional Summary
✅ Personal Info (name, email, phone, location, links)
✅ Skills (Technical, Soft, Tools, Languages)
✅ Work Experience (roles, companies, achievements)
✅ Education (degrees, GPA, achievements)
✅ Projects (description, tech stack, highlights)
✅ Certifications (issuer, dates, credentials)
✅ Achievements & Awards
```

---

## 🏗️ Architecture

```
Frontend (React)
    ↓
Supabase Edge Function
    ↓
Gemini/Groq AI
    ↓
Structured JSON
    ↓
Dynamic UI
```

**No Express backend needed!**

---

## 📁 Key Files

```
supabase/functions/parse-resume/
  └── index.ts                    # Edge function (PDF → AI → JSON)

src/
  ├── components/
  │   └── ResumeParsedView.tsx    # Dynamic UI
  ├── pages/
  │   └── ResumeCheck.tsx         # Main page
  └── services/
      └── resumeParser.ts         # Supabase client
```

---

## ⚙️ Configuration

### Environment Variables (.env)

```env
# Supabase (Required)
VITE_SUPABASE_URL=your_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_key

# LLM (Optional - prefer Supabase secrets)
VITE_GEMINI_API_KEY=your_key
VITE_GROQ_API_KEY=your_key
```

### Supabase Secrets

```bash
supabase secrets set GEMINI_API_KEY=your_key
supabase secrets set GROQ_API_KEY=your_key
```

---

## 🧪 Testing

### Local Testing

```bash
# Serve function locally
supabase functions serve parse-resume

# Start frontend
npm run dev
```

### View Logs

```bash
supabase functions logs parse-resume --tail
```

---

## 🚢 Deployment

### Deploy Edge Function

```bash
supabase functions deploy parse-resume
```

### Deploy Frontend

```bash
npm run build
# Deploy to Vercel/Netlify/any host
```

**No backend configuration needed!**

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| "No LLM API keys" | `supabase secrets set GEMINI_API_KEY=xxx` |
| "Function not found" | `supabase functions deploy parse-resume` |
| "PDF not parsing" | Ensure PDF is text-based, not scanned |
| "Supabase error" | Check credentials in `.env` |

---

## 📈 Performance

- **Parse Time**: 3-8 seconds
- **File Limit**: 5MB max
- **Free Tier**: 2M function calls/month
- **Cost**: $0 for typical usage

---

## 💡 Benefits

| Feature | Benefit |
|---------|---------|
| **Serverless** | No server to manage |
| **Auto-Scale** | Handles any traffic |
| **Cost-Efficient** | Free tier generous |
| **Fast Deploy** | 30 seconds |
| **Secure** | API keys in secrets |
| **Global** | Edge network speed |

---

## 📚 Documentation

- **Quick Start**: `RESUME_PARSER_QUICKSTART.md`
- **Complete Guide**: `SUPABASE_RESUME_PARSER.md`
- **Migration Info**: `MIGRATION_COMPLETE.md`

---

## 🛠️ Tech Stack

- **Frontend**: React + TypeScript + Vite
- **Backend**: Supabase Edge Functions (Deno)
- **AI**: Google Gemini + Groq Llama
- **PDF**: pdfjs-dist (client) + text extraction (server)
- **UI**: Tailwind CSS + shadcn/ui

---

## 📋 Requirements

- Node.js 18+
- Supabase account
- Gemini or Groq API key

---

## 🎨 UI Preview

```
┌─────────────────────────────────────┐
│  📄 Upload PDF                      │
│  ┌──────────────────────────────┐  │
│  │  [PDF Preview]               │  │
│  └──────────────────────────────┘  │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│  🤖 AI Parsed by: Gemini           │
│                                     │
│  📝 Professional Summary            │
│  👤 Personal Information            │
│  💼 Work Experience                 │
│  🎓 Education                       │
│  💻 Skills & Expertise              │
│  📁 Projects                        │
│  🏆 Certifications                  │
│  ⭐ Achievements                    │
└─────────────────────────────────────┘
```

---

## 🤝 Support

Need help?
1. Check troubleshooting section
2. Read complete documentation
3. View function logs
4. Test locally

---

## 📝 License

Part of SkillBridge project

---

## 🎉 That's It!

**No backend, no hassle, just AI-powered resume parsing!**

For detailed setup, see `RESUME_PARSER_QUICKSTART.md`

---

**Built with ❤️ using Supabase + Gemini/Groq**



