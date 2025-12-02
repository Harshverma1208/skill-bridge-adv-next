// Gemini API Service for Skill Bridge Application
// Centralized service for all AI-powered operations

const GEMINI_API_KEY = "your_gemini_api_key_here";
const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent";

export interface GeminiResponse {
  success: boolean;
  data?: any;
  error?: string;
}

export interface SkillAnalysisRequest {
  targetRole: string;
  experienceLevel: string;
  currentSkills: string[];
  userInterests?: string[];
}

export interface ResumeAnalysisRequest {
  resumeText: string;
  targetRole?: string;
  industry?: string;
}

export interface RoadmapRequest {
  title: string;
  targetRole: string;
  userGoal: string;
  experienceLevel: string;
  timeframe: string;
  currentSkills?: string[];
}

export interface JobTrendsRequest {
  domain: string;
  location?: string;
  includeSalary?: boolean;
}

export interface NewsRequest {
  category?: string;
  keywords?: string[];
  limit?: number;
}

class GeminiAPIService {
  private async callGeminiAPI(prompt: string, temperature: number = 0.7): Promise<GeminiResponse> {
    try {
      const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }],
          generationConfig: {
            temperature,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 4096,
          }
        }),
      });

      if (!response.ok) {
        throw new Error(`Gemini API error: ${response.status} - ${response.statusText}`);
      }

      const data = await response.json();
      const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      
      // Clean and parse JSON response
      const cleanResponse = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      
      try {
        const parsedData = JSON.parse(cleanResponse);
        return { success: true, data: parsedData };
      } catch (parseError) {
        // If JSON parsing fails, return the raw text
        return { success: true, data: { text: responseText } };
      }
    } catch (error) {
      console.error('Gemini API call failed:', error);
      return { success: false, error: error.message };
    }
  }

  // Skill Analysis
  async analyzeSkills(request: SkillAnalysisRequest): Promise<GeminiResponse> {
    const prompt = `
You are an expert career advisor and skill analyst. Analyze the user's current skills and provide detailed insights for their target role.

User Profile:
- Target Role: ${request.targetRole}
- Experience Level: ${request.experienceLevel}
- Current Skills: ${request.currentSkills.join(', ')}
${request.userInterests ? `- Interests: ${request.userInterests.join(', ')}` : ''}

Provide a comprehensive skill analysis with the following structure (return ONLY valid JSON):

{
  "score": 85,
  "skillGaps": ["Docker", "Kubernetes", "AWS"],
  "recommendations": [
    "Focus on cloud technologies",
    "Practice DevOps workflows", 
    "Build portfolio projects"
  ],
  "marketData": [
    {"skill": "React", "demand": 95, "growth": 15},
    {"skill": "TypeScript", "demand": 85, "growth": 25},
    {"skill": "Docker", "demand": 78, "growth": 20}
  ],
  "learningPath": [
    {"phase": "Foundation", "skills": ["Docker Basics", "Container Orchestration"]},
    {"phase": "Advanced", "skills": ["AWS Services", "CI/CD Pipelines"]}
  ],
  "estimatedTimeToTarget": "6-12 months",
  "prioritySkills": ["Docker", "AWS", "TypeScript"]
}

Base your analysis on current 2024-2025 job market trends and realistic skill requirements for the target role.
`;

    return this.callGeminiAPI(prompt, 0.3);
  }

  // Resume Analysis
  async analyzeResume(request: ResumeAnalysisRequest): Promise<GeminiResponse> {
    const prompt = `
You are an expert resume analyst and ATS optimization specialist. Analyze this resume and provide comprehensive feedback.

Resume Text:
${request.resumeText}

${request.targetRole ? `Target Role: ${request.targetRole}` : ''}
${request.industry ? `Industry: ${request.industry}` : ''}

Analyze the resume and return ONLY valid JSON with this structure:

{
  "ats_score": 85,
  "technical_skills": ["JavaScript", "React", "Node.js"],
  "soft_skills": ["Communication", "Leadership", "Problem Solving"],
  "extracted_skills": ["JavaScript", "React", "Node.js", "Communication"],
  "missing_skills": ["Docker", "AWS", "TypeScript"],
  "improvement_areas": [
    "Add quantified achievements",
    "Include more technical keywords", 
    "Improve formatting"
  ],
  "recommendations": [
    "Learn cloud technologies",
    "Get AWS certification",
    "Add portfolio projects"
  ],
  "experience_summary": "3+ years in web development with strong frontend skills",
  "strengths": ["Strong technical foundation", "Good project experience"],
  "weaknesses": ["Limited cloud experience", "Missing certifications"]
}

Scoring criteria:
- ATS Score: 0-100 based on keyword density, formatting, and relevance
- Focus on skills that match current job market demands
- Identify gaps compared to industry standards
`;

    return this.callGeminiAPI(prompt, 0.2);
  }

  // Generate Career Roadmap
  async generateRoadmap(request: RoadmapRequest): Promise<GeminiResponse> {
    const prompt = `
You are an expert career coach and learning path designer. Create a detailed, comprehensive personalized learning roadmap for the user.

Request Details:
- Title: ${request.title}
- Target Role: ${request.targetRole}
- User Goal: ${request.userGoal}
- Experience Level: ${request.experienceLevel}
- Timeframe: ${request.timeframe} months
${request.currentSkills ? `- Current Skills: ${request.currentSkills.join(', ')}` : ''}

CRITICAL: You MUST generate exactly 6-7 learning steps/phases. Each step should be a progressive milestone towards the target role.

Create a comprehensive learning roadmap and return ONLY valid JSON with this structure (with 6-7 steps):

{
  "steps": [
    {
      "id": 1,
      "title": "Phase 1: Foundation & Prerequisites",
      "description": "Build fundamental knowledge and establish a strong foundation in core concepts",
      "duration_weeks": 4,
      "skills_to_learn": ["HTML", "CSS", "JavaScript Basics"],
      "resources": [
        {
          "title": "MDN Web Docs",
          "type": "documentation",
          "url": "https://developer.mozilla.org"
        },
        {
          "title": "freeCodeCamp",
          "type": "course",
          "url": "https://freecodecamp.org"
        }
      ],
      "projects": [
        {
          "name": "Personal Portfolio Website",
          "description": "Create a responsive portfolio using HTML, CSS, and JavaScript"
        }
      ],
      "completed": false,
      "milestones": ["Complete HTML/CSS basics", "Build first interactive page"]
    },
    {
      "id": 2,
      "title": "Phase 2: Core Skills Development",
      "description": "Master the essential skills and tools required for the role",
      "duration_weeks": 6,
      "skills_to_learn": ["React", "State Management", "API Integration"],
      "resources": [
        {
          "title": "React Official Documentation",
          "type": "documentation",
          "url": "https://react.dev"
        }
      ],
      "projects": [
        {
          "name": "Task Management App",
          "description": "Build a full-featured task app with React and API integration"
        }
      ],
      "completed": false,
      "milestones": ["Master React fundamentals", "Build dynamic applications"]
    }
  ],
  "total_duration_months": ${request.timeframe},
  "key_milestones": [
    "Complete fundamental skills",
    "Build portfolio projects",
    "Gain hands-on experience",
    "Prepare for interviews",
    "Land target role"
  ],
  "success_metrics": [
    "Complete 5-7 projects",
    "Build working portfolio",
    "Pass technical assessments",
    "Network with professionals",
    "Contribute to open source"
  ],
  "estimated_cost": "$500-1000",
  "difficulty_level": "Intermediate"
}

REQUIREMENTS:
- MUST generate exactly 6-7 progressive learning steps/phases
- Each step should build upon the previous one
- Distribute the ${request.timeframe} months across all steps appropriately
- Include specific, actionable learning objectives for each step
- Provide real, helpful resources (courses, documentation, tools)
- Suggest practical projects for each phase
- Make it realistic for ${request.experienceLevel} experience level
- Focus on skills most relevant to ${request.targetRole}
- Each step should have: id, title, description, duration_weeks, skills_to_learn, resources, projects, completed, and milestones

The 6-7 steps should follow this progression:
1. Foundation & Prerequisites
2. Core Skills Development
3. Advanced Concepts & Tools
4. Specialization & Best Practices
5. Real-World Projects & Portfolio
6. Interview Preparation & Job Search
7. Continuous Learning & Career Growth (optional for longer timeframes)
`;

    return this.callGeminiAPI(prompt, 0.7);
  }

  // Job Market Trends
  async getJobTrends(request: JobTrendsRequest): Promise<GeminiResponse> {
    const prompt = `
You are a job market analyst and career data expert. Generate comprehensive job market trends data for the specified domain.

Request Details:
- Domain: ${request.domain}
- Location: ${request.location || 'Global'}
- Include Salary Data: ${request.includeSalary || true}

Generate realistic job market trends data and return ONLY valid JSON with this structure:

{
  "role_category": "${request.domain}",
  "average_salary": 95000,
  "job_count": 15420,
  "growth_percentage": 18.5,
  "top_skills": [
    {"name": "React", "demand": 85, "growth": 15},
    {"name": "Node.js", "demand": 78, "growth": 12}
  ],
  "market_insights": "Strong demand for ${request.domain} professionals with 18% growth expected. Remote work opportunities increasing.",
  "location_data": [
    {"location": "San Francisco", "avg_salary": 120000, "job_count": 3500},
    {"location": "New York", "avg_salary": 110000, "job_count": 2800}
  ],
  "trending_technologies": ["AI/ML", "Cloud Computing", "DevOps"],
  "salary_ranges": {
    "entry_level": 60000,
    "mid_level": 85000,
    "senior_level": 120000
  },
  "remote_work_percentage": 65,
  "certifications_in_demand": ["AWS", "Azure", "Google Cloud"]
}

Base this on current 2024-2025 job market trends and realistic salary data for the specified domain and location.
`;

    return this.callGeminiAPI(prompt, 0.6);
  }

  // Tech News Analysis
  async getTechNews(request: NewsRequest): Promise<GeminiResponse> {
    const prompt = `
You are a tech news curator and industry analyst. Generate relevant tech news and insights for career development.

Request Details:
- Category: ${request.category || 'technology'}
- Keywords: ${request.keywords?.join(', ') || 'career development, tech trends'}
- Limit: ${request.limit || 10}

Generate curated tech news and return ONLY valid JSON with this structure:

{
  "news": [
    {
      "title": "AI Revolution in Software Development",
      "summary": "New AI tools are transforming how developers write code and collaborate on projects.",
      "link": "https://example.com/ai-dev-tools",
      "source": "TechCrunch",
      "category": "AI",
      "relevance_score": 95,
      "published_date": "2024-08-20"
    }
  ],
  "trending_topics": ["AI/ML", "Remote Work", "Cloud Computing"],
  "career_insights": [
    "AI skills are becoming essential for developers",
    "Remote work is here to stay",
    "Cloud certifications are highly valued"
  ],
  "learning_recommendations": [
    "Start learning AI/ML fundamentals",
    "Get cloud platform certifications",
    "Develop remote collaboration skills"
  ]
}

Focus on news that impacts career development, skill requirements, and job market trends in the technology sector.
`;

    return this.callGeminiAPI(prompt, 0.8);
  }

  // Company Analysis
  async analyzeCompany(companyName: string, industry?: string): Promise<GeminiResponse> {
    const prompt = `
You are a company research analyst and career advisor. Provide comprehensive analysis of the specified company.

Company: ${companyName}
Industry: ${industry || 'Technology'}

Analyze the company and return ONLY valid JSON with this structure:

{
  "company_info": {
    "name": "${companyName}",
    "industry": "${industry || 'Technology'}",
    "size": "1000-5000 employees",
    "location": "San Francisco, CA",
    "founded": 2010
  },
  "tech_stack": ["React", "Node.js", "AWS", "Docker"],
  "culture": "Fast-paced, innovative, remote-friendly",
  "career_growth": "Excellent opportunities for advancement",
  "salary_benchmarks": {
    "entry_level": 80000,
    "mid_level": 120000,
    "senior_level": 180000
  },
  "benefits": ["Health insurance", "401k", "Stock options", "Remote work"],
  "interview_process": ["Technical screening", "Coding challenge", "System design", "Behavioral"],
  "pros": ["Great learning opportunities", "Competitive salary", "Remote work"],
  "cons": ["Fast-paced environment", "Long hours sometimes"],
  "recommendations": [
    "Focus on React and Node.js skills",
    "Prepare for system design interviews",
    "Highlight remote work experience"
  ]
}

Provide realistic and helpful information for job seekers interested in this company.
`;

    return this.callGeminiAPI(prompt, 0.5);
  }

  // Interview Preparation
  async generateInterviewPrep(targetRole: string, company?: string): Promise<GeminiResponse> {
    const prompt = `
You are an expert interview coach and career advisor. Generate comprehensive interview preparation materials.

Target Role: ${targetRole}
Company: ${company || 'General'}

Create interview preparation content and return ONLY valid JSON with this structure:

{
  "technical_questions": [
    {
      "question": "Explain the difference between let, const, and var in JavaScript",
      "answer": "let and const are block-scoped, var is function-scoped...",
      "difficulty": "Easy",
      "category": "JavaScript"
    }
  ],
  "behavioral_questions": [
    {
      "question": "Tell me about a time you had to learn a new technology quickly",
      "answer_framework": "STAR method: Situation, Task, Action, Result",
      "example_answer": "In my previous role, I needed to learn React..."
    }
  ],
  "system_design_topics": [
    "Design a URL shortener",
    "Design a chat application",
    "Design a recommendation system"
  ],
  "coding_challenges": [
    {
      "title": "Two Sum",
      "description": "Given an array of integers, return indices of two numbers that add up to target",
      "difficulty": "Easy",
      "solution_approach": "Use a hash map to store complements"
    }
  ],
  "company_specific_tips": [
    "Research the company's tech stack",
    "Understand their product offerings",
    "Prepare questions about their engineering culture"
  ],
  "resources": [
    {
      "title": "LeetCode",
      "type": "practice",
      "url": "https://leetcode.com"
    }
  ]
}

Focus on questions and topics relevant to the target role and company.
`;

    return this.callGeminiAPI(prompt, 0.4);
  }
}

// Export singleton instance
export const geminiAPI = new GeminiAPIService();

// Export individual functions for convenience
export const {
  analyzeSkills,
  analyzeResume,
  generateRoadmap,
  getJobTrends,
  getTechNews,
  analyzeCompany,
  generateInterviewPrep
} = geminiAPI;
