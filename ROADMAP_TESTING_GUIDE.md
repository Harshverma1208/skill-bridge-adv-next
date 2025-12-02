# 🧪 Career Roadmap Testing Guide

## Overview
This guide helps you test the fixed career roadmap generation that now produces 6-7 comprehensive steps instead of just 1.

## 📦 What Was Fixed

### Files Modified
1. **`supabase/functions/generate-roadmap/index.ts`** - Supabase Edge Function
   - Updated AI prompt to explicitly require 6-7 steps
   - Enhanced fallback roadmap from 1 step to 6 comprehensive steps
   - Added detailed progression framework

2. **`src/lib/gemini-api.ts`** - Client-side Gemini API service
   - Updated prompt to require 6-7 steps
   - Added explicit requirements and structure

3. **`ROADMAP_FIX_SUMMARY.md`** - Detailed documentation
4. **`ROADMAP_TESTING_GUIDE.md`** - This testing guide

## 🚀 Deployment Steps

### Option 1: Deploy to Supabase (Recommended)

If you're using Supabase hosted services, you need to redeploy the Edge Function:

```bash
# Navigate to your project directory
cd skill-bridge-adv-main

# Make sure Supabase CLI is installed
# Windows: scoop install supabase
# Mac/Linux: brew install supabase/tap/supabase

# Login to Supabase (if not already logged in)
supabase login

# Link your project (if not already linked)
supabase link --project-ref your-project-ref

# Deploy the updated function
supabase functions deploy generate-roadmap

# Verify deployment
supabase functions list
```

**Important**: The `generate-roadmap` function uses the Gemini API key stored in the function code. If you need to use environment secrets instead:

```bash
# Set the Gemini API key as a secret
supabase secrets set GEMINI_API_KEY=your_gemini_api_key_here

# Then update the function to use: Deno.env.get("GEMINI_API_KEY")
```

### Option 2: Local Development

If you're running Supabase locally:

```bash
# Stop local Supabase (if running)
supabase stop

# Start with the new function code
supabase start

# The function will automatically be available
```

### Option 3: Testing Without Deployment

The client-side code in `src/lib/gemini-api.ts` was also updated, so you can test locally without deploying to Supabase if your app uses the client-side Gemini API directly.

```bash
# Just restart your development server
npm run dev
```

## 🧪 Testing Instructions

### Test 1: Create a Basic Roadmap

1. **Start the application**
   ```bash
   npm run dev
   ```

2. **Navigate to Roadmaps Page**
   - Go to http://localhost:8080 (or your dev port)
   - Sign in if required
   - Click on "Career Roadmaps" in the navigation

3. **Create a new roadmap**
   - Click "Create Roadmap" button
   - Fill in the form:
     ```
     Roadmap Title: "Frontend Developer Career Path"
     Target Role: "Senior React Developer"
     Experience Level: "Intermediate (1-3 years)"
     Timeframe: "6 months"
     Describe Your Goal: "I want to transition from junior to senior React developer by mastering advanced concepts, TypeScript, state management, and building a strong portfolio."
     ```
   - Click "Generate Roadmap"

4. **Verify the results**
   - ✅ Wait for generation to complete (usually 5-15 seconds)
   - ✅ Check that **6-7 steps are displayed** (not just 1)
   - ✅ Each step should have:
     - Clear progressive title (Phase 1, Phase 2, etc.)
     - Detailed description
     - Duration in weeks
     - List of skills to learn
     - Resources with URLs
     - Project suggestions
     - Milestones

### Test 2: Different Experience Levels

Create roadmaps with different experience levels to ensure AI generates appropriate content:

#### Beginner Test
```
Title: "Web Development Journey"
Target Role: "Junior Frontend Developer"
Experience Level: "Beginner (0-1 years)"
Timeframe: "12 months"
Goal: "I'm new to programming and want to become a frontend developer starting from scratch."
```

**Expected**: 6-7 steps starting with HTML/CSS basics, progressing to JavaScript, then frameworks.

#### Advanced Test
```
Title: "Full Stack Architect Path"
Target Role: "Solutions Architect"
Experience Level: "Advanced (3-5 years)"
Timeframe: "12 months"
Goal: "I'm a senior developer wanting to become a solutions architect, focusing on system design and architecture."
```

