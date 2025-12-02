# 🧪 Testing Scenarios for Roadmap Generation System

## Quick Start

```bash
# Start the development server
npm run dev

# Navigate to: http://localhost:5173/roadmaps
```

---

## ✅ Test Scenario 1: Happy Path - Create Roadmap

### Steps:
1. Navigate to `/roadmaps` page
2. Click **"Create Roadmap"** button in top-right
3. Fill in the form:
   ```
   Goal: "Become a Full-Stack JavaScript Developer"
   Current Level: "Beginner"
   Time Available: "3" hours
   Learning Mode: "Project-based"
   Deadline: (Leave empty)
   ```
4. Click **"Generate Roadmap with GROQ AI"**

### Expected Results:
- ✅ Modal shows loading state with spinner
- ✅ "AI is crafting your personalized roadmap..." message appears
- ✅ After 10-30 seconds, modal closes
- ✅ Toast appears: "Roadmap Created! 🎉"
- ✅ New roadmap appears in left sidebar
- ✅ Roadmap is automatically selected
- ✅ 8-10 steps displayed on right side
- ✅ Each step shows: number, title, description, duration
- ✅ Progress bar shows 0%

---

## ✅ Test Scenario 2: Mark Steps Complete

### Steps:
1. In the roadmap details view
2. Click the **checkbox** on "Step 1"
3. Wait for update
4. Click "Show Details" to expand step

### Expected Results:
- ✅ Checkbox becomes checked ✓
- ✅ Step card gets green border
- ✅ Title shows strike-through
- ✅ Badge changes to "Completed" with green background
- ✅ Progress bar updates (e.g., 0% → 12.5%)
- ✅ Toast appears: "Step Completed! 🎉 Progress: 12.5%"
- ✅ Sidebar roadmap card shows updated progress
- ✅ "X of Y steps completed" counter updates

### Expanded Details Should Show:
- ✅ Skills to Learn (badges)
- ✅ Learning Resources (clickable links)
- ✅ Projects to Build (card with description)
- ✅ Milestones (bulleted list)

---

## ✅ Test Scenario 3: Unmark Step

### Steps:
1. Click the checkbox on a completed step

### Expected Results:
- ✅ Checkbox becomes unchecked
- ✅ Green border removed
- ✅ Strike-through removed
- ✅ Badge changes back to "Pending"
- ✅ Progress bar decreases
- ✅ Toast: "Step Marked as Pending"
- ✅ All changes saved to database

---

## ✅ Test Scenario 4: Multiple Steps Completion

### Steps:
1. Mark steps 1, 2, 3 as complete
2. Observe progress bar

### Expected Results:
- ✅ Progress bar shows: 30% (3/10) or 37.5% (3/8)
- ✅ Each step updates independently
- ✅ No UI lag or flickering
- ✅ All updates saved to database
- ✅ Sidebar shows correct progress

---

## ✅ Test Scenario 5: Create Roadmap with Deadline

### Steps:
1. Click "Create Roadmap"
2. Fill form:
   ```
   Goal: "Learn Machine Learning"
   Current Level: "Intermediate"
   Time Available: "4"
   Learning Mode: "Structured"
   Deadline: "2025-12-31"
   ```
3. Submit

### Expected Results:
- ✅ Roadmap generated considering deadline
- ✅ Steps may have tighter durations
- ✅ Roadmap saved with all fields
- ✅ Displays properly in UI

---

## ✅ Test Scenario 6: Validation Errors

### Steps:
1. Click "Create Roadmap"
2. Leave "Goal" field empty
3. Click submit

### Expected Results:
- ✅ Browser validation prevents submit
- ✅ "Please fill out this field" message

### Steps (continued):
1. Fill "Goal"
2. Leave "Current Level" empty
3. Click submit

### Expected Results:
- ✅ Custom error message appears
- ✅ Form doesn't submit

---

## ✅ Test Scenario 7: GROQ API Failure (Simulated)

### Steps:
1. Temporarily edit `.env`:
   ```
   VITE_GROQ_API_KEY=invalid_key_for_testing
   ```
2. Restart dev server: `npm run dev`
3. Try creating a roadmap

### Expected Results:
- ✅ Loading state shown
- ✅ After API failure, toast appears: "AI Generation Failed"
- ✅ Fallback roadmap generated
- ✅ 8 generic steps displayed
- ✅ Roadmap still saved to database
- ✅ User can still use the roadmap

### Cleanup:
1. Restore correct API key in `.env`
2. Restart server

---

## ✅ Test Scenario 8: Resource Link Clicks

### Steps:
1. Expand a step with resources
2. Click on a resource link

### Expected Results:
- ✅ Link opens in new tab
- ✅ External link icon shows on hover
- ✅ Link has proper styling (hover effect)

---

## ✅ Test Scenario 9: Multiple Roadmaps

### Steps:
1. Create 3 different roadmaps:
   - "Learn React"
   - "Master Python"
   - "Data Science Roadmap"
2. Select each from sidebar

### Expected Results:
- ✅ All 3 appear in sidebar
- ✅ Each shows correct progress
- ✅ Clicking switches between them
- ✅ Selected roadmap has highlight/border
- ✅ Steps update correctly for each
- ✅ No data mixing between roadmaps

---

## ✅ Test Scenario 10: Responsive Design

### Steps:
1. Open DevTools (F12)
2. Toggle device toolbar (mobile view)
3. Test on different sizes:
   - iPhone SE (375px)
   - iPad (768px)
   - Desktop (1920px)

