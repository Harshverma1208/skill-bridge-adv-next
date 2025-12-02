import { TrendingUp, Users, BookOpen, Award, Star, Zap, Target, Globe } from 'lucide-react';

export const StatsSection = () => {
  const stats = [
    {
      icon: Users,
      value: "50,000+",
      label: "Active Professionals",
      color: "text-primary",
      gradient: "from-primary to-primary/80"
    },
    {
      icon: TrendingUp,
      value: "98%",
      label: "Success Rate",
      color: "text-secondary",
      gradient: "from-secondary to-secondary/80"
    },
    {
      icon: BookOpen,
      value: "15,000+",
      label: "Free Resources",
      color: "text-accent",
      gradient: "from-accent to-accent/80"
    },
    {
      icon: Award,
      value: "750+",
      label: "Partner Companies",
      color: "text-primary",
      gradient: "from-primary to-secondary"
    }
  ];

  return (
    <section className="py-24 bg-gradient-to-br from-muted/20 via-background to-primary/5 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-10 left-10 w-32 h-32 bg-primary/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 right-10 w-40 h-40 bg-secondary/5 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-60 h-60 bg-accent/5 rounded-full blur-3xl"></div>
      </div>
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-sm font-medium text-primary mb-6">
            <Star className="w-4 h-4 mr-2" />
            Trusted by Professionals
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Join Thousands of 
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent"> Successful Careers</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Our AI-powered platform has helped professionals worldwide accelerate their career growth and achieve their goals
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div 
                key={index}
                className="text-center space-y-6 animate-fade-up group"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex justify-center">
                  <div className={`w-20 h-20 glass-card rounded-3xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-500 group-hover:scale-110 relative overflow-hidden`}>
                    {/* Gradient background */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-0 group-hover:opacity-20 transition-opacity duration-500`}></div>
                    <Icon className={`w-10 h-10 ${stat.color} relative z-10 transition-all duration-500 group-hover:scale-110`} />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-4xl font-bold text-foreground group-hover:text-primary transition-colors duration-300">
                    {stat.value}
                  </div>
                  <div className="text-sm text-muted-foreground font-medium">
                    {stat.label}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Additional trust indicators */}
        <div className="mt-16 pt-16 border-t border-border/50">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                <div className="w-16 h-16 bg-gradient-to-br from-green-500/10 to-green-600/20 rounded-2xl flex items-center justify-center">
                  <Zap className="w-8 h-8 text-green-600" />
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold text-foreground mb-2">Instant Results</div>
                <div className="text-sm text-muted-foreground">Get personalized insights in seconds</div>
              </div>
            </div>
            
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500/10 to-blue-600/20 rounded-2xl flex items-center justify-center">
                  <Target className="w-8 h-8 text-blue-600" />
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold text-foreground mb-2">Precision Focused</div>
                <div className="text-sm text-muted-foreground">AI-powered accuracy for your goals</div>
              </div>
            </div>
            
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500/10 to-purple-600/20 rounded-2xl flex items-center justify-center">
                  <Globe className="w-8 h-8 text-purple-600" />
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold text-foreground mb-2">Global Reach</div>
                <div className="text-sm text-muted-foreground">Access opportunities worldwide</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};