**Expected**: 6-7 steps focusing on advanced topics like system design, architecture patterns, cloud infrastructure.

### Test 3: Different Timeframes

Test that duration is distributed appropriately:

#### Short Timeframe (3 months)
```
Title: "Quick Skill Boost"
Target Role: "React Developer"
Experience Level: "Intermediate"
Timeframe: "3 months"
Goal: "I know JavaScript basics and want to master React quickly."
```

**Expected**: 6-7 steps with shorter durations (1-2 weeks each)

#### Long Timeframe (24 months)
```
Title: "Career Transformation"
Target Role: "Machine Learning Engineer"
Experience Level: "Beginner"
Timeframe: "24 months"
Goal: "Complete career change from non-tech to ML engineering."
```

**Expected**: 6-7 steps with longer durations and more comprehensive content

### Test 4: Different Target Roles

Test various tech roles:

#### Backend Developer
```
Target Role: "Senior Backend Engineer"
Focus: Backend technologies, databases, APIs
```

#### DevOps Engineer
```
Target Role: "DevOps Engineer"
Focus: CI/CD, containerization, cloud platforms
```

#### Data Scientist
```
Target Role: "Data Scientist"
Focus: Python, statistics, ML algorithms
```

### Test 5: Fallback Scenario

Test what happens when the API fails:

1. **Temporarily break API (optional)**
   - If you want to test the fallback, you can temporarily modify the API key in the Edge Function to an invalid value
   - Or disconnect from internet

2. **Create a roadmap**
   - Follow Test 1 steps

3. **Verify fallback**
   - ✅ Should still receive 6 comprehensive steps
   - ✅ Steps should cover: Foundation, Core Skills, Advanced Concepts, Specialization, Portfolio, Interview Prep
   - ✅ Each step has proper structure

## ✅ Success Criteria Checklist

For each test, verify:

- [ ] **Step Count**: Exactly 6-7 steps are generated
- [ ] **Progressive Content**: Each step builds on the previous
- [ ] **Complete Structure**: Each step includes:
  - [ ] ID (1, 2, 3, etc.)
  - [ ] Title (Phase 1, Phase 2, etc.)
  - [ ] Description
  - [ ] Duration in weeks
  - [ ] Skills to learn (array)
  - [ ] Resources (array with title, type, url)
  - [ ] Projects (array with name, description)
  - [ ] Completed status (false by default)
  - [ ] Milestones (array)
- [ ] **Appropriate Duration**: Total duration_weeks aligns with timeframe
- [ ] **Relevant Content**: Skills and projects match the target role
- [ ] **Quality Resources**: URLs are real and helpful (not just "#")
- [ ] **Realistic Progression**: Content appropriate for experience level

## 🔍 Visual Verification

### In the UI, you should see:

1. **Roadmap List** (Left sidebar)
   - Shows roadmap card with progress
   - Displays total steps count
   - Shows completion percentage

2. **Learning Steps Section** (Main area)
   - Lists all 6-7 steps
   - Each step is clickable to toggle completion
   - Shows step title, description, and duration
   - Displays "Pending" or "Completed" badge

3. **Timeline View** (Bottom)
   - May show "Interactive timeline coming soon" (feature placeholder)

## 🐛 Troubleshooting

### Issue: Still seeing only 1 step

**Check 1: Verify Edge Function is deployed**
```bash
supabase functions list
# Should show "generate-roadmap" in the list
```

**Check 2: Check function logs**
```bash
supabase functions logs generate-roadmap --tail
# Look for errors or warnings
```

**Check 3: Inspect browser console**
- Open DevTools (F12)
- Go to Console tab
- Look for errors when creating roadmap

**Check 4: Check Network tab**
- Open DevTools > Network tab
- Create a roadmap
- Find the "generate-roadmap" request
- Check the response in the Preview/Response tab
- Verify `steps` array has 6-7 items

### Issue: API timeout or errors

**Solution 1: Check Gemini API key**
- Verify the API key in the Edge Function is valid
- Check quota at: https://makersuite.google.com/app/apikey

**Solution 2: Increase timeout**
- The Edge Function has a default timeout
- Check Supabase function settings if needed

**Solution 3: Use fallback**
- The fallback should automatically trigger
- Verify fallback has 6 steps by checking the code

### Issue: Steps have empty content

