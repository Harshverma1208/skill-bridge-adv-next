import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Navigation } from '@/components/Navigation';
import { FeatureCard } from '@/components/FeatureCard';
import { StatsSection } from '@/components/StatsSection';
import { AIAssistant } from '@/components/AIAssistant';
import { Button } from '@/components/ui/button';
import { 
  Target, 
  BookOpen, 
  FileText, 
  TrendingUp, 
  Newspaper,
  ArrowRight,
  Sparkles,
  BarChart3,
  CheckCircle,
  Star,
  Users,
  Zap,
  Search
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import heroImage from '@/assets/hero-career-growth.jpg';

const Index = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const features = [
    {
      icon: Target,
      title: "AI Skill Gap Analysis",
      description: "Get personalized insights into your skills and discover what you need to learn next to reach your career goals.",
      buttonText: "Analyze Skills",
      gradient: true
    },
    {
      icon: Search,
      title: "Real-Time Job Search",
      description: "Search millions of job postings worldwide with advanced filters for location, remote work, and more.",
      buttonText: "Search Jobs",
      gradient: true
    },
    {
      icon: BookOpen,
      title: "Career Roadmaps",
      description: "Follow step-by-step learning paths tailored to your target role with curated resources and milestones.",
      buttonText: "Build Roadmap"
    },
    {
      icon: FileText,
      title: "Resume Optimizer",
      description: "Upload your resume and get AI-powered feedback to improve your ATS score and land more interviews.",
      buttonText: "Optimize Resume"
    },
    {
      icon: TrendingUp,
      title: "Job Market Trends",
      description: "Stay ahead with real-time insights on skill demand, salary trends, and emerging opportunities.",
      buttonText: "View Trends"
    },
    {
      icon: Newspaper,
      title: "Tech News Hub",
      description: "Keep up with the latest in tech, from AI breakthroughs to industry shifts that impact careers.",
      buttonText: "Read News"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32">
        {/* Enhanced Background with multiple layers */}
        <div className="absolute inset-0 z-0">
          <img 
            src={heroImage} 
            alt="Career Growth Visualization" 
            className="w-full h-full object-cover opacity-15"
          />
          {/* Multiple gradient layers for depth */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-secondary/15 to-accent/10"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-background/95 via-background/90 to-background/85"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-transparent to-background/80"></div>
        </div>
        
        {/* Floating elements for visual interest */}
        <div className="absolute inset-0 z-5 overflow-hidden">
          <div className="absolute top-20 left-10 w-32 h-32 bg-primary/10 rounded-full blur-3xl animate-float"></div>
          <div className="absolute top-40 right-20 w-24 h-24 bg-secondary/10 rounded-full blur-2xl animate-float" style={{ animationDelay: '1s' }}></div>
          <div className="absolute bottom-20 left-1/4 w-20 h-20 bg-accent/10 rounded-full blur-2xl animate-float" style={{ animationDelay: '2s' }}></div>
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-10">
            {/* Enhanced Badge */}
            <div className="inline-flex items-center px-6 py-3 rounded-full bg-gradient-to-r from-primary/20 to-secondary/20 backdrop-blur-md border border-primary/30 text-sm font-medium shadow-lg">
              <Sparkles className="w-4 h-4 text-primary mr-2 animate-pulse" />
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent font-semibold">
                AI-Powered Career Intelligence
              </span>
            </div>
            
            {/* Enhanced Main Headline */}
            <div className="space-y-6">
              <h1 className="text-5xl md:text-7xl lg:text-8xl font-extrabold leading-tight">
                <span className="bg-gradient-to-r from-foreground via-primary to-secondary bg-clip-text text-transparent">
                  Accelerate Your
                </span>
                <span className="block bg-gradient-to-r from-secondary via-accent to-primary bg-clip-text text-transparent">
                  Professional Journey
                </span>
              </h1>
              
              <p className="text-xl md:text-2xl text-muted-foreground max-w-4xl mx-auto leading-relaxed font-medium">
                Discover skill gaps, build learning roadmaps, explore companies, and optimize your career path with 
                <span className="text-primary font-semibold"> AI-powered insights</span> that adapt to your goals.
              </p>
            </div>

            {/* Enhanced CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              {user ? (
                <>
                  <Link to="/analyze">
                    <Button variant="hero" size="lg" className="text-lg px-10 py-6 shadow-2xl hover:shadow-primary/25">
                      <Target className="w-6 h-6 mr-3" />
                      Analyze My Skills
                      <ArrowRight className="w-6 h-6 ml-3 transition-transform group-hover:translate-x-1" />
                    </Button>
                  </Link>
                  
                  <Link to="/resume">
                    <Button variant="glass" size="lg" className="text-lg px-10 py-6 backdrop-blur-md">
                      <FileText className="w-6 h-6 mr-3" />
                      Upload Resume
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/auth">
                    <Button variant="hero" size="lg" className="text-lg px-10 py-6 shadow-2xl hover:shadow-primary/25 group">
                      <Target className="w-6 h-6 mr-3" />
                      Get Started Free
                      <ArrowRight className="w-6 h-6 ml-3 transition-transform group-hover:translate-x-1" />
                    </Button>
                  </Link>
                  
                  <Link to="/auth">
                    <Button variant="glass" size="lg" className="text-lg px-10 py-6 backdrop-blur-md">
                      <FileText className="w-6 h-6 mr-3" />
                      Sign Up Now
                    </Button>
                  </Link>
                </>
              )}
            </div>

            {/* Enhanced Feature Highlights */}
            <div className="flex flex-wrap justify-center gap-8 pt-12">
              <div className="flex items-center space-x-3 px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
                <BarChart3 className="w-5 h-5 text-primary" />
                <span className="text-foreground font-medium">Real-time Market Data</span>
              </div>
              <div className="flex items-center space-x-3 px-4 py-2 rounded-full bg-secondary/10 border border-secondary/20">
                <Sparkles className="w-5 h-5 text-secondary" />
                <span className="text-foreground font-medium">AI-Powered Insights</span>
              </div>
              <div className="flex items-center space-x-3 px-4 py-2 rounded-full bg-accent/10 border border-accent/20">
                <BookOpen className="w-5 h-5 text-accent" />
                <span className="text-foreground font-medium">10,000+ Free Resources</span>
              </div>
            </div>

            {/* Trust Indicators */}
            <div className="flex flex-wrap justify-center items-center gap-8 pt-8 text-muted-foreground">
              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium">50,000+ Professionals</span>
              </div>
              <div className="flex items-center space-x-2">
                <Star className="w-5 h-5 text-secondary" />
                <span className="text-sm font-medium">4.9/5 Rating</span>
              </div>
              <div className="flex items-center space-x-2">
                <Zap className="w-5 h-5 text-accent" />
                <span className="text-sm font-medium">Instant Results</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Enhanced Features Section */}
      <section className="py-24 bg-gradient-to-b from-background to-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-sm font-medium text-primary mb-6">
              <CheckCircle className="w-4 h-4 mr-2" />
              Comprehensive Tools
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Everything You Need to 
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent"> Succeed</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Comprehensive tools and insights to help you navigate your career journey with confidence and precision
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div 
                key={feature.title}
                className="animate-fade-up group"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <FeatureCard {...feature} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <StatsSection />

      {/* Enhanced AI Assistant Section */}
      <section className="py-24 bg-gradient-to-br from-muted/30 via-background to-primary/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-secondary/10 border border-secondary/20 text-sm font-medium text-secondary mb-6">
              <Sparkles className="w-4 h-4 mr-2" />
              Powered by Gemini AI
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Your Personal 
              <span className="bg-gradient-to-r from-secondary to-accent bg-clip-text text-transparent"> Career Assistant</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Get personalized insights and recommendations powered by advanced AI technology
            </p>
          </div>
          <AIAssistant />
        </div>
      </section>

      {/* Enhanced CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-secondary/15 to-accent/10"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-transparent to-background/90"></div>
        <div className="relative z-10 max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-sm font-medium text-white mb-8">
            <Star className="w-4 h-4 mr-2" />
            Join Thousands of Professionals
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Ready to Transform Your 
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent"> Career?</span>
          </h2>
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
            Join thousands of professionals who have accelerated their careers with SkillBridge Next
          </p>
          
          <div className="space-y-4 sm:space-y-0 sm:space-x-6 sm:flex sm:justify-center">
            <Link to={user ? "/analyze" : "/auth"}>
              <Button variant="hero" size="lg" className="w-full sm:w-auto text-lg px-10 py-6 shadow-2xl hover:shadow-primary/25">
                Start Free Analysis
                <ArrowRight className="w-6 h-6 ml-3" />
              </Button>
            </Link>
            <Link to={user ? "/roadmaps" : "/auth"}>
              <Button variant="glass" size="lg" className="w-full sm:w-auto text-lg px-10 py-6 backdrop-blur-md">
                Create Roadmap
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Enhanced Footer */}
      <footer className="bg-gradient-to-b from-muted/50 to-muted/80 border-t border-border py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-6">
              <div className="w-10 h-10 gradient-hero rounded-xl flex items-center justify-center shadow-lg">
                <Target className="w-6 h-6 text-white" />
              </div>
              <span className="font-bold text-2xl bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                SkillBridge Next
              </span>
            </div>
            <p className="text-muted-foreground text-lg font-medium">
              Accelerating careers with AI-powered insights
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;