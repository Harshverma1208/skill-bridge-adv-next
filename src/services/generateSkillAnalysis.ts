/**
 * Service to generate comprehensive skill gap analysis using GROQ AI
 */

export interface SkillAnalysisInputs {
  targetRole: string;
  currentExperience: string;
  currentSkills: string[]; // Array of skill strings
  targetIndustry?: string;
}

export interface SkillAnalysisResponse {
  current_knowledge_summary: string;
  existing_skill_strengths: string[];
  estimated_competency_level: string;
  missing_skills: {
    core_skills: string[];
    technologies: string[];
    tools: string[];
    concepts: string[];
  };
  priority_levels: {
    high_priority: string[];
    medium_priority: string[];
    low_priority: string[];
  };
  recommended_learning_path: Array<{
    step: number;
    title: string;
    description: string;
    duration: string;
  }>;
  project_recommendations: Array<{
    title: string;
    description: string;
    skills_practiced: string[];
  }>;
  resource_recommendations: Array<{
    title: string;
    type: string;
    url: string;
    description: string;
  }>;
  timeline_estimate: string;
  overall_readiness_score: number; // 0-100
}

/**
 * Generate comprehensive skill gap analysis using GROQ API
 */
export async function generateSkillAnalysis(
  inputs: SkillAnalysisInputs
): Promise<SkillAnalysisResponse> {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;

  if (!apiKey) {
    throw new Error(
      'GROQ API key is not configured. Please add VITE_GROQ_API_KEY to your .env file.'
    );
  }

  // Construct the comprehensive prompt
  const prompt = `You are an Expert Skill Gap Analyst and Career Strategist.

Using the provided user inputs, generate a complete and structured SKILL ANALYSIS.

Return ONLY valid JSON in this EXACT format:

{
  "current_knowledge_summary": "A comprehensive 2-3 sentence summary of the user's current knowledge and experience level",
  "existing_skill_strengths": ["Strength 1", "Strength 2", "Strength 3"],
  "estimated_competency_level": "Beginner|Intermediate|Advanced|Expert",
  "missing_skills": {
    "core_skills": ["Core skill 1", "Core skill 2"],
    "technologies": ["Technology 1", "Technology 2"],
    "tools": ["Tool 1", "Tool 2"],
    "concepts": ["Concept 1", "Concept 2"]
  },
  "priority_levels": {
    "high_priority": ["Critical skill 1", "Critical skill 2"],
    "medium_priority": ["Important skill 1", "Important skill 2"],
    "low_priority": ["Nice-to-have skill 1", "Nice-to-have skill 2"]
  },
  "recommended_learning_path": [
    {
      "step": 1,
      "title": "Step title",
      "description": "What to learn and why",
      "duration": "2-3 weeks"
    }
  ],
  "project_recommendations": [
    {
      "title": "Project name",
      "description": "What to build",
      "skills_practiced": ["Skill 1", "Skill 2"]
    }
  ],
  "resource_recommendations": [
    {
      "title": "Resource name",
      "type": "course|documentation|book|video|tutorial",
      "url": "https://example.com",
      "description": "Why this resource is valuable"
    }
  ],
  "timeline_estimate": "X months to reach job-ready level",
  "overall_readiness_score": 75
}

User Inputs:
- Target Role: ${inputs.targetRole}
- Current Experience: ${inputs.currentExperience}
- Current Skills: ${inputs.currentSkills.join(', ')}
${inputs.targetIndustry ? `- Target Industry: ${inputs.targetIndustry}` : ''}

REQUIREMENTS:
- Provide specific, actionable analysis
- Be realistic about skill gaps
- Prioritize skills based on market demand
- Include 4-6 steps in learning path
- Suggest 3-5 practical projects
- Recommend 5-8 quality resources with real URLs
- Calculate readiness score (0-100) based on current skills vs requirements
- Make timeline realistic based on experience level
- Consider industry-specific requirements if provided
- Focus on practical, marketable skills

Return ONLY valid JSON, no markdown formatting.`;

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'llama3-70b-8192',
        temperature: 0.7,
        messages: [
          {
            role: 'system',
            content:
              'You are an expert career analyst and skill gap strategist. Always return valid JSON only.',
          },
          {
            role: 'user',
            content: prompt,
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
    let parsed: SkillAnalysisResponse;
    try {
      parsed = typeof content === 'string' ? JSON.parse(content) : content;
    } catch (parseError) {
      console.error('Failed to parse GROQ response:', content);
      throw new Error('Invalid JSON response from GROQ API');
    }

    // Validate response structure
    if (!parsed.current_knowledge_summary || !parsed.missing_skills) {
      throw new Error('Invalid skill analysis structure: missing required fields');
    }

    // Ensure all arrays exist
    parsed.existing_skill_strengths = Array.isArray(parsed.existing_skill_strengths)
      ? parsed.existing_skill_strengths
      : [];
    parsed.recommended_learning_path = Array.isArray(parsed.recommended_learning_path)
      ? parsed.recommended_learning_path
      : [];
    parsed.project_recommendations = Array.isArray(parsed.project_recommendations)
      ? parsed.project_recommendations
      : [];
    parsed.resource_recommendations = Array.isArray(parsed.resource_recommendations)
      ? parsed.resource_recommendations
      : [];

    // Ensure missing_skills object structure
    if (!parsed.missing_skills.core_skills) {
      parsed.missing_skills.core_skills = [];
    }
    if (!parsed.missing_skills.technologies) {
      parsed.missing_skills.technologies = [];
    }
    if (!parsed.missing_skills.tools) {
      parsed.missing_skills.tools = [];
    }
    if (!parsed.missing_skills.concepts) {
      parsed.missing_skills.concepts = [];
    }

    // Ensure priority_levels object structure
    if (!parsed.priority_levels) {
      parsed.priority_levels = {
        high_priority: [],
        medium_priority: [],
        low_priority: [],
      };
    }

    // Ensure score is a number between 0-100
    parsed.overall_readiness_score =
      typeof parsed.overall_readiness_score === 'number'
        ? Math.max(0, Math.min(100, parsed.overall_readiness_score))
        : 50;

    return parsed;
  } catch (error) {
    console.error('Error generating skill analysis with GROQ:', error);

    // Re-throw with more context
    if (error instanceof Error) {
      throw new Error(`Failed to generate skill analysis: ${error.message}`);
    }
    throw new Error('Failed to generate skill analysis: Unknown error');
  }
}

/**
 * Generate a fallback skill analysis when AI generation fails
 */
export function generateFallbackAnalysis(
  inputs: SkillAnalysisInputs
): SkillAnalysisResponse {
  const skillCount = inputs.currentSkills.length;
  const baseScore = Math.min(85, 30 + skillCount * 5);

  return {
    current_knowledge_summary: `Based on your profile, you have ${skillCount} skills in your current toolkit for the ${inputs.targetRole} role. This provides a solid foundation, but there are key areas to develop.`,
    existing_skill_strengths: inputs.currentSkills.slice(0, 5),
    estimated_competency_level:
      skillCount < 3 ? 'Beginner' : skillCount < 8 ? 'Intermediate' : 'Advanced',
    missing_skills: {
      core_skills: [
        'Advanced problem solving',
        'System design',
        'Best practices implementation',
      ],
      technologies: ['Modern frameworks', 'Cloud platforms', 'CI/CD tools'],
      tools: ['Version control', 'Development tools', 'Testing frameworks'],
      concepts: ['Design patterns', 'Architecture', 'Performance optimization'],
    },
    priority_levels: {
      high_priority: ['Core technology stack', 'Essential frameworks', 'Version control'],
      medium_priority: ['Testing', 'DevOps basics', 'Cloud fundamentals'],
      low_priority: ['Advanced optimization', 'Specialized tools', 'Nice-to-have skills'],
    },
    recommended_learning_path: [
      {
        step: 1,
        title: 'Master Core Fundamentals',
        description: 'Build a strong foundation in the essential technologies',
        duration: '4-6 weeks',
      },
      {
        step: 2,
        title: 'Learn Framework & Tools',
        description: 'Gain proficiency in industry-standard tools',
        duration: '6-8 weeks',
      },
      {
        step: 3,
        title: 'Build Real Projects',
        description: 'Apply knowledge through practical projects',
        duration: '8-10 weeks',
      },
      {
        step: 4,
        title: 'Advanced Concepts',
        description: 'Study design patterns and best practices',
        duration: '4-6 weeks',
      },
    ],
    project_recommendations: [
      {
        title: 'Portfolio Website',
        description: 'Create a professional portfolio showcasing your work',
        skills_practiced: ['Design', 'Development', 'Deployment'],
      },
      {
        title: 'Full-Stack Application',
        description: 'Build a complete application with frontend and backend',
        skills_practiced: ['Full-stack development', 'Database', 'API design'],
      },
      {
        title: 'Open Source Contribution',
        description: 'Contribute to an open source project in your field',
        skills_practiced: ['Collaboration', 'Code review', 'Best practices'],
      },
    ],
    resource_recommendations: [
      {
        title: 'Official Documentation',
        type: 'documentation',
        url: 'https://developer.mozilla.org',
        description: 'Comprehensive guides and references',
      },
      {
        title: 'Online Learning Platform',
        type: 'course',
        url: 'https://www.freecodecamp.org',
        description: 'Free interactive coding tutorials',
      },
      {
        title: 'YouTube Tutorials',
        type: 'video',
        url: 'https://www.youtube.com',
        description: 'Visual learning resources',
      },
    ],
    timeline_estimate: '4-6 months to reach job-ready level',
    overall_readiness_score: baseScore,
  };
}



