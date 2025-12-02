/**
 * Component for displaying individual roadmap steps with progress tracking
 */

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  CheckCircle2, 
  Circle, 
  Clock, 
  BookOpen, 
  Code, 
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Target
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

export interface RoadmapStepCardProps {
  step: {
    id: number;
    title: string;
    description: string;
    duration: string;
    status: 'pending' | 'completed';
    resources?: Array<{
      title: string;
      type: string;
      url: string;
    }>;
    skills_to_learn?: string[];
    projects?: Array<{
      name: string;
      description: string;
    }>;
    milestones?: string[];
  };
  stepNumber: number;
  onToggle: () => void;
  disabled?: boolean;
}

export const RoadmapStepCard = ({ 
  step, 
  stepNumber, 
  onToggle, 
  disabled = false 
}: RoadmapStepCardProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const isCompleted = step.status === 'completed';

  return (
    <Card 
      className={cn(
        "glass-card border-glass-border transition-all duration-200",
        isCompleted && "bg-muted/30 border-green-500/20",
        !disabled && "hover:border-primary/50 cursor-pointer"
      )}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start gap-4">
          {/* Step Number & Checkbox */}
          <div className="flex flex-col items-center gap-2">
            <div className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm",
              isCompleted 
                ? "bg-green-500/20 text-green-500 border-2 border-green-500" 
                : "bg-primary/20 text-primary border-2 border-primary/50"
            )}>
              {stepNumber}
            </div>
            <Checkbox 
              checked={isCompleted}
              onCheckedChange={onToggle}
              disabled={disabled}
              className="w-5 h-5"
            />
          </div>

          {/* Title & Status */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <CardTitle 
                className={cn(
                  "text-lg",
                  isCompleted && "line-through text-muted-foreground"
                )}
              >
                {step.title}
              </CardTitle>
              <Badge variant={isCompleted ? "default" : "outline"} className="shrink-0">
                {isCompleted ? (
                  <>
                    <CheckCircle2 className="w-3 h-3 mr-1" />
                    Completed
                  </>
                ) : (
                  <>
                    <Circle className="w-3 h-3 mr-1" />
                    Pending
                  </>
                )}
              </Badge>
            </div>

            {/* Duration */}
            <div className="flex items-center text-sm text-muted-foreground mb-2">
              <Clock className="w-4 h-4 mr-1" />
              <span>{step.duration}</span>
            </div>

            {/* Description */}
            <p className={cn(
              "text-sm",
              isCompleted ? "text-muted-foreground" : "text-foreground"
            )}>
              {step.description}
            </p>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
          <CollapsibleTrigger asChild>
            <Button 
              variant="ghost" 
              size="sm" 
              className="w-full flex items-center justify-between hover:bg-muted/50"
            >
              <span className="text-sm font-medium">
                {isExpanded ? 'Hide Details' : 'Show Details'}
              </span>
              {isExpanded ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </Button>
          </CollapsibleTrigger>

          <CollapsibleContent className="mt-4 space-y-4">
            {/* Skills to Learn */}
            {step.skills_to_learn && step.skills_to_learn.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold flex items-center mb-2">
                  <Target className="w-4 h-4 mr-2 text-primary" />
                  Skills to Learn
                </h4>
                <div className="flex flex-wrap gap-2">
                  {step.skills_to_learn.map((skill, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Resources */}
            {step.resources && step.resources.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold flex items-center mb-2">
                  <BookOpen className="w-4 h-4 mr-2 text-primary" />
                  Learning Resources
                </h4>
                <div className="space-y-2">
                  {step.resources.map((resource, index) => (
                    <a
                      key={index}
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-2 rounded-lg border border-glass-border hover:bg-muted/50 transition-colors group"
                    >
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium">{resource.title}</p>
                          <p className="text-xs text-muted-foreground capitalize">
                            {resource.type}
                          </p>
                        </div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Projects */}
            {step.projects && step.projects.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold flex items-center mb-2">
                  <Code className="w-4 h-4 mr-2 text-primary" />
                  Projects to Build
                </h4>
                <div className="space-y-2">
                  {step.projects.map((project, index) => (
                    <div
                      key={index}
                      className="p-3 rounded-lg border border-glass-border bg-muted/20"
                    >
                      <p className="text-sm font-medium mb-1">{project.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {project.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Milestones */}
            {step.milestones && step.milestones.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold flex items-center mb-2">
                  <CheckCircle2 className="w-4 h-4 mr-2 text-primary" />
                  Milestones
                </h4>
                <ul className="space-y-1">
                  {step.milestones.map((milestone, index) => (
                    <li 
                      key={index} 
                      className="text-sm text-muted-foreground flex items-start"
                    >
                      <span className="mr-2">•</span>
                      <span>{milestone}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>
  );
};

export default RoadmapStepCard;



