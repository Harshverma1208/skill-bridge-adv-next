# 🚀 GitHub & Vercel Deployment Guide

This guide will walk you through deploying SkillBridge to GitHub and Vercel.

## ✅ Prerequisites Completed

- ✓ Git repository initialized
- ✓ Initial commit created
- ✓ `.gitignore` configured to exclude `.env` files
- ✓ `.env.example` created as a template

## 📋 Step 1: Create GitHub Repository

1. **Go to GitHub** and sign in to your account
   - Visit: https://github.com

2. **Create a new repository**
   - Click the "+" icon in the top right corner
   - Select "New repository"
   - Repository name: `skill-bridge` (or your preferred name)
   - Description: "SkillBridge - AI-powered career development platform"
   - Choose: **Public** or **Private** (your choice)
   - **DO NOT** initialize with README, .gitignore, or license (we already have these)
   - Click "Create repository"

3. **Copy the repository URL** that GitHub provides (it will look like):
   ```
   https://github.com/YOUR_USERNAME/skill-bridge.git
   ```

## 📤 Step 2: Push Code to GitHub

Run these commands in your terminal:

```bash
# Add GitHub as remote origin
git remote add origin https://github.com/YOUR_USERNAME/skill-bridge.git

# Push code to GitHub
git branch -M main
git push -u origin main
```

**Replace `YOUR_USERNAME` with your actual GitHub username!**

Your code is now on GitHub! 🎉

---

## 🌐 Step 3: Deploy to Vercel

### A. Sign Up / Log In to Vercel

1. Visit: https://vercel.com
2. Click "Sign Up" or "Log In"
3. **Sign in with GitHub** (recommended for easy integration)

### B. Import Your Project

1. Once logged in, click **"Add New"** → **"Project"**
2. Vercel will show your GitHub repositories
3. Find `skill-bridge` and click **"Import"**

### C. Configure Your Project

#### Framework Preset:
- Vercel should auto-detect: **Vite**

#### Build Settings:
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`

#### Root Directory:
- Leave as default (`.`)

### D. Add Environment Variables

**IMPORTANT:** You MUST add these environment variables in Vercel:

Click on **"Environment Variables"** and add the following:

| Name | Value | Where to Get It |
|------|-------|----------------|
| `VITE_SUPABASE_URL` | Your Supabase project URL | Supabase Dashboard → Settings → API |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anon/public key | Supabase Dashboard → Settings → API |
| `VITE_RAPIDAPI_KEY` | Your RapidAPI key | RapidAPI Dashboard |
| `VITE_GEMINI_API_KEY` | Your Google Gemini API key | Google AI Studio |
| `VITE_GROQ_API_KEY` | Your Groq API key | Groq Console |

**How to add each variable:**
1. Enter the **Name** (e.g., `VITE_SUPABASE_URL`)
2. Enter the **Value** (your actual API key/URL)
3. Select environments: **Production**, **Preview**, and **Development**
4. Click **"Add"**

### E. Deploy!

1. After adding all environment variables, click **"Deploy"**
2. Vercel will:
   - Install dependencies
   - Build your project
   - Deploy to a production URL

3. Wait for deployment to complete (usually 2-3 minutes)

4. Once done, you'll get a URL like:
   ```
   https://skill-bridge-abc123.vercel.app
   ```

🎉 **Your app is now live!**

---

## 🔄 Step 4: Automatic Deployments

Every time you push to GitHub, Vercel will automatically:
- Build your project
- Deploy the new version
- Provide preview URLs for pull requests

### To update your app:

```bash
# Make your changes
git add .
git commit -m "Your commit message"
git push
```

Vercel will automatically deploy the changes!

---

## 🖥️ Backend Server Deployment (Optional)

The Express backend (`/server` folder) needs separate hosting. Options:

### Option 1: Deploy Backend to Render.com

1. Visit: https://render.com
2. Sign up/log in with GitHub
3. Click "New +" → "Web Service"
4. Connect your GitHub repository
5. Configure:
   - **Name**: `skill-bridge-backend`
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment**: Node
6. Add environment variables (if needed for your backend)
7. Click "Create Web Service"

### Option 2: Deploy Backend to Railway.app

1. Visit: https://railway.app
2. Sign up with GitHub
3. Click "New Project" → "Deploy from GitHub repo"
4. Select your repository
5. Configure:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
6. Add environment variables
7. Deploy!

### Update Frontend with Backend URL

Once your backend is deployed, update your environment variables in Vercel:

```
VITE_API_BASE_URL=https://your-backend-url.onrender.com
```

---

## 🔒 Security Checklist

✅ `.env` file is NOT committed (verified)
✅ `.env.example` is committed (for reference)
✅ `.gitignore` includes `.env` patterns
✅ All API keys are stored in Vercel environment variables
✅ Sensitive data never exposed in code

---

## 🐛 Troubleshooting

### Build Fails on Vercel

**Issue**: Build errors during deployment

**Solution**:
1. Check build logs in Vercel dashboard
2. Ensure all dependencies are in `package.json`
3. Test build locally: `npm run build`

### Environment Variables Not Working

**Issue**: API calls fail with 401/403 errors

**Solution**:
1. Verify all environment variables are added in Vercel
2. Ensure variable names start with `VITE_` (for Vite projects)
3. Redeploy after adding variables

### 404 Errors on Refresh

**Issue**: Page refresh shows 404 error

**Solution**: The `vercel.json` file already handles this with proper routing configuration.

---

## 📚 Useful Links

- **Vercel Documentation**: https://vercel.com/docs
- **Vercel CLI**: https://vercel.com/docs/cli
- **Supabase Docs**: https://supabase.com/docs
- **Vite Deployment**: https://vitejs.dev/guide/static-deploy.html

---

## 🎯 Quick Commands Reference

```bash
# Check current remote
git remote -v

# Add remote (if not added)
git remote add origin https://github.com/YOUR_USERNAME/skill-bridge.git

# Push changes
git push origin main

# Pull latest changes
git pull origin main

# Check git status
git status

# View commit history
git log --oneline
```

---

## ✅ Deployment Complete!

Your SkillBridge application is now:
- ✅ Version controlled with Git
- ✅ Hosted on GitHub
- ✅ Deployed on Vercel
- ✅ Environment variables secured
- ✅ Automatic deployments configured

**Next Steps:**
1. Share your live URL with users
2. Set up custom domain (optional)
3. Configure analytics (optional)
4. Set up monitoring (optional)

Happy coding! 🚀

