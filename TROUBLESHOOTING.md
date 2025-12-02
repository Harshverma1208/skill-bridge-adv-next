# 🔧 Resume Parser - Troubleshooting Guide

## Current Status: ✅ Both Servers Running

### Backend Server
- **Status**: ✅ Running
- **Port**: 3001
- **Health**: http://localhost:3001/health

### Frontend Server  
- **Status**: ✅ Running
- **Port**: 8080
- **URL**: http://localhost:8080

---

## ❌ Common Error: "Failed to extract text from PDF file"

### Possible Causes:

#### 1. **PDF is Scanned Image (Not Text-Based)**
**Problem**: The PDF contains scanned images, not actual text  
**Solution**: The PDF must contain selectable text, not just images

**How to Check**:
- Open the PDF in a PDF reader
- Try to select and copy text
- If you can't select text, it's an image-based PDF

**Fix**: Use a text-based resume PDF or convert to DOCX

#### 2. **PDF is Encrypted or Password-Protected**
**Problem**: The PDF file is secured  
**Solution**: Remove password protection before uploading

#### 3. **PDF is Corrupted**
**Problem**: The file is damaged  
**Solution**: Try re-saving or exporting the PDF

#### 4. **PDF Uses Unsupported Encoding**
**Problem**: Some PDFs use non-standard encoding  
**Solution**: Try converting to DOCX or creating a new PDF

---

## 🧪 Test with Sample Files

### Option 1: Use DOCX Instead
DOCX files are more reliable for text extraction. Convert your PDF to DOCX:
- Open PDF in Word
- Save As → Word Document (.docx)
- Upload the DOCX file

### Option 2: Create a Test Resume

I've created a sample test file for you. Here's how to use it:

1. **Use the standalone test page**:
   - Open: `test-resume-upload.html` in your browser
   - This shows backend connection status

2. **Create a simple text file** and save as PDF:
   ```
   John Doe
   john.doe@email.com
   (555) 123-4567
   
   PROFESSIONAL SUMMARY
   Experienced software engineer with 5+ years in web development
   
   SKILLS
   JavaScript, React, Python, Node.js, SQL
   
   EXPERIENCE
   Senior Developer at Tech Corp (2020-Present)
   - Built scalable web applications
   - Led team of 5 developers
   
   EDUCATION
   BS Computer Science - MIT (2015)
   ```

---

## 🔍 Debug Steps

### Step 1: Check Backend Logs
Look at the PowerShell window running the backend server. You should see:
```
📄 Reading PDF file: ...
📦 PDF buffer size: ... bytes
✅ PDF parsed successfully
📝 Extracted text length: ... characters
```

If you see errors, they'll appear there.

### Step 2: Check Frontend Console
1. Open browser DevTools (F12)
2. Go to Console tab
3. Upload a file
4. Look for these logs:
```
📤 Uploading resume to: http://localhost:3001/api/resume/upload
📄 File name: ...
📦 File type: ...
📏 File size: ...
📡 Response status: 200
📊 Parsed result: {...}
```

### Step 3: Test Backend Directly
Use the standalone test page (no authentication required):
```
file:///C:/Users/91986/Downloads/skill-bridge-adv-main/skill-bridge-adv-main/test-resume-upload.html
```

This tests the backend without React, helping isolate the issue.

---

## 💡 Solutions

### Solution 1: Try a Different File Format
1. Save your resume as .DOCX
2. Upload the DOCX file instead
3. DOCX parsing is more reliable

### Solution 2: Simplify Your Resume
If your PDF has complex formatting:
1. Copy all text from PDF
2. Paste into a new Word document
3. Save as simple format
4. Export as PDF
5. Try uploading again

### Solution 3: Use Plain Text PDF
Some PDFs work better than others:
1. Export resume as "text-based PDF" (not image)
2. Avoid PDFs generated from scans
3. Use PDFs created directly from Word/Google Docs

### Solution 4: Check File Size
- Maximum allowed: 5MB
- If larger, compress or reduce images
- Remove unnecessary graphics

---

## 🧪 Testing Different Scenarios

