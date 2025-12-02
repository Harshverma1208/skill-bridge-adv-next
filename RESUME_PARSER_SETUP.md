# LLM-Powered Resume Parser - Setup Guide

## Overview

This project now includes a **complete LLM-powered Resume Parsing System** that extracts structured data from PDF resumes using Google Gemini or Groq Llama AI models.

### Features

✅ **AI-Powered Parsing** - Uses Google Gemini or Groq for intelligent data extraction  
✅ **Automatic Fallback** - Falls back to Groq if Gemini fails  
✅ **Dynamic UI** - Every resume produces different results based on content  
✅ **Comprehensive Extraction** - Extracts:
- Personal Information
- Professional Summary
- Work Experience
- Education
- Skills (Technical, Soft, Tools, Languages)
- Projects
- Certifications
- Achievements

✅ **Clean Architecture** - Modular, component-based design  
✅ **Error Handling** - Robust error handling and loading states  
✅ **PDF Preview** - Shows PDF preview alongside parsed results

---

## Architecture

### Backend Components

```
server/
├── services/
│   └── llmParser.js          # LLM integration service (Gemini/Groq)
└── routes/
    └── resume.js             # Resume parsing endpoints
```

### Frontend Components

```
src/
├── components/
│   ├── ResumeParsedView.tsx  # NEW: Dynamic results display
│   ├── PdfUpload.tsx          # File upload component
│   └── PdfViewer.tsx          # PDF preview component
├── pages/
│   └── ResumeCheck.tsx        # UPDATED: Main resume page
└── services/
    └── resumeParser.ts        # Frontend API service
```

---

## Setup Instructions

### 1. Environment Variables

Add the following to your `.env` file in the **root directory**:

```env
# LLM API Keys (at least one required)
GEMINI_API_KEY=your_gemini_api_key_here
VITE_GEMINI_API_KEY=your_gemini_api_key_here

GROQ_API_KEY=your_groq_api_key_here
VITE_GROQ_API_KEY=your_groq_api_key_here

# Backend Server
VITE_EXPRESS_API_URL=http://localhost:3001
PORT=3001
NODE_ENV=development
```

### 2. Get API Keys

#### Gemini API (Recommended)
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create an API key
3. Add to `.env` as `GEMINI_API_KEY`

