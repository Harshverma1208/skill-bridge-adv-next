# 🚀 Quick Deployment Commands

## ✅ What's Already Done

- ✓ Git initialized
- ✓ All files committed
- ✓ `.env` file excluded from repository (secure!)
- ✓ `.gitignore` configured
- ✓ `vercel.json` created
- ✓ `.env.example` created as template

---

## 📤 STEP 1: Create GitHub Repository

1. Go to: https://github.com/new
2. Repository name: `skill-bridge` (or your choice)
3. Make it **Public** or **Private**
4. **DO NOT** check any initialization options
5. Click "Create repository"

---

## 📤 STEP 2: Push to GitHub

Copy the repository URL from GitHub (looks like: `https://github.com/USERNAME/skill-bridge.git`)

Then run these commands:

```bash
cd "C:\Users\91986\Downloads\skill-bridge-adv-main\skill-bridge-adv-main"

git remote add origin https://github.com/YOUR_USERNAME/skill-bridge.git

git push -u origin main
```

**Replace `YOUR_USERNAME` with your actual GitHub username!**

---

## 🌐 STEP 3: Deploy to Vercel

### Quick Method (Recommended):

1. Visit: https://vercel.com
2. Sign in with GitHub
3. Click **"Add New"** → **"Project"**
4. Select your `skill-bridge` repository
5. Vercel auto-detects Vite settings
6. **Add Environment Variables** (see below)
7. Click **"Deploy"**

### Environment Variables to Add in Vercel:

```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_key
VITE_RAPIDAPI_KEY=your_rapidapi_key
VITE_GEMINI_API_KEY=your_gemini_key
VITE_GROQ_API_KEY=your_groq_key
```

**Copy these values from your local `.env` file!**

---

## 🎉 That's It!

Your app will be live at: `https://your-project-name.vercel.app`

For detailed instructions, see: **GITHUB_VERCEL_DEPLOYMENT.md**

