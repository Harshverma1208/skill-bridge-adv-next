import { LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  buttonText: string;
  gradient?: boolean;
}

const getRouteFromTitle = (title: string): string => {
  const routeMap: Record<string, string> = {
    'AI Skill Gap Analysis': '/analyze',
    'Career Roadmaps': '/roadmaps',
    'Resume Optimizer': '/resume',
    'Job Market Trends': '/trends',
    'Tech News Hub': '/news',
    'Real-Time Job Search': '/job-search'
  };
  return routeMap[title] || '/';
};

export const FeatureCard = ({ 
  icon: Icon, 
  title, 
  description, 
  buttonText,
  gradient = false 
}: FeatureCardProps) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  const handleClick = () => {
    const route = getRouteFromTitle(title);
    
    // Check if authentication is required for certain features
    const authRequiredRoutes = ['/analyze', '/roadmaps', '/resume'];
    
    if (authRequiredRoutes.includes(route) && !user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to access this feature.",
        variant: "destructive",
      });
      navigate('/auth');
      return;
    }
    
    navigate(route);
  };

  return (
    <Card className={`p-8 glass-card-hover float-card border-glass-border group cursor-pointer relative overflow-hidden transition-all duration-500 hover:shadow-xl`} onClick={handleClick}>
      {/* Background gradient overlay */}
      {gradient && (
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
      )}
      
      <div className="relative z-10 space-y-6">
        {/* Enhanced Icon */}
        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-500 group-hover:scale-110 ${
          gradient 
            ? 'gradient-hero shadow-lg group-hover:shadow-xl' 
            : 'bg-gradient-to-br from-primary/10 to-primary/20 group-hover:from-primary/20 group-hover:to-primary/30 shadow-md group-hover:shadow-lg'
        }`}>
          <Icon className={`w-8 h-8 transition-all duration-500 group-hover:scale-110 ${
            gradient ? 'text-white' : 'text-primary'
          }`} />
        </div>

        {/* Enhanced Content */}
        <div className="space-y-3">
          <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors duration-300">
            {title}
          </h3>
          <p className="text-muted-foreground leading-relaxed text-base">
            {description}
          </p>
        </div>

        {/* Enhanced Button */}
        <Button 
          variant={gradient ? "hero" : "outline"} 
          size="default" 
          className="w-full group-hover:scale-[1.02] transition-all duration-300 font-medium"
          onClick={(e) => {
            e.stopPropagation();
            handleClick();
          }}
        >
          {buttonText}
        </Button>
      </div>
      
      {/* Subtle border glow on hover */}
      <div className="absolute inset-0 rounded-lg border-2 border-transparent group-hover:border-primary/20 transition-all duration-500"></div>
    </Card>
  );
};