#### Groq API (Alternative/Fallback)
1. Go to [Groq Console](https://console.groq.com/)
2. Create an account and get API key
3. Add to `.env` as `GROQ_API_KEY`

> **Note**: The system uses Gemini by default. If Gemini fails or is not configured, it automatically falls back to Groq.

### 3. Backend Setup

```bash
# Navigate to server directory
cd server

# Install dependencies (if not already installed)
npm install

# Start the Express server
npm start
```

The server will start on `http://localhost:3001`

### 4. Frontend Setup

```bash
# From project root
npm install

# Start the Vite dev server
npm run dev
```

The frontend will start on `http://localhost:5173`

---

## How It Works

### Parsing Flow

```mermaid
graph LR
    A[User Uploads PDF] --> B[Frontend: Extract Text]
    B --> C[Send to Backend API]
    C --> D{Gemini Available?}
    D -->|Yes| E[Parse with Gemini]
    D -->|No| F[Parse with Groq]
    E -->|Success| G[Return JSON]
    E -->|Fail| F
    F --> G
    G --> H[Frontend: Display Results]
```

### Data Flow

1. **User uploads PDF** on `/resume-check` page
2. **Frontend** sends file to `/api/resume/parse-llm`
3. **Backend**:
   - Extracts text from PDF
   - Sends text to Gemini/Groq with structured prompt
   - Receives JSON response
   - Validates and returns data
4. **Frontend** dynamically renders sections based on data

---

## API Endpoints

### POST `/api/resume/parse-llm`

**NEW: AI-Powered Resume Parser**

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Field name: `resume`
- File type: PDF only

**Response:**
```json
{
  "success": true,
  "message": "Resume parsed successfully with AI",
  "data": {
    "summary": "Professional summary...",
    "personal_info": {
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+1234567890",
      "location": "San Francisco, CA",
      "linkedin": "https://linkedin.com/in/johndoe",
      "portfolio": "https://johndoe.com"
    },
    "education": [...],
    "experience": [...],
    "skills": {
      "technical": [...],
      "soft": [...],
      "languages": [...],
      "tools": [...]
    },
    "projects": [...],
    "certifications": [...],
    "achievements": [...],
    "_meta": {
      "parser": "gemini",
      "parsed_at": "2024-11-28T12:00:00.000Z"
    }
  },
  "metadata": {
    "fileName": "resume.pdf",
    "fileSize": "156.42 KB",
    "textLength": 3421,
    "parser": "gemini",
    "parsedAt": "2024-11-28T12:00:00.000Z"
  }
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Error message",
  "message": "Human-readable error description"
}
```

### Legacy Endpoints

- `POST /api/resume/parse` - Regex-based parser (legacy)
- `POST /api/resume/upload` - DOCX support (legacy)

---

## Frontend Usage

### ResumeParsedView Component

The new component displays parsed data dynamically:

```tsx
import { ResumeParsedView } from '@/components/ResumeParsedView';

<ResumeParsedView 
  data={parsedData} 
  isLoading={isParsing} 
/>
```

**Features:**
- Only shows sections that exist in the data
- Beautiful card-based layout
- Color-coded sections
- Responsive design
- Loading and error states

### Calling the Parser

```tsx
import { parseResumeWithLLM } from '@/services/resumeParser';

const handleUpload = async (file: File) => {
  try {
    const response = await parseResumeWithLLM(file);
    if (response.success) {
      console.log('Parsed data:', response.data);
    }
  } catch (error) {
    console.error('Parsing failed:', error);
  }
};
```

---

## Customization

### Modify Parsing Prompt

Edit `server/services/llmParser.js` to customize what data is extracted:

```javascript
const prompt = `You are an AI Resume Parser. Extract structured data...

Return a JSON with fields:
{
  "summary": "...",
  "personal_info": {...},
  // Add custom fields here
}
`;
```

### Add New UI Sections

Edit `src/components/ResumeParsedView.tsx` to add new cards:

```tsx
{data.custom_field && (
  <Card className="border-l-4 border-l-pink-500 shadow-lg">
    <CardHeader>
      <CardTitle>Custom Section</CardTitle>
    </CardHeader>
    <CardContent>
      {/* Your custom content */}
    </CardContent>
  </Card>
)}
```

---

## Troubleshooting

### Backend Not Starting

**Error:** `Cannot find module 'dotenv'`
```bash
cd server
npm install dotenv
```

### No LLM Response

**Issue:** API keys not found

**Solution:** 
1. Check `.env` file exists in root directory
2. Ensure keys are correctly named:
   - `GEMINI_API_KEY` or `VITE_GEMINI_API_KEY`
   - `GROQ_API_KEY` or `VITE_GROQ_API_KEY`
3. Restart backend server after adding keys

### Frontend Can't Connect

**Error:** `Cannot connect to backend server`

**Solution:**
1. Ensure backend is running: `cd server && npm start`
2. Check `VITE_EXPRESS_API_URL` in `.env` matches server URL
3. Verify CORS is enabled in `server/index.js`

### PDF Not Parsing

**Issue:** "No text extracted from PDF"

**Possible causes:**
- PDF is image-based (scanned document)
- PDF is password-protected
- PDF is corrupted

**Solution:** Convert scanned PDFs to text-based PDFs using OCR tools

---

## Performance & Limits

### API Rate Limits

- **Gemini Free Tier**: 60 requests/minute
- **Groq Free Tier**: 30 requests/minute

### File Size Limits

- Maximum file size: **5MB**
- Recommended: Keep under 2MB for faster processing

### Processing Time

- Average parsing time: **3-8 seconds**
- Depends on:
  - PDF complexity
  - Resume length
  - LLM response time

---

## Testing

### Test with Sample Resume

```bash
cd server
node test-resume-upload.js
```

### Manual Testing

1. Start backend: `cd server && npm start`
2. Start frontend: `npm run dev`
3. Navigate to `/resume-check`
4. Upload a PDF resume
5. Verify sections appear dynamically

---

## Future Enhancements

Possible improvements:

- [ ] Support for DOCX files in LLM parser
- [ ] Add ATS score calculation
- [ ] Compare with job descriptions
- [ ] Export parsed data as JSON
- [ ] Resume optimization suggestions
- [ ] Multi-language support
- [ ] Batch processing
- [ ] Resume templates generation

---

## Support

For issues or questions:
1. Check the troubleshooting section
2. Verify all environment variables are set
3. Check browser console for errors
4. Check server logs for backend errors

---

## Dependencies

### Backend
- `express` - Web framework
- `multer` - File upload handling
- `pdf-parse` - PDF text extraction
- `dotenv` - Environment variables

### Frontend
- `react` - UI framework
- `lucide-react` - Icons
- `@radix-ui/*` - UI components
- `pdfjs-dist` - PDF preview

---

## License

This feature is part of the SkillBridge project.

---

**Enjoy your AI-powered resume parser! 🚀**



