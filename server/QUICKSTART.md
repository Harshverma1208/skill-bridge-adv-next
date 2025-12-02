# Quick Start Guide - Express Backend

## ✅ Setup Complete!

Your Express backend has been successfully set up with the following structure:

```
server/
├── index.js                 # Main Express server
├── routes/
│   ├── jobs.js             # Job search endpoints
│   └── company.js          # Company search endpoints
├── package.json            # Dependencies
├── README.md              # Full documentation
├── FRONTEND_EXAMPLES.md   # Frontend usage examples
└── QUICKSTART.md          # This file
```

---

## 🚀 Start the Server

### Method 1: Standard Start

```bash
cd server
npm start
```

### Method 2: Development Mode (Auto-reload on file changes)

```bash
cd server
npm run dev
```

The server will start on **http://localhost:3001**

---

## 🧪 Test the API

### 1. Health Check

Open your browser or use curl:

```bash
curl http://localhost:3001/health
```

Expected response:
```json
{
  "status": "healthy",
  "timestamp": "2025-10-28T10:00:00.000Z",
  "uptime": 5.123
}
```

### 2. Search Jobs

```bash
curl "http://localhost:3001/api/jobs?query=Software%20Engineer&location=Remote&country=US"
```

### 3. Get Company Details

```bash
curl "http://localhost:3001/api/company/details?company=Google&country=US"
```

### 4. Test in Browser

Navigate to:
- http://localhost:3001 - API info
- http://localhost:3001/health - Health check

---

## 📊 Available Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | API information |
| GET | `/health` | Health check |
| GET | `/api/jobs` | Search jobs |
| GET | `/api/jobs/:id` | Get job details |
| GET | `/api/company/search` | Search companies |
| GET | `/api/company/details` | Get company details |
| GET | `/api/company/salaries` | Get salary estimates |

---

## 🎨 Frontend Integration

### Option 1: Fetch API (Vanilla JS/React)

```javascript
// Search for jobs
fetch('http://localhost:3001/api/jobs?query=Developer&country=US')
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      console.log('Jobs found:', data.data);
    }
  });
```

### Option 2: Axios

```javascript
import axios from 'axios';

const response = await axios.get('http://localhost:3001/api/jobs', {
  params: {
    query: 'Developer',
    country: 'US'
  }
});

console.log('Jobs:', response.data.data);
```

**📚 See `FRONTEND_EXAMPLES.md` for complete React examples!**

---

## 🔧 Configuration

Your `.env` file (in parent directory) contains:

```env
# RapidAPI JSearch Configuration
RAPIDAPI_KEY=your_rapidapi_key_here
RAPIDAPI_HOST=jsearch.p.rapidapi.com
RAPIDAPI_BASE=https://jsearch.p.rapidapi.com

# Express Backend Configuration
PORT=3001
NODE_ENV=development
```

To change the server port, modify `PORT` in the `.env` file.

---

## 📝 Example Usage

### Search Remote Python Jobs

**Request:**
```bash
curl "http://localhost:3001/api/jobs?query=Python%20Developer&location=Remote&country=US&page=1"
```

**Response:**
```json
{
  "success": true,
  "count": 10,
  "data": [
    {
      "job_id": "xyz123",
      "job_title": "Senior Python Developer",
      "employer_name": "Tech Corp",
      "job_city": "San Francisco",
      "job_state": "CA",
      "job_country": "US",
      "job_employment_type": "FULLTIME",
      "job_min_salary": 120000,
      "job_max_salary": 180000,
      "job_salary_currency": "USD",
      "job_apply_link": "https://...",
      "job_description": "We are looking for...",
      "job_posted_at_datetime_utc": "2025-10-20T12:00:00Z"
    }
  ]
}
```

### Get Google Company Details

**Request:**
```bash
curl "http://localhost:3001/api/company/details?company=Google&country=US"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "company_name": "Google",
    "total_jobs": 45,
    "average_salary": 152000,
    "salary_range": {
      "min": 90000,
      "max": 250000,
      "currency": "USD"
    },
    "locations": ["Mountain View", "New York", "Seattle"],
    "employment_types": ["FULLTIME", "CONTRACTOR"],
    "sample_job_titles": [
      "Software Engineer",
      "Senior Software Engineer",
      "Product Manager"
    ],
    "sample_jobs": [...]
  }
}
```

---

## 🌐 Connect Frontend to Backend

### Update Your React Frontend

If you're using the Vite frontend (running on http://localhost:8080), you can now make API calls to the backend:

```jsx
// Example: JobSearchComponent.jsx
import { useState } from 'react';
import axios from 'axios';

const JobSearch = () => {
  const [jobs, setJobs] = useState([]);
  const [query, setQuery] = useState('');

  const searchJobs = async () => {
    try {
      const response = await axios.get('http://localhost:3001/api/jobs', {
        params: { query, country: 'US' }
      });
      
      if (response.data.success) {
        setJobs(response.data.data);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  return (
    <div>
      <input 
        value={query} 
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search jobs..."
      />
      <button onClick={searchJobs}>Search</button>
      
      <div>
        {jobs.map(job => (
          <div key={job.job_id}>
            <h3>{job.job_title}</h3>
            <p>{job.employer_name}</p>
            <p>{job.job_city}, {job.job_state}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
```

---

## 🎯 Next Steps

1. ✅ **Server is running** on http://localhost:3001
2. ✅ **Frontend is running** on http://localhost:8080
3. 📖 Read `FRONTEND_EXAMPLES.md` for detailed React examples
4. 🧪 Test the endpoints using curl or Postman
5. 🔗 Integrate the API calls into your frontend components
6. 📊 View the full API documentation in `README.md`

---

## 🆘 Troubleshooting

### Server won't start?

Check that:
1. You're in the `server/` directory
2. Dependencies are installed: `npm install`
3. `.env` file exists in parent directory
4. Port 3001 is not already in use

### API returns errors?

- Check your RapidAPI key is valid
- Check your internet connection
- View server logs in the terminal
- Verify the query parameters are correct

### CORS errors in browser?

The server is configured to allow all origins. If you still see CORS errors, check that:
- The server is running
- You're using the correct URL (http://localhost:3001)
- Your browser isn't blocking the request

---

## 📚 Documentation

- **README.md** - Full API documentation
- **FRONTEND_EXAMPLES.md** - Complete frontend integration examples with React
- **QUICKSTART.md** - This file

---

## 🎉 You're All Set!

Your Express backend is ready to use. Start making API calls and building awesome features!

**Two servers are now running:**
- 🎨 Frontend: http://localhost:8080
- 🔌 Backend: http://localhost:3001

Happy coding! 🚀