### Test 1: Simple Text File
1. Create a `.txt` file with resume content
2. Convert to PDF using:
   - Microsoft Word
   - Google Docs
   - Online PDF converter
3. Upload and test

### Test 2: Word Document
1. Create resume in Microsoft Word
2. Save as .DOCX
3. Upload directly (no PDF conversion needed)

### Test 3: Google Docs
1. Create resume in Google Docs
2. Download as PDF
3. Upload and test

---

## 📋 Supported File Requirements

### ✅ Supported Formats
- PDF (text-based, not scanned images)
- DOCX (Microsoft Word 2007+)
- DOC (Microsoft Word older format)

### ✅ Requirements
- File size: Maximum 5MB
- Content: Must contain selectable text
- Encoding: Standard UTF-8 or similar
- Not encrypted or password-protected

### ❌ NOT Supported
- Scanned PDF images (unless OCR applied)
- Encrypted/password-protected PDFs
- Image files (JPG, PNG)
- Other formats (RTF, Pages, etc.)

---

## 🔧 Advanced Debugging

### Check if Backend Can Parse PDFs

Run this test:

```powershell
cd server
node -e "const pdf = require('pdf-parse'); const fs = require('fs'); pdf(fs.readFileSync('test.pdf')).then(data => console.log('Text:', data.text.substring(0, 200))).catch(err => console.error('Error:', err.message));"
```

Replace `test.pdf` with your file path.

### Check PDF Structure

```powershell
# Install pdfinfo (if you have it)
pdfinfo yourresume.pdf
```

Look for:
- Pages: Should show number of pages
- Encrypted: Should be "no"

---

## 📱 Browser Compatibility

### Tested Browsers
- ✅ Chrome/Edge (Recommended)
- ✅ Firefox
- ✅ Safari
- ⚠️ Internet Explorer (Not supported)

### Browser Console Errors
If you see CORS errors:
```
Access to fetch at 'http://localhost:3001' from origin 'http://localhost:8080' has been blocked
```

**Solution**: Backend already has CORS enabled. Try:
1. Restart both servers
2. Clear browser cache
3. Try incognito mode

---

## 🚀 Quick Fixes Checklist

- [ ] Backend server is running (check http://localhost:3001/health)
- [ ] Frontend is running (check http://localhost:8080)
- [ ] File is PDF or DOCX
- [ ] File size is under 5MB
- [ ] PDF contains selectable text (not scanned image)
- [ ] PDF is not password-protected
- [ ] Browser console shows no CORS errors
- [ ] Backend terminal shows no errors

---

## 📞 Getting More Help

### Step 1: Check Backend Logs
Look at the terminal window running `node index.js`

### Step 2: Check Frontend Console
Press F12, look at Console tab

### Step 3: Try Test Page
Open `test-resume-upload.html` - isolates backend issues

### Step 4: Try Different File
Use DOCX instead of PDF

### Step 5: Simplify Resume
Remove complex formatting, try simple text-based version

---

## ✅ Success Indicators

When everything works, you'll see:

### In Backend Terminal:
```
📄 Reading PDF file: ...
📦 PDF buffer size: 45234 bytes
✅ PDF parsed successfully
📝 Extracted text length: 1523 characters
✅ Parsed data: Found 12 skills, 3 education entries
🗑️  Cleaned up temporary file
```

### In Browser Console:
```
📤 Uploading resume to: http://localhost:3001/api/resume/upload
📡 Response status: 200
📊 Parsed result: {success: true, data: {...}}
✅ Resume data extracted: {skillsCount: 12, experienceCount: 5, ...}
```

### On Screen:
- Green success banner
- Contact information displayed
- Skills badges shown
- Experience listed
- Education listed

---

## 🎯 Recommended Workflow

1. **Start with DOCX** - Most reliable
2. **Check the test page** - Verifies backend
3. **Look at console logs** - Shows exact errors
4. **Try simple resume** - Eliminates formatting issues
5. **Check both terminals** - Backend and frontend logs

---

**Need more help? Check the backend terminal for detailed error messages!**






