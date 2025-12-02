/**
 * Component to display comprehensive skill analysis results
 */

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import {
  Brain,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Target,
  BookOpen,
  Code,
  Clock,
  ExternalLink,
  Star,
  Zap,
  Award,
} from 'lucide-react';
import type { SkillAnalysisResponse } from '@/services/generateSkillAnalysis';
import { cn } from '@/lib/utils';

export interface SkillAnalysisResultProps {
  analysis: SkillAnalysisResponse;
}

export const SkillAnalysisResult = ({ analysis }: SkillAnalysisResultProps) => {
  // Determine readiness level color and label
  const getReadinessLevel = (score: number) => {
    if (score >= 80) return { label: 'Excellent', color: 'text-green-500', bg: 'bg-green-500/20' };
    if (score >= 60) return { label: 'Good', color: 'text-blue-500', bg: 'bg-blue-500/20' };
    if (score >= 40) return { label: 'Fair', color: 'text-yellow-500', bg: 'bg-yellow-500/20' };
    return { label: 'Needs Work', color: 'text-orange-500', bg: 'bg-orange-500/20' };
  };

  const readiness = getReadinessLevel(analysis.overall_readiness_score);

  return (
    <div className="space-y-6">
      {/* Overall Readiness Score */}
      <Card className="glass-card border-glass-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center text-2xl">
                <Award className="w-6 h-6 mr-2 text-primary" />
                Overall Readiness Score
              </CardTitle>
              <CardDescription className="mt-2">
                Your current readiness for the target role
              </CardDescription>
            </div>
            <div className={cn('text-5xl font-bold', readiness.color)}>
              {analysis.overall_readiness_score}%
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Progress value={analysis.overall_readiness_score} className="h-4 mb-3" />
          <div className="flex items-center justify-between">
            <Badge variant="outline" className={cn('px-3 py-1', readiness.bg)}>
              <span className={readiness.color}>{readiness.label}</span>
            </Badge>
            <p className="text-sm text-muted-foreground">
              Estimated timeline: {analysis.timeline_estimate}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Current Knowledge Summary */}
      <Card className="glass-card border-glass-border">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Brain className="w-5 h-5 mr-2 text-primary" />
            Your Current Knowledge
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-foreground leading-relaxed">{analysis.current_knowledge_summary}</p>
          <div className="mt-4 flex items-center">
            <Badge variant="secondary" className="text-sm">
              {analysis.estimated_competency_level}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Strength Analysis */}
      <Card className="glass-card border-glass-border">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Star className="w-5 h-5 mr-2 text-yellow-500" />
            Your Strengths
          </CardTitle>
          <CardDescription>Skills you already possess</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {analysis.existing_skill_strengths.map((skill, index) => (
              <Badge key={index} variant="default" className="px-3 py-1">
                <CheckCircle2 className="w-3 h-3 mr-1" />
                {skill}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Missing Skills - Comprehensive Breakdown */}
      <Card className="glass-card border-glass-border">
        <CardHeader>
          <CardTitle className="flex items-center">
            <AlertCircle className="w-5 h-5 mr-2 text-orange-500" />
            Skill Gaps Analysis
          </CardTitle>
          <CardDescription>Areas that need development</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Core Skills */}
          {analysis.missing_skills.core_skills.length > 0 && (
            <div>
              <h4 className="font-semibold text-sm mb-3 flex items-center">
                <Zap className="w-4 h-4 mr-2 text-red-500" />
                Core Skills
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {analysis.missing_skills.core_skills.map((skill, index) => (
                  <div
                    key={index}
                    className="flex items-center p-2 rounded-lg bg-red-500/10 border border-red-500/20"
                  >
                    <div className="w-2 h-2 rounded-full bg-red-500 mr-2" />
                    <span className="text-sm">{skill}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <Separator />

          {/* Technologies */}
          {analysis.missing_skills.technologies.length > 0 && (
            <div>
              <h4 className="font-semibold text-sm mb-3 flex items-center">
                <Code className="w-4 h-4 mr-2 text-blue-500" />
                Technologies
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {analysis.missing_skills.technologies.map((tech, index) => (
                  <div
                    key={index}
                    className="flex items-center p-2 rounded-lg bg-blue-500/10 border border-blue-500/20"
                  >
                    <div className="w-2 h-2 rounded-full bg-blue-500 mr-2" />
                    <span className="text-sm">{tech}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <Separator />

          {/* Tools */}
          {analysis.missing_skills.tools.length > 0 && (
            <div>
              <h4 className="font-semibold text-sm mb-3 flex items-center">
                <Target className="w-4 h-4 mr-2 text-purple-500" />
                Tools
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {analysis.missing_skills.tools.map((tool, index) => (
                  <div
                    key={index}
                    className="flex items-center p-2 rounded-lg bg-purple-500/10 border border-purple-500/20"
                  >
                    <div className="w-2 h-2 rounded-full bg-purple-500 mr-2" />
                    <span className="text-sm">{tool}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <Separator />

          {/* Concepts */}
          {analysis.missing_skills.concepts.length > 0 && (
            <div>
              <h4 className="font-semibold text-sm mb-3 flex items-center">
                <Brain className="w-4 h-4 mr-2 text-green-500" />
                Concepts
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {analysis.missing_skills.concepts.map((concept, index) => (
                  <div
                    key={index}
                    className="flex items-center p-2 rounded-lg bg-green-500/10 border border-green-500/20"
                  >
                    <div className="w-2 h-2 rounded-full bg-green-500 mr-2" />
                    <span className="text-sm">{concept}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Priority Levels */}
      <Card className="glass-card border-glass-border">
        <CardHeader>
          <CardTitle className="flex items-center">
            <TrendingUp className="w-5 h-5 mr-2 text-primary" />
            Learning Priorities
          </CardTitle>
          <CardDescription>Skills ranked by importance and urgency</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* High Priority */}
          {analysis.priority_levels.high_priority.length > 0 && (
            <div>
              <div className="flex items-center mb-2">
                <Badge variant="destructive" className="mr-2">
                  High Priority
                </Badge>
                <span className="text-xs text-muted-foreground">Focus on these first</span>
              </div>
              <div className="space-y-2">
                {analysis.priority_levels.high_priority.map((skill, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 rounded-lg bg-red-500/10 border border-red-500/20"
                  >
                    <span className="font-medium">{skill}</span>
                    <Badge variant="outline" className="border-red-500 text-red-500">
                      Critical
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Medium Priority */}
          {analysis.priority_levels.medium_priority.length > 0 && (
            <div>
              <div className="flex items-center mb-2">
                <Badge variant="default" className="mr-2 bg-yellow-500">
                  Medium Priority
                </Badge>
                <span className="text-xs text-muted-foreground">Important for growth</span>
              </div>
              <div className="space-y-2">
                {analysis.priority_levels.medium_priority.map((skill, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20"
                  >
                    <span className="font-medium">{skill}</span>
                    <Badge variant="outline" className="border-yellow-500 text-yellow-500">
                      Important
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Low Priority */}
          {analysis.priority_levels.low_priority.length > 0 && (
            <div>
              <div className="flex items-center mb-2">
                <Badge variant="secondary" className="mr-2">
                  Low Priority
                </Badge>
                <span className="text-xs text-muted-foreground">Learn when ready</span>
              </div>
              <div className="space-y-2">
                {analysis.priority_levels.low_priority.map((skill, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-glass-border"
                  >
                    <span>{skill}</span>
                    <Badge variant="outline">Optional</Badge>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recommended Learning Path */}
      <Card className="glass-card border-glass-border">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Target className="w-5 h-5 mr-2 text-primary" />
            Recommended Learning Path
          </CardTitle>
          <CardDescription>Step-by-step progression to your goal</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analysis.recommended_learning_path.map((step, index) => (
              <div key={index} className="relative pl-8 pb-4 last:pb-0">
                {/* Timeline connector */}
                {index < analysis.recommended_learning_path.length - 1 && (
                  <div className="absolute left-3 top-8 bottom-0 w-0.5 bg-gradient-to-b from-primary to-primary/20" />
                )}

                {/* Step number */}
                <div className="absolute left-0 top-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
                  {step.step}
                </div>

                {/* Step content */}
                <div className="bg-muted/50 p-4 rounded-lg border border-glass-border">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-semibold text-foreground">{step.title}</h4>
                    <Badge variant="outline" className="ml-2 shrink-0">
                      <Clock className="w-3 h-3 mr-1" />
                      {step.duration}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Project Recommendations */}
      <Card className="glass-card border-glass-border">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Code className="w-5 h-5 mr-2 text-primary" />
            Project Recommendations
          </CardTitle>
          <CardDescription>Hands-on projects to build your skills</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4">
            {analysis.project_recommendations.map((project, index) => (
              <div
                key={index}
                className="p-4 rounded-lg border border-glass-border bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <h4 className="font-semibold text-foreground mb-2 flex items-center">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center mr-3">
                    <Code className="w-4 h-4 text-primary" />
                  </div>
                  {project.title}
                </h4>
                <p className="text-sm text-muted-foreground mb-3">{project.description}</p>
                <div className="flex flex-wrap gap-2">
                  {project.skills_practiced.map((skill, skillIndex) => (
                    <Badge key={skillIndex} variant="secondary" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Resource Recommendations */}
      <Card className="glass-card border-glass-border">
        <CardHeader>
          <CardTitle className="flex items-center">
            <BookOpen className="w-5 h-5 mr-2 text-primary" />
            Learning Resources
          </CardTitle>
          <CardDescription>Curated resources to accelerate your learning</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {analysis.resource_recommendations.map((resource, index) => (
              <a
                key={index}
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block p-4 rounded-lg border border-glass-border hover:border-primary/50 transition-all group"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <BookOpen className="w-4 h-4 mr-2 text-primary" />
                      <h4 className="font-semibold group-hover:text-primary transition-colors">
                        {resource.title}
                      </h4>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{resource.description}</p>
                    <Badge variant="outline" className="text-xs capitalize">
                      {resource.type}
                    </Badge>
                  </div>
                  <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors ml-4 flex-shrink-0" />
                </div>
              </a>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SkillAnalysisResult;



