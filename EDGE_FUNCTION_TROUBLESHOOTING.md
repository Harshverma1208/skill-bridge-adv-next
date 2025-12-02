# Edge Function Troubleshooting Guide

## Common Error: "Failed to send a request to the Edge Function"

This error occurs for **5 specific reasons**:

---

## The 5 Actual Reasons

### (A) Edge Function NOT Deployed ❌

**Problem**: You created the folder but didn't deploy it.

**Fix**:
```bash
supabase functions deploy parse-resume
```

**Verify**:
```bash
supabase functions list
# Should show: parse-resume (deployed)
```

---

### (B) Wrong Function Name ❌

**Problem**: Function name in frontend doesn't match folder name exactly.

**Fix**:
- Folder: `supabase/functions/parse-resume/index.ts`
- Frontend: `supabase.functions.invoke("parse-resume", ...)`

❌ **Wrong**: `parseResume`, `parse_resume`, `parse-resumev2`  
✅ **Correct**: `parse-resume`

---

### (C) Wrong Supabase Client Key ❌

**Problem**: Using wrong API key or localhost configuration issue.

**Fix**:
Check `.env` file:
```env
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=eyJhbGc...  # Use anon/public key
```

---

### (D) Edge Functions Not Enabled ❌

**Problem**: Edge Functions disabled in Supabase project (rare, but happens with new accounts).

**Fix**:
1. Go to Supabase Dashboard
2. Settings → Edge Functions
3. Enable if disabled

---

### (E) Function Crashing Before Response ❌

**Problem**: Function throws error and crashes, causing network error in frontend.

**Fix**: Check logs!
```bash
supabase functions logs parse-resume --tail
```

Common causes:
- Missing API key
- PDF parser crash
- Request too large
- Wrong headers
- JSON parse error

---

## Immediate Fix Checklist

### ✅ STEP 1: Deploy the Function

```bash
supabase functions deploy parse-resume
```

If you don't deploy, frontend can't call it!

---

### ✅ STEP 2: Confirm Function Name

**Folder structure**:
```
supabase/functions/parse-resume/index.ts
```

**Frontend call**:
```typescript
supabase.functions.invoke("parse-resume", { ... })
```

Names must match exactly!

---

### ✅ STEP 3: Check Logs (MOST IMPORTANT)

```bash
supabase functions logs parse-resume --tail
```

This shows the REAL error:
- ❌ Missing API key
- ❌ PDF parser crash
- ❌ Request too large
- ❌ Wrong headers
- ❌ JSON parse error

---

### ✅ STEP 4: Fix Request Size Limits

Add to Edge Function:

```typescript
Deno.serve(
  {
    maxRequestBodySize: 20_000_000, // 20 MB
  },
  async (req) => {
    // handler code...
  }
);
```

Without this, large PDF uploads fail instantly.

---

### ✅ STEP 5: Check CORS

Edge Function must include CORS headers:

```typescript
function cors() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
}

// Handle OPTIONS preflight
if (req.method === "OPTIONS") {
  return new Response(null, {
    status: 204,
    headers: cors(),
  });
}
```

---

### ✅ STEP 6: Correct Invocation Format

✅ **Correct**:
```typescript
const formData = new FormData();
formData.append("file", file);

const { data, error } = await supabase.functions.invoke("parse-resume", {
  body: formData
});
```

❌ **Wrong**:
```typescript
// These all break:
invoke("parse-resume", file)
invoke("parse-resume", { file })
invoke("parse-resume", JSON.stringify(formData))
```

---

## Quick Fix Commands

### Deploy Function
```bash
supabase functions deploy parse-resume
```

### View Logs
```bash
supabase functions logs parse-resume --tail
```

### Set API Keys
```bash
supabase secrets set GEMINI_API_KEY=your_key
supabase secrets set GROQ_API_KEY=your_key
```

### Test Locally
```bash
supabase functions serve parse-resume
```

---

## Verification Steps

### 1. Check Deployment
```bash
supabase functions list
```

Expected output:
```
parse-resume    deployed    2024-11-28 12:00:00
```

