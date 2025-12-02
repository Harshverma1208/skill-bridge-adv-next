# Fix Groq API Error 400

## Problem
"Groq API error: 400" means bad request to Groq API.

## Common Causes & Fixes

### 1. ✅ FIXED: Wrong Model Name
**Before**: `llama-3.1-70b-versatile` (deprecated)  
**After**: `llama-3.3-70b-versatile` (latest stable)

### 2. Check API Key Format

Your key should look like:
```
your_groq_api_key_here
```

**Verify in `.env`:**
```env
VITE_GROQ_API_KEY="your_groq_api_key_here"
```

### 3. Test API Key

```bash
curl https://api.groq.com/openai/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your_groq_api_key_here" \
  -d '{
    "model": "llama-3.3-70b-versatile",
    "messages": [{"role": "user", "content": "Say hello"}],
    "max_tokens": 10
  }'
```

### 4. Verify Groq API Status

Go to: https://console.groq.com/

- Check if API key is active
- Check if you have credits/quota
- Check for service status

---

## What I Fixed

### Updated Model Names

**File: `src/services/clientSideParser.ts`**
```typescript
// Before (old model)
model: 'llama-3.1-70b-versatile'

// After (latest stable)
model: 'llama-3.3-70b-versatile'
```

**File: `supabase/functions/parse-resume/index.ts`**
```typescript
// Same fix applied
model: "llama-3.3-70b-versatile"
```

---

## Available Groq Models (Dec 2024)

✅ **Recommended**:
- `llama-3.3-70b-versatile` (Latest, best quality)
- `llama-3.1-8b-instant` (Fastest)
- `mixtral-8x7b-32768` (Large context)

❌ **Deprecated**:
- `llama-3.1-70b-versatile` (Old version)

---

## Alternative: Use Gemini Only

If Groq continues to fail, use Gemini exclusively.

**Your Gemini key is working:**
```env
VITE_GEMINI_API_KEY="your_gemini_api_key_here"
```

The system tries Gemini first, so Groq is just a fallback!

---

## Test After Fix

1. **Restart dev server:**
```bash
# Press Ctrl+C
npm run dev
```

2. **Clear browser cache:**
- Press Ctrl+Shift+R (hard refresh)

3. **Try uploading PDF again**

---

## Expected Flow

```
1. Upload PDF
   ↓
2. Try Gemini API ✅ (Should work!)
   ↓
3. If Gemini fails → Try Groq ✅ (Now fixed!)
   ↓
4. Display results ✅
```

---

## If Still Getting Error

### Check Browser Console (F12):

**Good:**
```
🤖 Parsing with Gemini (client-side)...
✅ Resume parsed successfully
```

**If you see Groq error:**
```
⚠️  Gemini failed, trying Groq: ...
❌ Groq API error: 400
```

**Solutions:**

1. **Get new Groq API key:**
   - Go to: https://console.groq.com/
   - Create new API key
   - Update `.env` file

2. **Or just use Gemini:**
   - Remove `VITE_GROQ_API_KEY` from `.env`
   - System will use Gemini only (it's working fine!)

---

## Quick Test Script

Create `test-groq.html`:

```html
<!DOCTYPE html>
<html>
<body>
<button onclick="test()">Test Groq</button>
<pre id="result"></pre>

<script>
async function test() {
  const result = document.getElementById('result');
  result.textContent = 'Testing...';
  
  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer your_groq_api_key_here',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'user', content: 'Say hello' }],
        max_tokens: 50
      })
    });
    
    const data = await response.json();
    result.textContent = JSON.stringify(data, null, 2);
  } catch (error) {
    result.textContent = 'Error: ' + error.message;
  }
}
</script>
</body>
</html>
```

Open in browser and click "Test Groq" to verify API key works.

---

## Bottom Line

✅ **Model name updated** - should fix 400 error  
✅ **Gemini is working** - your primary parser  
✅ **Groq is fallback** - only used if Gemini fails  

**Refresh browser and try again!** 🚀



