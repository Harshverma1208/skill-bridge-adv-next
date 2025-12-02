import { useState, useEffect } from 'react';
import { Navigation } from '@/components/Navigation';
import { NewsCard } from '@/components/NewsCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Bookmark, RefreshCw, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export default function TechNews() {
  const [news, setNews] = useState<any[]>([]);
  const [filteredNews, setFilteredNews] = useState<any[]>([]);
  const [themes, setThemes] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [savedArticles, setSavedArticles] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const STATIC_THEMES: Record<string, any[]> = {
    all: [
      {
        name: 'AI Breakthroughs',
        summary: 'Key developments in AI research, models, and enterprise adoption.',
        articles: [
          {
            headline: 'OpenAI unveils GPT-4.2 Turbo with 1M token context window',
            summary: 'The new GPT series delivers faster reasoning for enterprise copilots and longer product requirement inputs.',
            url: 'https://openai.com/blog',
            source: 'OpenAI Blog',
            sentiment: 'positive'
          },
          {
            headline: 'Google DeepMind releases Gymnasium 3 for multimodal agents',
            summary: 'Gymnasium 3 lets teams benchmark audio, vision, and text agents across 50+ tasks.',
            url: 'https://deepmind.google/discover',
            source: 'Google DeepMind',
            sentiment: 'neutral'
          },
          {
            headline: 'Anthropic Claude 3.6 Sonnet now powers Notion AI upgrades',
            summary: 'Notion rolled out faster summarization and calendar agents backed by Claude 3.6.',
            url: 'https://www.notion.so/blog',
            source: 'Notion',
            sentiment: 'positive'
          }
        ]
      },
      {
        name: 'Dev Productivity',
        summary: 'Tooling boosts that impact modern engineering teams.',
        articles: [
          {
            headline: 'Vercel ships Turbopack 2.0 with 5x faster hot reloads',
            summary: 'Next.js developers can now opt into the stable bundler for large monorepos.',
            url: 'https://vercel.com/blog',
            source: 'Vercel',
            sentiment: 'positive'
          },
          {
            headline: 'GitHub Copilot Workspace enters public beta',
            summary: 'Workspace can now plan, draft, and commit code changes from natural-language tickets.',
            url: 'https://github.blog',
            source: 'GitHub',
            sentiment: 'positive'
          },
          {
            headline: 'JetBrains previews Fleet 2 with built-in AI reviewer',
            summary: 'Fleet 2 integrates code review suggestions that spot regressions before CI runs.',
            url: 'https://blog.jetbrains.com',
            source: 'JetBrains',
            sentiment: 'neutral'
          }
        ]
      },
      {
        name: 'Cloud & Infrastructure',
        summary: 'Cloud cost, security, and infra-as-code updates.',
        articles: [
          {
            headline: 'AWS introduces Graviton5 instances tuned for GenAI serving',
            summary: 'The new chips promise 40% better price/perf for vector databases and LLM inference.',
            url: 'https://aws.amazon.com/blogs/aws',
            source: 'AWS News',
            sentiment: 'positive'
          },
          {
            headline: 'Microsoft ships Azure Boost for IO-intensive workloads',
            summary: 'Azure Boost separates network/storage processing and cuts latency by up to 60%.',
            url: 'https://azure.microsoft.com/en-us/blog/',
            source: 'Azure Blog',
            sentiment: 'positive'
          }
        ]
      }
    ],
    technology: [],
    ai: [],
    development: []
  };

  STATIC_THEMES.technology = STATIC_THEMES.all;
  STATIC_THEMES.ai = [STATIC_THEMES.all[0]];
  STATIC_THEMES.development = [STATIC_THEMES.all[1]];

  // Fetch news from Supabase
  useEffect(() => {
    fetchNews();
    if (user) {
      fetchSavedArticles();
    }
  }, [selectedCategory, user]);

  // Filter news based on search
  useEffect(() => {
    let filtered = news;

    if (searchTerm) {
      filtered = filtered.filter(article =>
        article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.content?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredNews(filtered);
  }, [news, searchTerm]);

  const fetchNews = async () => {
    setIsLoading(true);
    const themesForCategory = STATIC_THEMES[selectedCategory as keyof typeof STATIC_THEMES] || STATIC_THEMES.all;
    const timestamp = new Date().toISOString();
    setThemes(themesForCategory);
    setNews(
      themesForCategory.flatMap((theme) =>
        theme.articles.map((article: any, idx: number) => ({
          id: `${theme.name}-${idx}`,
          title: article.headline,
          content: article.summary,
          url: article.url,
          source: article.source,
          theme: theme.name,
          sentiment: article.sentiment || 'neutral',
          published_at: timestamp,
        }))
      )
    );
    setIsLoading(false);
  };

  const fetchSavedArticles = async () => {
    if (!user) return;

    try {
      const { data } = await supabase
        .from('user_news_bookmarks')
        .select('news_id')
        .eq('user_id', user.id);

      setSavedArticles(data?.map(item => item.news_id) || []);
    } catch (error) {
      console.error('Error fetching saved articles:', error);
    }
  };

  const refreshNews = async () => {
    setIsRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 600));
    await fetchNews();
    toast({
      title: 'News Updated',
      description: 'Refreshed the static tech briefing.',
    });
    setIsRefreshing(false);
  };

  const toggleSaveArticle = async (articleId: string) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to save articles",
        variant: "destructive",
      });
      return;
    }

    try {
      const isSaved = savedArticles.includes(articleId);
      
      if (isSaved) {
        await supabase
          .from('user_news_bookmarks')
          .delete()
          .eq('user_id', user.id)
          .eq('news_id', articleId);
        
        setSavedArticles(prev => prev.filter(id => id !== articleId));
        toast({ title: "Article removed from saved items" });
      } else {
        await supabase
          .from('user_news_bookmarks')
          .insert({
            user_id: user.id,
            news_id: articleId
          });
        
        setSavedArticles(prev => [...prev, articleId]);
        toast({ title: "Article saved successfully" });
      }
    } catch (error) {
      console.error('Error toggling bookmark:', error);
      toast({
        title: "Error",
        description: "Failed to save article. Please try again.",
        variant: "destructive",
      });
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      technology: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
      ai: 'bg-purple-500/10 text-purple-600 border-purple-500/20',
      development: 'bg-green-500/10 text-green-600 border-green-500/20',
      default: 'bg-gray-500/10 text-gray-600 border-gray-500/20'
    };
    return colors[category as keyof typeof colors] || colors.default;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5">
        <Navigation />
        <main className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Loading Latest Tech News</h3>
              <p className="text-muted-foreground">Fetching the latest updates for you...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5">
      <Navigation />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="glass-card border-glass-border p-8 mb-8">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
                Tech News Hub
              </h1>
              <p className="text-xl text-muted-foreground">
                Stay updated with the latest technology trends and industry insights
              </p>
            </div>

            {/* Search and Refresh */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search news articles..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 glass-card border-glass-border"
                />
              </div>
              <Button 
                onClick={refreshNews} 
                disabled={isRefreshing}
                className="whitespace-nowrap"
              >
                {isRefreshing ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <RefreshCw className="h-4 w-4 mr-2" />
                )}
                Refresh News
              </Button>
              {user && (
                <Button variant="outline" className="whitespace-nowrap">
                  <Bookmark className="h-4 w-4 mr-2" />
                  Saved ({savedArticles.length})
                </Button>
              )}
            </div>

            {/* Category Tabs */}
            <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="mb-8">
              <TabsList className="grid w-full grid-cols-4 glass-card border-glass-border">
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="technology">Technology</TabsTrigger>
                <TabsTrigger value="ai">AI & ML</TabsTrigger>
                <TabsTrigger value="development">Development</TabsTrigger>
              </TabsList>

              <TabsContent value={selectedCategory} className="mt-6">
                {themes.length > 0 ? (
                  <div className="space-y-6">
                    {themes.map((theme) => (
                      <div key={theme.name} className="glass-card border-glass-border p-4 space-y-2">
                        <div className="flex items-center justify-between gap-4">
                          <h3 className="text-xl font-semibold">{theme.name}</h3>
                          <p className="text-sm text-muted-foreground">{theme.summary}</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                          {theme.articles.map((article: any, idx: number) => (
                            <NewsCard
                              key={`${theme.name}-${idx}`}
                              article={{
                                id: `${theme.name}-${idx}`,
                                title: article.headline,
                                content: article.summary,
                                url: article.url,
                                source: article.source,
                                category: selectedCategory,
                                published_at: new Date().toISOString()
                              }}
                              isSaved={savedArticles.includes(`${theme.name}-${idx}`)}
                              onToggleSave={() => toggleSaveArticle(`${theme.name}-${idx}`)}
                              categoryColor={getCategoryColor(selectedCategory)}
                              formatDate={() => ''}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground mb-4">
                      {searchTerm ? 'No articles found matching your search.' : 'No articles available in this category.'}
                    </p>
                    <Button onClick={refreshNews} variant="outline">
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Refresh News
                    </Button>
                  </div>
                )}
              </TabsContent>
            </Tabs>

            {/* Trending Topics */}
            <div className="mt-12">
              <h2 className="text-2xl font-bold mb-6">Trending Topics</h2>
              <div className="flex flex-wrap gap-2">
                {['AI Revolution', 'Web3', 'Cloud Computing', 'Cybersecurity', 'DevOps', 'Machine Learning', 'Blockchain', 'React 19'].map((topic) => (
                  <span
                    key={topic}
                    className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm border border-primary/20 cursor-pointer hover:bg-primary/20 transition-colors"
                    onClick={() => setSearchTerm(topic)}
                  >
                    #{topic}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}