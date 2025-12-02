/**
 * Service to generate roadmaps using GROQ API
 */

export interface RoadmapInputs {
  goal: string;
  currentLevel: string;
  timeAvailability: number; // hours per day
  learningMode: string;
  deadline?: string;
}

export interface RoadmapStep {
  id: number;
  title: string;
  description: string;
  duration: string;
  resources: Array<{
    title: string;
    type: string;
    url: string;
  }>;
  status: 'pending' | 'completed';
  skills_to_learn?: string[];
  projects?: Array<{
    name: string;
    description: string;
  }>;
  milestones?: string[];
}

export interface RoadmapResponse {
  steps: RoadmapStep[];
  total_duration_months?: number;
  key_milestones?: string[];
  success_metrics?: string[];
}

/**
 * Generate a learning roadmap using GROQ API
 */
export async function generateRoadmap(inputs: RoadmapInputs): Promise<RoadmapResponse> {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;
  
  if (!apiKey) {
    throw new Error('GROQ API key is not configured. Please add VITE_GROQ_API_KEY to your .env file.');
  }

  // Construct the prompt for GROQ
  const prompt = `You are an expert career and skill development planner.
Using the input provided, generate a concise step-by-step learning roadmap.
Each step must be detailed, actionable, and arranged in correct chronological order.

Return EXACT JSON in this format:

{
  "steps": [
    {
      "id": 1,
      "title": "Step Title",
      "description": "Detailed description of what to learn and do in this step",
      "duration": "2 weeks",
      "resources": [
        {
          "title": "Resource Name",
          "type": "course|documentation|video|book",
          "url": "https://example.com"
        }
      ],
      "skills_to_learn": ["Skill 1", "Skill 2"],
      "projects": [
        {
          "name": "Project Name",
          "description": "What to build"
        }
      ],
      "milestones": ["Milestone 1", "Milestone 2"],
      "status": "pending"
    }
  ],
  "total_duration_months": 6,
  "key_milestones": ["Overall milestone 1", "Overall milestone 2"],
  "success_metrics": ["Metric 1", "Metric 2"]
}

User Inputs:
- Goal: ${inputs.goal}
- Current Level: ${inputs.currentLevel}
- Learning Mode: ${inputs.learningMode}
- Time Per Day: ${inputs.timeAvailability} hours
${inputs.deadline ? `- Deadline: ${inputs.deadline}` : ''}

REQUIREMENTS:
- Generate exactly 8-10 progressive learning steps
- Each step should build upon the previous one
- Provide specific, actionable learning objectives
- Include real, helpful resources (courses, documentation, tools)
- Suggest practical projects for each phase
- Make it realistic for ${inputs.currentLevel} level
- Consider the user has ${inputs.timeAvailability} hours per day
${inputs.deadline ? `- Plan to complete by ${inputs.deadline}` : ''}
- Each step MUST have: id, title, description, duration, resources (array), skills_to_learn, projects, milestones, and status set to "pending"
- Return ONLY valid JSON, no markdown formatting`;

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'llama3-70b-8192',
        temperature: 0.7,
        messages: [
          { 
            role: 'system', 
            content: 'You are an expert career and skill development planner. Always return valid JSON only.' 
          },
          { 
            role: 'user', 
            content: prompt 
          },
        ],
        response_format: { type: 'json_object' },
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        `GROQ API error: ${response.status} ${response.statusText}. ${
          errorData.error?.message || ''
        }`
      );
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error('No content received from GROQ API');
    }

    // Parse the JSON response
    let parsed: RoadmapResponse;
    try {
      parsed = typeof content === 'string' ? JSON.parse(content) : content;
    } catch (parseError) {
      console.error('Failed to parse GROQ response:', content);
      throw new Error('Invalid JSON response from GROQ API');
    }

    // Validate the response structure
    if (!parsed.steps || !Array.isArray(parsed.steps)) {
      throw new Error('Invalid roadmap structure: missing steps array');
    }

    if (parsed.steps.length < 8 || parsed.steps.length > 10) {
      console.warn(`Expected 8-10 steps, got ${parsed.steps.length}`);
    }

    // Ensure each step has the required fields
    parsed.steps = parsed.steps.map((step, index) => ({
      id: step.id || index + 1,
      title: step.title || `Step ${index + 1}`,
      description: step.description || '',
      duration: step.duration || '1 week',
      resources: Array.isArray(step.resources) ? step.resources : [],
      status: 'pending' as const,
      skills_to_learn: Array.isArray(step.skills_to_learn) ? step.skills_to_learn : [],
      projects: Array.isArray(step.projects) ? step.projects : [],
      milestones: Array.isArray(step.milestones) ? step.milestones : [],
    }));

    return parsed;
  } catch (error) {
    console.error('Error generating roadmap with GROQ:', error);
    
    // Re-throw with more context
    if (error instanceof Error) {
      throw new Error(`Failed to generate roadmap: ${error.message}`);
    }
    throw new Error('Failed to generate roadmap: Unknown error');
  }
}

