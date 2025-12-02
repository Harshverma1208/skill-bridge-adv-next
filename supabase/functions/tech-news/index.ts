import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const geminiApiKey = "your_gemini_api_key_here";
const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// RSS feeds for tech news
const RSS_FEEDS = [
  { url: 'https://techcrunch.com/feed/', source: 'TechCrunch', category: 'technology' },
  { url: 'https://feeds.feedburner.com/venturebeat/SZYF', source: 'VentureBeat', category: 'ai' },
  { url: 'https://www.wired.com/feed/rss', source: 'Wired', category: 'technology' },
  { url: 'https://feeds.feedburner.com/oreilly/radar', source: "O'Reilly", category: 'development' }
];

async function parseRSSFeed(feedUrl: string): Promise<any[]> {
  try {
    const response = await fetch(feedUrl);
    const xmlText = await response.text();
    
    // Simple XML parsing for RSS (basic implementation)
    const items: any[] = [];
    const itemRegex = /<item>(.*?)<\/item>/gs;
    let match;
    
    while ((match = itemRegex.exec(xmlText)) !== null) {
      const itemXML = match[1];
      
      const titleMatch = itemXML.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>|<title>(.*?)<\/title>/);
      const linkMatch = itemXML.match(/<link>(.*?)<\/link>/);
      const descMatch = itemXML.match(/<description><!\[CDATA\[(.*?)\]\]><\/description>|<description>(.*?)<\/description>/);
      const pubDateMatch = itemXML.match(/<pubDate>(.*?)<\/pubDate>/);
      
      if (titleMatch && linkMatch) {
        items.push({
          title: titleMatch[1] || titleMatch[2] || '',
          link: linkMatch[1] || '',
          description: (descMatch?.[1] || descMatch?.[2] || '').replace(/<[^>]*>/g, '').substring(0, 200),
          pubDate: pubDateMatch?.[1] || new Date().toISOString()
        });
      }
    }
    
    return items.slice(0, 5); // Limit to 5 items per feed
  } catch (error) {
    console.error(`Failed to parse RSS feed ${feedUrl}:`, error);
    return [];
  }
}

async function enhanceNewsWithAI(newsItems: any[]): Promise<any[]> {
  if (!geminiApiKey || newsItems.length === 0) return newsItems;

  try {
    const newsText = newsItems.map((item, index) => `${index}: Title: ${item.title}\nDescription: ${item.description}`).join('\n\n');
    
    const prompt = `
Analyze and enhance the following tech news articles. For each article, provide a relevance score (0-100) for software developers and tech professionals, and categorize by importance.

Return ONLY valid JSON with this structure:
{
  "enhanced_articles": [
    {
      "index": 0,
      "relevance_score": 85,
      "summary": "Brief technical summary",
      "tags": ["AI", "Machine Learning"],
      "priority": "high"
    }
  ]
}

News Articles:
${newsText}
`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${geminiApiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.3, maxOutputTokens: 2048 }
      }),
    });

    if (response.ok) {
      const data = await response.json();
      const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const cleanResponse = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const aiAnalysis = JSON.parse(cleanResponse);
      
      // Enhance news items with AI insights
      return newsItems.map((item, index) => {
        const enhancement = aiAnalysis.enhanced_articles?.find((e: any) => e.index === index);
        return {
          ...item,
          ai_summary: enhancement?.summary || item.description,
          relevance_score: enhancement?.relevance_score || 50,
          tags: enhancement?.tags || ['Technology'],
          priority: enhancement?.priority || 'medium'
        };
      }).sort((a, b) => (b.relevance_score || 0) - (a.relevance_score || 0));
    }
  } catch (error) {
    console.error('AI enhancement failed:', error);
  }
  
  return newsItems;
}

interface ThemedNewsResult {
  themes: Array<{ name: string; articles: Array<{ headline: string; summary: string; url: string }> }>;
}

