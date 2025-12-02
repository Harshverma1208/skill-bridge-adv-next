# 🚀 Quick Deploy - Roadmap Fix (6-7 Steps)

## What This Fixes
Career roadmaps now generate **6-7 comprehensive steps** instead of just 1.

## 📦 Files Changed
- ✅ `supabase/functions/generate-roadmap/index.ts`
- ✅ `src/lib/gemini-api.ts`

---

## 🏃 Quick Deploy (Choose One)

### Option 1: Deploy to Supabase (Production)

```bash
# 1. Navigate to project
cd skill-bridge-adv-main

# 2. Deploy the Edge Function
supabase functions deploy generate-roadmap

# 3. Restart your app (if needed)
npm run dev
```

**That's it!** ✅

---

### Option 2: Local Development Only

```bash
# 1. Navigate to project
cd skill-bridge-adv-main

# 2. Restart Supabase local (if using local Supabase)
supabase stop
supabase start

# 3. Restart dev server
npm run dev
```

**Done!** ✅

---

### Option 3: Frontend Only (No Supabase)

```bash
# Just restart your development server
npm run dev
```

The client-side code is already updated. ✅

---

## ✅ Quick Test

1. **Open your app**: http://localhost:8080
2. **Go to**: Career Roadmaps page
3. **Click**: "Create Roadmap"
4. **Fill in**:
   - Title: "Frontend Path"
   - Role: "React Developer"
   - Experience: "Intermediate"
   - Timeframe: "6 months"
   - Goal: "Master React and TypeScript"
5. **Click**: "Generate Roadmap"
6. **Verify**: You should see **6-7 steps** (not 1)

---

## 🎯 Expected Result

### Before ❌
```
✗ Only 1 step generated
✗ "Phase 1: Getting Started"
✗ Limited content
```

### After ✅
```
✓ 6-7 comprehensive steps
✓ Phase 1: Foundation & Prerequisites
✓ Phase 2: Core Skills Development
✓ Phase 3: Advanced Concepts & Tools
✓ Phase 4: Specialization & Best Practices
✓ Phase 5: Real-World Projects & Portfolio
✓ Phase 6: Interview Preparation & Job Search
✓ (Phase 7: Continuous Learning - optional)
```

---

## 🐛 If It Doesn't Work

### Check 1: Verify deployment
```bash
supabase functions list
# Should show "generate-roadmap"
```

### Check 2: Check browser console
- Press F12
- Look for errors
- Check Network tab for API response

### Check 3: Check function logs
```bash
supabase functions logs generate-roadmap --tail
```

### Check 4: Verify fallback
Even if API fails, you should get 6 steps from the fallback.

---

## 📝 More Info

- **Detailed docs**: `ROADMAP_FIX_SUMMARY.md`
- **Testing guide**: `ROADMAP_TESTING_GUIDE.md`
- **General setup**: `README.md`

---

## 💡 Pro Tips

1. Clear browser cache if you see old data
2. Use incognito mode for fresh testing
3. Try different experience levels and roles
4. Check that all 6-7 steps have proper content

---

**Need help?** Check the troubleshooting section in `ROADMAP_TESTING_GUIDE.md`

