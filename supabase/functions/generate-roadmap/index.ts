import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const geminiApiKey = "your_gemini_api_key_here";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface RoadmapRequest {
  userGoal: string;
  targetRole: string;
  experienceLevel: string;
  timeframe: string;
  title: string;
}

async function generateRoadmapWithAI(request: RoadmapRequest): Promise<any> {
  const prompt = `
You are an expert career coach and learning path designer. Generate a detailed, comprehensive skill roadmap for the following user request.

User Details:
- Goal: ${request.userGoal}
- Target Role: ${request.targetRole}
- Experience Level: ${request.experienceLevel}
- Desired Timeframe: ${request.timeframe} months
- Roadmap Title: ${request.title}

CRITICAL: You MUST generate exactly 6-7 learning steps/phases. Each step should be a progressive milestone towards the target role.

Return ONLY valid JSON with this exact structure (with 6-7 steps):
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
  ]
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

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${geminiApiKey}`, {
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
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 4096,
      }
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.status}`);
  }

  const data = await response.json();
  const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  
  // Clean and parse JSON
  const cleanResponse = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  return JSON.parse(cleanResponse);
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    if (!geminiApiKey) {
      throw new Error('Gemini API key not configured');
    }

    const requestData: RoadmapRequest = await req.json();
    
    if (!requestData.userGoal || !requestData.targetRole) {
      throw new Error('User goal and target role are required');
    }

    console.log(`Generating roadmap for: ${requestData.targetRole}`);
    
    const roadmapData = await generateRoadmapWithAI(requestData);
    
    console.log('Roadmap generated successfully');
    
    return new Response(JSON.stringify(roadmapData), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in generate-roadmap function:', error);
    
    // Fallback roadmap structure with 6 comprehensive steps
    const fallbackRoadmap = {
      steps: [
        {
          id: 1,
          title: "Phase 1: Foundation & Prerequisites",
          description: "Begin your learning journey by building a solid foundation in core concepts and essential skills",
          duration_weeks: 4,
          skills_to_learn: ["Basic Programming", "Problem Solving", "Version Control"],
          resources: [
            {
              title: "Online Learning Platform",
              type: "course",
              url: "https://freecodecamp.org"
            },
            {
              title: "Git Documentation",
              type: "documentation",
              url: "https://git-scm.com/doc"
            }
          ],
          projects: [
            {
              name: "Starter Project",
              description: "Create your first project to apply basic concepts"
            }
          ],
          completed: false,
          milestones: ["Complete basic tutorials", "Set up development environment"]
        },
        {
          id: 2,
          title: "Phase 2: Core Skills Development",
          description: "Master the essential technical skills and tools required for your target role",
          duration_weeks: 6,
          skills_to_learn: ["Advanced Programming", "Data Structures", "Algorithms"],
          resources: [
            {
              title: "Programming Resources",
              type: "course",
              url: "#"
            }
          ],
          projects: [
            {
              name: "Technical Challenge",
              description: "Build a project demonstrating core programming skills"
            }
          ],
          completed: false,
          milestones: ["Master fundamental concepts", "Complete coding challenges"]
        },
        {
          id: 3,
          title: "Phase 3: Advanced Concepts & Tools",
          description: "Dive deeper into advanced topics and industry-standard tools and frameworks",
          duration_weeks: 6,
          skills_to_learn: ["Frameworks", "Testing", "CI/CD"],
          resources: [
            {
              title: "Framework Documentation",
              type: "documentation",
              url: "#"
            }
          ],
          projects: [
            {
              name: "Full-Stack Application",
              description: "Build a complete application using modern frameworks"
            }
          ],
          completed: false,
          milestones: ["Learn modern frameworks", "Implement best practices"]
        },
        {
          id: 4,
          title: "Phase 4: Specialization & Best Practices",
          description: "Focus on your specialization area and learn industry best practices and design patterns",
          duration_weeks: 5,
          skills_to_learn: ["Design Patterns", "Architecture", "Performance Optimization"],
          resources: [
            {
              title: "Best Practices Guide",
              type: "documentation",
              url: "#"
            }
          ],
          projects: [
            {
              name: "Specialized Project",
              description: "Create a project showcasing your specialization"
            }
          ],
          completed: false,
          milestones: ["Master design patterns", "Optimize application performance"]
        },
        {
          id: 5,
          title: "Phase 5: Real-World Projects & Portfolio",
          description: "Build impressive portfolio projects and gain practical experience with real-world scenarios",
          duration_weeks: 6,
          skills_to_learn: ["Project Management", "Code Review", "Documentation"],
          resources: [
            {
              title: "Portfolio Building Guide",
              type: "article",
              url: "#"
            }
          ],
          projects: [
            {
              name: "Portfolio Projects",
              description: "Build 2-3 comprehensive projects for your portfolio"
            }
          ],
          completed: false,
          milestones: ["Complete portfolio", "Deploy live projects"]
        },
        {
          id: 6,
          title: "Phase 6: Interview Prep & Job Search",
          description: "Prepare for technical interviews, update your resume, and start your job search",
          duration_weeks: 4,
          skills_to_learn: ["Interview Skills", "System Design", "Behavioral Questions"],
          resources: [
            {
              title: "Interview Preparation",
              type: "course",
              url: "https://leetcode.com"
            }
          ],
          projects: [
            {
              name: "Mock Interviews",
              description: "Practice with mock interviews and coding challenges"
            }
          ],
          completed: false,
          milestones: ["Complete interview practice", "Submit job applications"]
        }
      ],
      total_duration_months: 6,
      key_milestones: [
        "Complete fundamental skills",
        "Build portfolio projects", 
        "Master advanced concepts",
        "Prepare for interviews",
        "Land target role"
      ],
      success_metrics: [
        "Complete 5-6 projects",
        "Build working portfolio", 
        "Pass technical assessments",
        "Network with professionals",
        "Submit job applications"
      ]
    };
    
    return new Response(JSON.stringify(fallbackRoadmap), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});