/**
 * Generate a fallback roadmap when AI generation fails
 */
export function generateFallbackRoadmap(inputs: RoadmapInputs): RoadmapResponse {
  return {
    steps: [
      {
        id: 1,
        title: "Foundation & Prerequisites",
        description: "Build fundamental knowledge and establish a strong foundation in core concepts",
        duration: "3-4 weeks",
        resources: [
          {
            title: "Online Learning Platform",
            type: "course",
            url: "https://www.freecodecamp.org"
          }
        ],
        skills_to_learn: ["Basic concepts", "Fundamentals"],
        projects: [
          {
            name: "Starter Project",
            description: "Create your first project to apply basic concepts"
          }
        ],
        milestones: ["Complete basic tutorials", "Set up environment"],
        status: "pending"
      },
      {
        id: 2,
        title: "Core Skills Development",
        description: "Master essential skills and tools required for your goal",
        duration: "4-6 weeks",
        resources: [
          {
            title: "Documentation",
            type: "documentation",
            url: "#"
          }
        ],
        skills_to_learn: ["Core skill 1", "Core skill 2"],
        projects: [
          {
            name: "Intermediate Project",
            description: "Build a project applying core skills"
          }
        ],
        milestones: ["Master fundamentals", "Build first real project"],
        status: "pending"
      },
      {
        id: 3,
        title: "Advanced Concepts",
        description: "Dive deeper into advanced topics and techniques",
        duration: "4-5 weeks",
        resources: [],
        skills_to_learn: ["Advanced topic 1", "Advanced topic 2"],
        projects: [],
        milestones: ["Complete advanced tutorials"],
        status: "pending"
      },
      {
        id: 4,
        title: "Specialization",
        description: "Focus on your specific area of interest",
        duration: "3-4 weeks",
        resources: [],
        skills_to_learn: ["Specialized skill"],
        projects: [],
        milestones: ["Master specialization"],
        status: "pending"
      },
      {
        id: 5,
        title: "Real-World Projects",
        description: "Build impressive projects for your portfolio",
        duration: "5-6 weeks",
        resources: [],
        skills_to_learn: ["Project management", "Best practices"],
        projects: [
          {
            name: "Portfolio Project",
            description: "Build a comprehensive project"
          }
        ],
        milestones: ["Complete portfolio"],
        status: "pending"
      },
      {
        id: 6,
        title: "Advanced Tools & Frameworks",
        description: "Learn industry-standard tools and frameworks",
        duration: "3-4 weeks",
        resources: [],
        skills_to_learn: ["Tool 1", "Framework 1"],
        projects: [],
        milestones: ["Master modern tools"],
        status: "pending"
      },
      {
        id: 7,
        title: "Best Practices & Optimization",
        description: "Learn professional best practices and optimization techniques",
        duration: "2-3 weeks",
        resources: [],
        skills_to_learn: ["Code quality", "Performance"],
        projects: [],
        milestones: ["Implement best practices"],
        status: "pending"
      },
      {
        id: 8,
        title: "Career Preparation",
        description: "Prepare for job search and interviews",
        duration: "2-3 weeks",
        resources: [
          {
            title: "Interview Prep",
            type: "course",
            url: "https://leetcode.com"
          }
        ],
        skills_to_learn: ["Interview skills", "Networking"],
        projects: [],
        milestones: ["Complete interview prep", "Submit applications"],
        status: "pending"
      }
    ],
    total_duration_months: 6,
    key_milestones: [
      "Complete fundamental skills",
      "Build portfolio projects",
      "Master advanced concepts",
      "Prepare for career"
    ],
    success_metrics: [
      "Complete all learning steps",
      "Build 3-5 projects",
      "Master required skills"
    ]
  };
}