async function groupNewsIntoThemes(newsItems: any[]): Promise<ThemedNewsResult> {
  const prompt = `
You are a tech news summarizer.
Input: Latest tech news headlines with snippet text.

Task:
- Group into 3–5 themes (AI, Cloud, Security, Careers, Startups).
- For each theme, return concise bullet summaries.
- Output JSON only.

Schema:
{
  "themes": [
    { "name": "string", "articles": [{ "headline": "string", "summary": "string", "url": "string" }] }
  ]
}

Items: ${JSON.stringify(newsItems.map((n) => ({ headline: n.title, snippet: n.description || n.content || '', url: n.link || n.url }))).slice(0, 6000)}
`;

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${geminiApiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.3, maxOutputTokens: 2048 }
    }),
  });

  if (!response.ok) throw new Error(`Gemini API error: ${response.status}`);
  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  return JSON.parse(clean) as ThemedNewsResult;
}

async function getCachedThemes(category: string): Promise<ThemedNewsResult | null> {
  try {
    const fourHoursAgo = new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString();
    const { data } = await supabase
      .from('tech_news_cache')
      .select('result, last_updated')
      .eq('category', category)
      .gte('last_updated', fourHoursAgo)
      .maybeSingle();
    return (data?.result as ThemedNewsResult) || null;
  } catch {
    return null;
  }
}

async function setCachedThemes(category: string, result: ThemedNewsResult): Promise<void> {
  try {
    await supabase.from('tech_news_cache').upsert({
      category,
      result,
      last_updated: new Date().toISOString()
    });
  } catch {
    // ignore cache errors
  }
}

async function fetchAndProcessNews(): Promise<void> {
  console.log('Fetching tech news from RSS feeds...');
  
  const allArticles: any[] = [];
  
  for (const feed of RSS_FEEDS) {
    try {
      const articles = await parseRSSFeed(feed.url);
      const articlesWithSource = articles.map(article => ({
        ...article,
        source: feed.source,
        category: feed.category
      }));
      allArticles.push(...articlesWithSource);
    } catch (error) {
      console.error(`Error processing feed from ${feed.source}:`, error);
    }
  }
  
  // Enhance all articles with AI
  const enhancedArticles = await enhanceNewsWithAI(allArticles);
  
  // Insert enhanced articles
  for (const article of enhancedArticles) {
    try {
      // Check if article already exists
      const { data: existing } = await supabase
        .from('news')
        .select('id')
        .eq('url', article.link)
        .single();
        
      if (!existing) {
        // Insert new article with AI enhancements
        await supabase
          .from('news')
          .insert({
            title: article.title,
            content: article.ai_summary || article.description,
            url: article.link,
            source: article.source,
            category: article.category,
            published_at: new Date(article.pubDate).toISOString()
          });
      }
    } catch (error) {
      console.error('Error inserting article:', error);
    }
  }
  
  console.log(`Processed ${enhancedArticles.length} total articles with AI enhancement`);
}

async function getStoredNews(category?: string): Promise<any[]> {
  let query = supabase
    .from('news')
    .select('*')
    .order('published_at', { ascending: false })
    .limit(20);
    
  if (category && category !== 'all') {
    query = query.eq('category', category);
  }
  
  const { data, error } = await query;
  
  if (error) {
    console.error('Error fetching news:', error);
    return [];
  }
  
  return data || [];
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const contentType = req.headers.get('content-type') || '';
    const body = contentType.includes('application/json') ? await req.json().catch(() => ({})) : {};
    const action: string = body.action || 'themes';
    const category: string = body.category || 'all';
    const refreshCache: boolean = body.refreshCache || false;

    if (action === 'refresh') {
      await fetchAndProcessNews();
      return new Response(JSON.stringify({ message: 'News refreshed successfully' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (action === 'themes') {
      if (!refreshCache) {
        const cached = await getCachedThemes(category);
        if (cached) {
          return new Response(JSON.stringify(cached), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }
      }

      // Prefer stored news to reduce external calls
      let stored = await getStoredNews(category);
      if (stored.length === 0) {
        await fetchAndProcessNews();
        stored = await getStoredNews(category);
      }

      const items = stored.slice(0, 30).map((n) => ({ title: n.title, description: n.content, link: n.url }));
      const themed = await groupNewsIntoThemes(items);
      await setCachedThemes(category, themed);
      return new Response(JSON.stringify(themed), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    // Fallback: return latest stored news
    const news = await getStoredNews(category);
    return new Response(JSON.stringify({ news }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

  } catch (error) {
    console.error('Error in tech-news function:', error);
    return new Response(JSON.stringify({ error: error.message || 'Failed to process tech news' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});