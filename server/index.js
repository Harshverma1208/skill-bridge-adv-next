import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Import routes
import jobsRouter from './routes/jobs.js';
import companyRouter from './routes/company.js';
import resumeRouter from './routes/resume.js';

// Configure __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from parent directory (.env file)
dotenv.config({ path: join(__dirname, '..', '.env') });

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3001;

// ============================================
// MIDDLEWARE CONFIGURATION
// ============================================

// Enable CORS for all origins (adjust for production)
app.use(cors({
  origin: true, // Allow all origins (better than '*' when credentials is true)
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

// Parse JSON request bodies
app.use(express.json());

// Parse URL-encoded request bodies
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path}`);
  next();
});

// ============================================
// API ROUTES
// ============================================

// Health check endpoint
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    message: 'Skill Bridge API Server',
    version: '1.0.0',
    endpoints: {
      jobs: '/api/jobs',
      jobDetails: '/api/jobs/:id',
      companySearch: '/api/company/search',
      companyDetails: '/api/company/details',
      companySalaries: '/api/company/salaries',
      resumeUpload: '/api/resume/upload',
      resumeParse: '/api/resume/parse',
      resumeParseLLM: '/api/resume/parse-llm (NEW: AI-powered)'
    }
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Mount route handlers
app.use('/api/jobs', jobsRouter);
app.use('/api/company', companyRouter);
app.use('/api/resume', resumeRouter);

// ============================================
// ERROR HANDLING
// ============================================

// 404 handler for undefined routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
    path: req.path,
    message: 'The requested endpoint does not exist'
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('[SERVER ERROR]', err);
  
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// ============================================
// SERVER STARTUP
// ============================================

// Validate required environment variables
const requiredEnvVars = ['RAPIDAPI_KEY', 'RAPIDAPI_HOST', 'RAPIDAPI_BASE'];
const missingEnvVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingEnvVars.length > 0) {
  console.warn('⚠️  WARNING: Some RapidAPI environment variables are missing:');
  missingEnvVars.forEach(varName => console.warn(`   - ${varName}`));
  console.warn('\nJob search features may not work. Resume parsing will still function.');
}

// Check for LLM API keys
const geminiKey = process.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
const groqKey = process.env.VITE_GROQ_API_KEY || process.env.GROQ_API_KEY;

if (!geminiKey && !groqKey) {
  console.warn('⚠️  WARNING: No LLM API keys found!');
  console.warn('   Add GEMINI_API_KEY or GROQ_API_KEY to .env for AI-powered resume parsing.');
  console.warn('   Legacy parsing will still work.\n');
} else {
  console.log('✅ LLM API configured:');
  if (geminiKey) console.log('   • Gemini API key found');
  if (groqKey) console.log('   • Groq API key found');
  console.log();
}

// Start the server
app.listen(PORT, () => {
  console.log('\n╔════════════════════════════════════════════════╗');
  console.log('║     🚀 Skill Bridge API Server Started       ║');
  console.log('╚════════════════════════════════════════════════╝\n');
  console.log(`📡 Server running on: http://localhost:${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`✅ RapidAPI configured: ${process.env.RAPIDAPI_HOST}\n`);
  console.log('Available endpoints:');
  console.log(`  • GET  /                          - API info`);
  console.log(`  • GET  /health                    - Health check`);
  console.log(`  • GET  /api/jobs                  - Search jobs`);
  console.log(`  • GET  /api/jobs/:id              - Job details`);
  console.log(`  • GET  /api/company/search        - Search companies`);
  console.log(`  • GET  /api/company/details       - Company details`);
  console.log(`  • GET  /api/company/salaries      - Company salaries`);
  console.log(`  • POST /api/resume/upload         - Upload & parse resume (PDF/DOCX)`);
  console.log(`  • POST /api/resume/parse          - Parse PDF resume (legacy)`);
  console.log(`  • POST /api/resume/parse-llm      - 🤖 AI-powered parsing (Gemini/Groq)\n`);
  console.log('Press Ctrl+C to stop the server\n');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n⚠️  SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\n⚠️  SIGINT received. Shutting down gracefully...');
  process.exit(0);
});


