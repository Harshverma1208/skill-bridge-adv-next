interface GroqNewsTheme {
  name: string;
  summary: string;
  articles: Array<{
    headline: string;
    summary: string;
    url: string;
    source: string;
    sentiment?: string;
  }>;
}

interface GroqNewsResponse {
  themes: GroqNewsTheme[];
}

const NEWS_PROMPT = (category: string) => `
You are a tech news curator. Provide the latest technology news for ${category || 'general technology'}.
Return JSON with this exact structure:
{
  "themes": [
    {
      "name": "AI Breakthroughs",
      "summary": "1 sentence overview of theme",
      "articles": [
        {
          "headline": "Title",
          "summary": "Concise summary (max 40 words)",
          "url": "https://reputable-source.com/article",
          "source": "Publisher Name",
          "sentiment": "positive|neutral|negative"
        }
      ]
    }
  ]
}
Use real data from reputable sources (e.g., The Verge, TechCrunch, Wired, MIT Tech Review). Include actual article URLs published within the last 48 hours.
`;

export async function fetchGroqTechNews(category: string): Promise<GroqNewsTheme[]> {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;
  if (!apiKey) {
    throw new Error('Groq API key is missing');
  }

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'llama-3.1-70b-versatile',
      temperature: 0.3,
      messages: [
        { role: 'system', content: 'You are an expert technology news editor.' },
        { role: 'user', content: NEWS_PROMPT(category) },
      ],
      response_format: { type: 'json_object' },
    }),
  });

  if (!response.ok) {
    throw new Error(`Groq news API error: ${response.status}`);
  }

  const body = await response.json();
  const content = body?.choices?.[0]?.message?.content;
  const parsed: GroqNewsResponse = typeof content === 'string' ? JSON.parse(content) : content;

  if (!parsed?.themes) {
    throw new Error('Groq response missing themes');
  }

  return parsed.themes;
}

interface GroqSkillResponse {
  skill_gaps: string[];
  recommendations: string[];
  market_data: Array<{ skill: string; demand: number; growth: number }>;
}

export async function fetchGroqSkillIdeas(formData: { targetRole: string; experienceLevel: string; currentSkills: string[]}) {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;
  if (!apiKey) {
    throw new Error('Groq API key is missing');
  }

  const prompt = `
You are a career coach. Based on this profile:
- Target role: ${formData.targetRole}
- Experience level: ${formData.experienceLevel}
- Current skills: ${formData.currentSkills.join(', ') || 'none'}

Return strict JSON:
{
  "skill_gaps": ["skill1", "skill2"],
  "recommendations": ["sentence1", "sentence2"],
  "market_data": [
    { "skill": "React", "demand": 92, "growth": 15 },
    ...
  ]
}
Ensure demand/growth are whole numbers between 50 and 100.
`;

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'llama-3.1-70b-versatile',
      temperature: 0.4,
      messages: [
        { role: 'system', content: 'You are an expert career coach for software roles.' },
        { role: 'user', content: prompt },
      ],
      response_format: { type: 'json_object' },
    }),
  });

  if (!response.ok) {
    throw new Error(`Groq skill API error: ${response.status}`);
  }

  const body = await response.json();
  const content = body?.choices?.[0]?.message?.content;
  const parsed: GroqSkillResponse = typeof content === 'string' ? JSON.parse(content) : content;
  return parsed;
}