**Check**: The API might be rate-limited or returning incomplete data
- Check the function logs
- Verify Gemini API quota
- The fallback should provide complete content

## 📊 Testing Different Scenarios Matrix

| Scenario | Experience | Timeframe | Expected Steps | Expected First Step | Expected Last Step |
|----------|-----------|-----------|----------------|-------------------|-------------------|
| Quick Upskill | Intermediate | 3 months | 6-7 | Foundation review | Interview prep |
| Career Start | Beginner | 12 months | 6-7 | Basics & fundamentals | Job search |
| Advanced Track | Advanced | 12 months | 6-7 | Advanced concepts | Leadership/Strategy |
| Career Change | Beginner | 24 months | 6-7 | Complete fundamentals | Senior-level skills |
| Specialization | Expert | 6 months | 6-7 | Deep specialization | Thought leadership |

## 📝 Test Report Template

After testing, document your results:

```markdown
## Test Date: [DATE]

### Test Environment
- Browser: [Chrome/Firefox/Safari/Edge]
- Development/Production: [DEV/PROD]
- Supabase Function Deployed: [YES/NO]

### Test Results

#### Test 1: Basic Roadmap Creation
- Steps Generated: [NUMBER]
- Generation Time: [SECONDS]
- Status: [✅ PASS / ❌ FAIL]
- Notes: [Any observations]

#### Test 2: Different Experience Levels
- Beginner: [✅ PASS / ❌ FAIL]
- Intermediate: [✅ PASS / ❌ FAIL]
- Advanced: [✅ PASS / ❌ FAIL]
- Expert: [✅ PASS / ❌ FAIL]

#### Test 3: Different Timeframes
- 3 months: [✅ PASS / ❌ FAIL]
- 6 months: [✅ PASS / ❌ FAIL]
- 12 months: [✅ PASS / ❌ FAIL]
- 24 months: [✅ PASS / ❌ FAIL]

#### Test 4: Fallback Scenario
- Fallback Triggered: [YES/NO]
- Steps in Fallback: [NUMBER]
- Status: [✅ PASS / ❌ FAIL]

### Issues Found
1. [Issue description if any]
2. [Issue description if any]

### Overall Result
[✅ ALL TESTS PASSED / ⚠️ SOME ISSUES / ❌ MAJOR ISSUES]
```

## 🎯 Next Steps After Testing

1. **If tests pass**:
   - ✅ Mark testing complete
   - Deploy to production
   - Monitor user feedback

2. **If tests fail**:
   - Check deployment steps
   - Review error logs
   - Verify API keys
   - Check browser console
   - Review function code

3. **For production deployment**:
   - Ensure Edge Function is deployed: `supabase functions deploy generate-roadmap`
   - Verify secrets are set: `supabase secrets list`
   - Test in production environment
   - Monitor function logs: `supabase functions logs generate-roadmap`

## 📚 Additional Resources

- **Supabase Functions**: https://supabase.com/docs/guides/functions
- **Gemini API**: https://ai.google.dev/tutorials/get_started_web
- **Main README**: See `README.md` for general setup
- **Fix Summary**: See `ROADMAP_FIX_SUMMARY.md` for technical details
- **Deployment Guide**: See `DEPLOYMENT_GUIDE.md` for production deployment

## 💡 Tips

1. **First-time testing**: Start with Test 1 (basic roadmap) to verify the core functionality
2. **Clear cache**: If you see cached old results, clear browser cache or use incognito mode
3. **Check progress**: The roadmap progress tracking should work - try clicking steps to toggle completion
4. **Multiple roadmaps**: Create several roadmaps to ensure each generates 6-7 steps consistently
5. **Real-world scenarios**: Use realistic goals and roles for more accurate AI-generated content

---

## ✨ Expected User Experience

### Before Fix ❌
- User creates a roadmap
- Only 1 generic step appears
- Limited guidance
- Poor user experience

### After Fix ✅
- User creates a roadmap
- 6-7 comprehensive, progressive steps appear
- Each step has detailed skills, resources, and projects
- Clear learning path from foundation to job search
- Great user experience with actionable content

---

**Questions or Issues?**
- Check the browser console for errors
- Review Supabase function logs
- Verify API keys are valid
- Ensure Edge Function is deployed
- Check `ROADMAP_FIX_SUMMARY.md` for detailed technical information