### 2. Test with cURL
```bash
curl -X POST \
  'https://your-project.supabase.co/functions/v1/parse-resume' \
  -H 'Authorization: Bearer YOUR_ANON_KEY' \
  -F 'file=@test.pdf'
```

### 3. Check Frontend Console
Open browser DevTools → Console

Look for:
- ✅ "📤 Sending resume to Supabase Edge Function..."
- ✅ "✅ Resume parsed successfully"

Or errors:
- ❌ "Failed to send request..."
- ❌ "FunctionsHttpError..."

---

## Common Mistakes

### Mistake 1: Not Deploying
```bash
# You created the file but...
# ❌ Forgot to deploy

# ✅ Always deploy after changes:
supabase functions deploy parse-resume
```

### Mistake 2: Wrong Field Name
```typescript
// ❌ Edge Function expects "file"
formData.append("resume", file);

// ✅ Correct field name
formData.append("file", file);
```

### Mistake 3: Missing CORS
```typescript
// ❌ No CORS headers
return new Response(JSON.stringify(data));

// ✅ With CORS headers
return new Response(JSON.stringify(data), {
  headers: {
    "Access-Control-Allow-Origin": "*",
    "Content-Type": "application/json"
  }
});
```

### Mistake 4: Not Handling OPTIONS
```typescript
// ❌ Missing OPTIONS handler
Deno.serve(async (req) => {
  // Direct to POST handler
});

// ✅ Handle OPTIONS first
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: cors() });
  }
  // Then POST handler
});
```

---

## Error Message Decoder

### "Failed to send a request"
→ Function not deployed OR name mismatch OR CORS issue

### "FunctionsHttpError: Failed to send a request"
→ Function crashed before returning response (check logs!)

### "Invalid API key"
→ Wrong Supabase client key in `.env`

### "Function not found"
→ Not deployed OR wrong function name

### "No file uploaded"
→ Wrong field name (use 'file' not 'resume')

### "Request body too large"
→ Missing `maxRequestBodySize` in Deno.serve()

---

## Success Indicators

When everything works, you should see:

### Backend Logs (via `supabase functions logs`)
```
📥 Parse resume function invoked
📄 Processing file: resume.pdf (245678 bytes)
🔄 Extracting text from PDF...
📄 PDF has 2 pages
✅ PDF text extraction complete: 3456 chars
📝 Extracted 3456 characters from PDF
🤖 Parsing with Gemini...
✅ Gemini response received
✅ Resume parsed successfully
```

### Frontend Console
```
📤 Sending resume to Supabase Edge Function...
   File: resume.pdf (239.92 KB)
✅ Resume parsed successfully
   Parser used: gemini
📊 Parsed sections: {...}
```

---

## Still Not Working?

### Step 1: Check Everything
```bash
# 1. Is function deployed?
supabase functions list

# 2. Are secrets set?
supabase secrets list

# 3. Check logs for errors
supabase functions logs parse-resume --tail

# 4. Test locally
supabase functions serve parse-resume
```

### Step 2: Verify Code
- ✅ Field name is "file"
- ✅ Function name is "parse-resume"
- ✅ CORS headers present
- ✅ OPTIONS handler exists
- ✅ maxRequestBodySize set

### Step 3: Test Minimal Example

Create `test.html`:
```html
<input type="file" id="file" accept=".pdf">
<button onclick="test()">Test</button>

<script type="module">
  import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
  
  const supabase = createClient(
    'YOUR_SUPABASE_URL',
    'YOUR_ANON_KEY'
  );
  
  window.test = async () => {
    const file = document.getElementById('file').files[0];
    const formData = new FormData();
    formData.append('file', file);
    
    const { data, error } = await supabase.functions.invoke('parse-resume', {
      body: formData
    });
    
    console.log({ data, error });
  };
</script>
```

If this works → problem is in your app code  
If this fails → problem is in Edge Function or configuration

---

## Get Help

If still stuck:
1. Run: `supabase functions logs parse-resume --tail`
2. Copy the error message
3. Check which of the 5 reasons applies
4. Fix that specific issue

---

**Remember**: The logs (`supabase functions logs`) show the REAL error 99% of the time!



