# Skill Bridge API Server

Express.js backend server for JSearch API integration with comprehensive job and company search capabilities.

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd server
npm install
```

### 2. Configure Environment Variables

Make sure your `.env` file in the parent directory contains:

```env
# RapidAPI JSearch Configuration
RAPIDAPI_KEY=your_api_key_here
RAPIDAPI_HOST=jsearch.p.rapidapi.com
RAPIDAPI_BASE=https://jsearch.p.rapidapi.com
```

### 3. Start the Server

```bash
npm start
```

Or for development with auto-reload (Node 18+):

```bash
npm run dev
```

The server will start on `http://localhost:3001`

---

## 📚 API Endpoints

### Health Check

#### `GET /`
Returns API information and available endpoints.

**Response:**
```json
{
  "status": "online",
  "message": "Skill Bridge API Server",
  "version": "1.0.0",
  "endpoints": { ... }
}
```

#### `GET /health`
Health check endpoint for monitoring.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2025-10-28T10:00:00.000Z",
  "uptime": 123.45
}
```

---

### Job Search Endpoints

#### `GET /api/jobs`
Search for jobs using various filters.

**Query Parameters:**
- `query` (string, default: "Software Developer") - Job title or keywords
- `location` (string, optional) - Location filter
- `country` (string, default: "US") - Country code (US, UK, CA, etc.)
- `page` (number, default: 1) - Page number
- `num_pages` (number, default: 1) - Number of pages to fetch
- `date_posted` (string, optional) - Filter by date ("today", "3days", "week", "month")
- `remote_jobs_only` (boolean, default: false) - Filter remote jobs only
- `employment_types` (string, optional) - Employment type filter ("FULLTIME", "PARTTIME", "CONTRACTOR")

**Example Request:**
```bash
curl "http://localhost:3001/api/jobs?query=Python%20Developer&location=Remote&country=US"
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
      "employer_logo": "https://...",
      "job_city": "San Francisco",
      "job_state": "CA",
      "job_country": "US",
      "job_employment_type": "FULLTIME",
      "job_min_salary": 120000,
      "job_max_salary": 180000,
      "job_salary_currency": "USD",
      "job_apply_link": "https://...",
      "job_description": "...",
      "job_posted_at_datetime_utc": "2025-10-20T12:00:00Z"
    }
  ],
  "parameters": { ... }
}
```

#### `GET /api/jobs/:id`
Get detailed information about a specific job.

**Path Parameters:**
- `id` (string, required) - Job ID from JSearch

**Query Parameters:**
- `extended_publisher_details` (boolean, default: false) - Get extended publisher info

**Example Request:**
```bash
curl "http://localhost:3001/api/jobs/abc123?extended_publisher_details=true"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "job_id": "abc123",
    "job_title": "Full Stack Engineer",
    "employer_name": "Acme Corp",
    "job_description": "Detailed description...",
    ...
  }
}
```

---

### Company Endpoints

#### `GET /api/company/search`
Search for companies and their job listings.

**Query Parameters:**
- `query` (string, required) - Company name
- `page` (number, default: 1) - Page number
- `num_pages` (number, default: 1) - Number of pages

**Example Request:**
```bash
curl "http://localhost:3001/api/company/search?query=Google&page=1"
```

**Response:**
```json
{
  "success": true,
  "count": 10,
  "data": [ ... ],
  "parameters": { ... }
}
```

#### `GET /api/company/details`
Get aggregated company details including job counts, salaries, and locations.

**Query Parameters:**
- `company` (string, required) - Company name
- `country` (string, default: "US") - Country code

**Example Request:**
```bash
curl "http://localhost:3001/api/company/details?company=Microsoft&country=US"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "company_name": "Microsoft",
    "total_jobs": 45,
    "average_salary": 145000,
    "salary_range": {
      "min": 80000,
      "max": 250000,
      "currency": "USD"
    },
    "locations": ["Seattle", "Redmond", "New York"],
    "employment_types": ["FULLTIME", "CONTRACTOR"],
    "sample_job_titles": ["Software Engineer", "Product Manager"],
    "sample_jobs": [ ... ]
  }
}
```

#### `GET /api/company/salaries`
Get estimated salary information for a company.

**Query Parameters:**
- `company` (string, required) - Company name
- `job_title` (string, optional) - Specific job title filter
- `country` (string, default: "US") - Country code

**Example Request:**
```bash
curl "http://localhost:3001/api/company/salaries?company=Apple&job_title=Software%20Engineer"
```

**Response:**
```json
{
  "success": true,
  "data": [ ... ]
}
```

---

## 🔧 Project Structure

```
server/
├── index.js              # Main Express server
├── routes/
│   ├── jobs.js          # Job search routes
│   └── company.js       # Company routes
├── package.json         # Dependencies
├── README.md           # This file
└── FRONTEND_EXAMPLES.md # Frontend usage examples
```

---

## 🛠️ Technologies Used

- **Express.js** - Web framework
- **Axios** - HTTP client for API calls
- **CORS** - Cross-origin resource sharing
- **Dotenv** - Environment variable management
- **ES Modules** - Modern JavaScript module syntax

---

## 📝 Error Handling

All endpoints return consistent error responses:

```json
{
  "success": false,
  "error": "Error message here",
  "details": { ... }
}
```

HTTP status codes:
- `200` - Success
- `400` - Bad Request (missing parameters)
- `404` - Not Found
- `500` - Internal Server Error

---

## 🌐 CORS Configuration

Currently configured to allow all origins (`*`). For production, update the CORS configuration in `index.js`:

```javascript
app.use(cors({
  origin: 'https://your-frontend-domain.com',
  methods: ['GET', 'POST'],
  credentials: true
}));
```

---

## 📊 Logging

The server logs all requests and errors to the console:

```
[2025-10-28T10:30:45.123Z] GET /api/jobs
[JOB SEARCH] Query: "Python Developer", Location: "Remote", Country: "US"
[JOB SEARCH] Found 15 jobs
```

---

## 🔒 Environment Variables

Required environment variables:

| Variable | Description | Example |
|----------|-------------|---------|
| `RAPIDAPI_KEY` | Your RapidAPI key | `abc123...` |
| `RAPIDAPI_HOST` | RapidAPI host | `jsearch.p.rapidapi.com` |
| `RAPIDAPI_BASE` | API base URL | `https://jsearch.p.rapidapi.com` |
| `PORT` (optional) | Server port | `3001` |
| `NODE_ENV` (optional) | Environment | `development` or `production` |