### Expected Results:
- ✅ Layout adapts to screen size
- ✅ Sidebar stacks on mobile
- ✅ Step cards remain readable
- ✅ Buttons accessible
- ✅ No horizontal scroll
- ✅ Touch targets large enough
- ✅ Text doesn't overflow

---

## ✅ Test Scenario 11: Long Roadmap (10 Steps)

### Steps:
1. Create roadmap with goal requiring many steps:
   ```
   Goal: "Become a Senior Software Engineer with expertise in 
          Frontend, Backend, DevOps, Cloud, Security, and Team Leadership"
   ```

### Expected Results:
- ✅ 10 steps generated
- ✅ Progress increments by 10% per step
- ✅ Scrolling works properly
- ✅ All steps accessible
- ✅ Performance remains good

---

## ✅ Test Scenario 12: Database Persistence

### Steps:
1. Create a roadmap
2. Mark 2 steps complete
3. **Refresh the page** (F5)
4. Navigate back to `/roadmaps`

### Expected Results:
- ✅ Roadmap still appears
- ✅ 2 steps still marked complete
- ✅ Progress bar shows correct percentage
- ✅ All data preserved

---

## ✅ Test Scenario 13: Authentication Check

### Steps:
1. Sign out of the application
2. Try to navigate to `/roadmaps`

### Expected Results:
- ✅ Redirected to `/auth` page
- ✅ Toast: "Authentication Required"
- ✅ After signing in, can access roadmaps

---

## ✅ Test Scenario 14: Concurrent Updates

### Steps:
1. Open roadmap in two browser tabs
2. In Tab 1: Mark Step 1 complete
3. In Tab 2: Refresh and check

### Expected Results:
- ✅ Tab 2 shows Step 1 as completed
- ✅ Progress matches Tab 1
- ✅ No data conflicts

---

## ✅ Test Scenario 15: Edge Case - Very Short Goal

### Steps:
1. Create roadmap:
   ```
   Goal: "Learn Git"
   Current Level: "Beginner"
   Time: "1"
   Mode: "Self-paced"
   ```

### Expected Results:
- ✅ Still generates 8-10 steps
- ✅ Steps are concise but actionable
- ✅ Appropriate for short goal
- ✅ Durations adjusted accordingly

---

## ✅ Test Scenario 16: Performance Test

### Steps:
1. Create 5 roadmaps
2. Each with 10 steps
3. Mark various steps complete across all
4. Switch between roadmaps rapidly

### Expected Results:
- ✅ No lag or stuttering
- ✅ Updates are instant
- ✅ No memory leaks
- ✅ Smooth animations
- ✅ Database queries remain fast

---

## 🐛 Potential Issues to Check

### Issue 1: Steps Array Empty
**Symptom:** Roadmap created but no steps show  
**Check:** Browser console for errors  
**Fix:** Check GROQ API response format

### Issue 2: Progress Not Updating
**Symptom:** Checkbox toggles but progress bar doesn't change  
**Check:** Network tab for failed PUT requests  
**Fix:** Verify Supabase connection

### Issue 3: Modal Won't Close
**Symptom:** After generation, modal stays open  
**Check:** Console for JavaScript errors  
**Fix:** Verify `onRoadmapCreated` callback

### Issue 4: Resources Not Clickable
**Symptom:** Resource links don't work  
**Check:** Inspect elements for proper `href`  
**Fix:** Verify URL format in GROQ response

---

## 📊 Performance Benchmarks

| Action | Expected Time |
|--------|---------------|
| Form submission | < 100ms |
| GROQ generation | 10-30 seconds |
| Database save | < 1 second |
| Step toggle | < 500ms |
| Progress update | Instant |
| Page load | < 2 seconds |
| Roadmap switch | Instant |

---

## ✅ Accessibility Testing

### Keyboard Navigation:
- [ ] Tab through form fields
- [ ] Enter to submit form
- [ ] Space to toggle checkboxes
- [ ] Escape to close modal

### Screen Reader:
- [ ] Form labels read correctly
- [ ] Step statuses announced
- [ ] Progress updates announced
- [ ] Error messages accessible

---

## 🎯 Acceptance Criteria Summary

**All must pass:**
- ✅ Form accepts all 5 inputs
- ✅ GROQ generates 8-10 steps
- ✅ Steps saved to Supabase
- ✅ Progress tracking works
- ✅ Checkboxes toggle status
- ✅ UI updates in real-time
- ✅ Error handling functional
- ✅ Responsive on all devices
- ✅ Data persists after refresh
- ✅ Authentication enforced

---

## 🚀 Deployment Testing

Before deploying to production:

1. **Environment Variables:**
   - [ ] GROQ API key set
   - [ ] Supabase URL set
   - [ ] Supabase key set

2. **Database:**
   - [ ] Migration run successfully
   - [ ] RLS policies active
   - [ ] Indexes created

3. **Build:**
   - [ ] `npm run build` succeeds
   - [ ] No TypeScript errors
   - [ ] No linter warnings
   - [ ] Bundle size acceptable

4. **Production Test:**
   - [ ] Create roadmap works
   - [ ] Progress tracking works
   - [ ] All features functional

---

## 📝 Test Report Template

```
Test Date: ___________
Tester: ___________
Environment: Dev / Staging / Prod

| Scenario | Status | Notes |
|----------|--------|-------|
| Happy Path | ✅/❌ | |
| Mark Complete | ✅/❌ | |
| Multiple Steps | ✅/❌ | |
| Validation | ✅/❌ | |
| API Failure | ✅/❌ | |
| Responsive | ✅/❌ | |
| Persistence | ✅/❌ | |

Overall Status: PASS / FAIL
```

---

**Testing Complete? Proceed to deployment! 🚀**