---

## 🧪 Testing the API

### Using cURL

```bash
# Search jobs
curl "http://localhost:3001/api/jobs?query=Developer&country=US"

# Get job details
curl "http://localhost:3001/api/jobs/abc123"

# Search company
curl "http://localhost:3001/api/company/search?query=Google"

# Get company details
curl "http://localhost:3001/api/company/details?company=Microsoft"

# Get company salaries
curl "http://localhost:3001/api/company/salaries?company=Apple&job_title=Engineer"
```

### Using Postman

Import the RapidAPI collection or create requests manually using the endpoints above.

### Using Frontend

See `FRONTEND_EXAMPLES.md` for detailed React and JavaScript examples.

---

## 🚧 Deployment

### Environment Setup

1. Set environment variables on your hosting platform
2. Update CORS origins for production
3. Set `NODE_ENV=production`

### Recommended Platforms

- **Railway** - Easy deployment with automatic HTTPS
- **Render** - Free tier available
- **Heroku** - Traditional PaaS
- **DigitalOcean App Platform** - Scalable option
- **AWS EC2** - Full control

### Example Deployment (Railway)

```bash
# Install Railway CLI
npm install -g railway

# Login
railway login

# Initialize project
railway init

# Deploy
railway up
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

---

## 📄 License

ISC

---

## 🆘 Troubleshooting

### Server won't start

**Error:** `Missing required environment variables`
- **Solution:** Check that your `.env` file exists in the parent directory and contains all required variables.

### API returns 401 Unauthorized

**Error:** `Invalid API key`
- **Solution:** Verify your `RAPIDAPI_KEY` is correct and active.

### CORS errors in browser

**Error:** `Access-Control-Allow-Origin`
- **Solution:** Ensure CORS is enabled and your frontend origin is allowed.

### No results returned

**Issue:** Empty data array
- **Solution:** Try different search queries or check RapidAPI dashboard for rate limits.

---

## 📞 Support

For issues related to:
- **JSearch API:** Check [RapidAPI JSearch Documentation](https://rapidapi.com/letscrape-6bRBa3QguO5/api/jsearch/)
- **Server code:** Check the code comments or create an issue

---

## 🎯 Next Steps

1. Implement authentication for your endpoints
2. Add rate limiting to prevent abuse
3. Add caching (Redis) for frequently accessed data
4. Add request validation middleware
5. Implement pagination helpers
6. Add unit and integration tests
7. Set up monitoring and alerting

---

## 📚 Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [Axios Documentation](https://axios-http.com/)
- [JSearch API Docs](https://rapidapi.com/letscrape-6bRBa3QguO5/api/jsearch/)
- [Frontend Examples](./FRONTEND_EXAMPLES.md)











