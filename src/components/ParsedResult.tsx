import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Progress } from '@/components/ui/progress';
import { User, Mail, Phone, Code, Briefcase, GraduationCap, FolderKanban, Award, ThumbsUp, AlertTriangle } from 'lucide-react';

export interface ResumeAnalysisDetails {
  atsScore?: number;
  technicalSkills?: string[];
  softSkills?: string[];
  missingSkills?: string[];
  recommendations?: string[];
  improvementAreas?: string[];
  experienceSummary?: string;
}

export interface ParsedResumeData {
  name: string;
  phone: string;
  email: string;
  skills: string[];
  experience: Array<{
    role: string;
    org: string;
    duration: string;
    description: string;
  }>;
  education: Array<{
    degree: string;
    institution: string;
    year: string;
  }>;
  projects: Array<{
    name: string;
    description: string;
    technologies?: string[];
  }>;
  analysis?: ResumeAnalysisDetails;
}

interface ParsedResultProps {
  data: ParsedResumeData | null;
  isLoading?: boolean;
}

const getResumeInsights = (data: ParsedResumeData) => {
  if (data.analysis?.atsScore !== undefined) {
    return {
      score: data.analysis.atsScore,
      verdict:
        data.analysis.atsScore >= 85
          ? 'Outstanding'
          : data.analysis.atsScore >= 70
          ? 'Strong'
          : data.analysis.atsScore >= 55
          ? 'Good foundation'
          : 'Needs attention',
      strengths: data.analysis.recommendations ?? [],
      improvements: data.analysis.improvementAreas ?? [],
    };
  }

  let score = 20;
  const strengths: string[] = [];
  const improvements: string[] = [];

  if (data.name && data.email) {
    score += 10;
    strengths.push('Contact information detected');
  } else {
    improvements.push('Add clear name and contact details');
  }

  if (data.skills?.length >= 8) {
    score += 25;
    strengths.push(`Great depth of skills (${data.skills.length})`);
  } else if (data.skills?.length >= 4) {
    score += 15;
    strengths.push(`Good skills coverage (${data.skills.length})`);
  } else {
    improvements.push('Add more skills to highlight expertise');
  }

  if (data.experience?.length >= 3) {
    score += 25;
    strengths.push('Solid work history found');
  } else if (data.experience?.length >= 1) {
    score += 15;
    improvements.push('Detail each role with achievements');
  } else {
    improvements.push('Include detailed work experience with timelines');
  }

  if (data.education?.length >= 1) {
    score += 10;
    strengths.push('Education section identified');
  } else {
    improvements.push('Add education background');
  }

  if (data.projects?.length >= 2) {
    score += 10;
    strengths.push('Projects section detected');
  } else if (data.projects?.length === 1) {
    score += 5;
  } else {
    improvements.push('Showcase projects to demonstrate impact');
  }

  score = Math.min(score, 95);

  const verdict =
    score >= 85 ? 'Outstanding' : score >= 70 ? 'Strong' : score >= 55 ? 'Good foundation' : 'Needs attention';

  return { score, verdict, strengths, improvements };
};

export const ParsedResult = ({ data, isLoading = false }: ParsedResultProps) => {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="glass-card border-glass-border">
            <CardContent className="p-6">
              <div className="h-6 bg-muted animate-pulse rounded mb-4" />
              <div className="h-4 bg-muted animate-pulse rounded w-3/4" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!data) {
    return (
      <Card className="glass-card border-glass-border">
        <CardContent className="p-6 text-center">
          <p className="text-muted-foreground">No parsed data available. Upload a PDF to get started.</p>
        </CardContent>
      </Card>
    );
  }

  const { score, verdict, strengths, improvements } = getResumeInsights(data);

  return (
    <div className="space-y-6">
      {/* Rating Summary */}
      <Card className="glass-card border-glass-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5 text-primary" />
            Resume Quality Score
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-4xl font-bold text-primary">{score}</p>
              <p className="text-muted-foreground text-sm uppercase tracking-wide">{verdict}</p>
            </div>
            <div className="flex-1 pl-6">
              <Progress value={score} className="h-3" />
            </div>
          </div>
          {data.analysis?.experienceSummary && (
            <p className="text-sm text-muted-foreground border border-dashed border-border/60 rounded-lg p-3">
              {data.analysis.experienceSummary}
            </p>
          )}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-border/60 p-3 space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-600">
                <ThumbsUp className="h-4 w-4" />
                Highlights
              </div>
              {strengths.length ? (
                <ul className="text-sm text-muted-foreground space-y-1">
                  {strengths.slice(0, 3).map((item, index) => (
                    <li key={index}>• {item}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">Upload a richer resume to see insights.</p>
              )}
            </div>
            <div className="rounded-xl border border-border/60 p-3 space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-amber-600">
                <AlertTriangle className="h-4 w-4" />
                Suggested improvements
              </div>
              {improvements.length ? (
                <ul className="text-sm text-muted-foreground space-y-1">
                  {improvements.slice(0, 3).map((item, index) => (
                    <li key={index}>• {item}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">Great! No major gaps detected.</p>
              )}
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {data.analysis?.technicalSkills && data.analysis.technicalSkills.length > 0 && (
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Matched technical skills</p>
                <div className="flex flex-wrap gap-2">
                  {data.analysis.technicalSkills.map((skill) => (
                    <Badge key={skill} variant="secondary" className="bg-secondary/20">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {data.analysis?.missingSkills && data.analysis.missingSkills.length > 0 && (
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Suggested skills to add</p>
                <div className="flex flex-wrap gap-2">
                  {data.analysis.missingSkills.map((skill) => (
                    <Badge key={skill} variant="outline" className="border-dashed">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Personal Information */}
      <Card className="glass-card border-glass-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5 text-blue-600" />
            Personal Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {data.name && (
            <div className="flex items-center gap-3">
              <User className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Name</p>
                <p className="font-medium">{data.name}</p>
              </div>
            </div>
          )}
          {data.email && (
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-medium">{data.email}</p>
              </div>
            </div>
          )}
          {data.phone && (
            <div className="flex items-center gap-3">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Phone</p>
                <p className="font-medium">{data.phone}</p>
              </div>
            </div>
          )}
          {!data.name && !data.email && !data.phone && (
            <p className="text-sm text-muted-foreground italic">No personal information found</p>
          )}
        </CardContent>
      </Card>

      {/* Skills */}
      <Card className="glass-card border-glass-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code className="h-5 w-5 text-green-600" />
            Skills ({data.skills?.length || 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {data.skills && data.skills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {data.skills.map((skill, index) => (
                <Badge
                  key={index}
                  variant="secondary"
                  className="bg-green-500/10 text-green-600 border-green-500/20"
                >
                  {skill}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground italic">No skills detected</p>
          )}
        </CardContent>
      </Card>

      {/* Experience */}
      <Card className="glass-card border-glass-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-blue-600" />
            Experience ({data.experience?.length || 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {data.experience && data.experience.length > 0 ? (
            <Accordion type="multiple" className="space-y-3">
              {data.experience.map((exp, index) => (
                <AccordionItem
                  key={index}
                  value={`exp-${index}`}
                  className="rounded-xl border px-4"
                >
                  <AccordionTrigger className="flex flex-col items-stretch gap-1 text-left">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-foreground">{exp.role}</span>
                      {exp.org && <span className="text-muted-foreground">• {exp.org}</span>}
                    </div>
                    {exp.duration && (
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">
                        {exp.duration}
                      </p>
                    )}
                  </AccordionTrigger>
                  <AccordionContent className="space-y-2 pb-4">
                    {exp.description && (
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {exp.description}
                      </p>
                    )}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          ) : (
            <p className="text-sm text-muted-foreground italic">No experience found</p>
          )}
        </CardContent>
      </Card>

      {/* Education */}
      <Card className="glass-card border-glass-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-orange-600" />
            Education ({data.education?.length || 0})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {data.education && data.education.length > 0 ? (
            data.education.map((edu, index) => (
              <div
                key={index}
                className="rounded-xl border border-border/50 p-4"
              >
                <div className="flex flex-col gap-1">
                  {edu.degree && (
                    <span className="font-semibold text-foreground">{edu.degree}</span>
                  )}
                  {edu.institution && (
                    <span className="text-sm text-muted-foreground">{edu.institution}</span>
                  )}
                  {edu.year && (
                    <span className="text-xs uppercase tracking-wide text-muted-foreground">
                      {edu.year}
                    </span>
                  )}
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground italic">No education found</p>
          )}
        </CardContent>
      </Card>

      {/* Projects */}
      <Card className="glass-card border-glass-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FolderKanban className="h-5 w-5 text-purple-600" />
            Projects ({data.projects?.length || 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {data.projects && data.projects.length > 0 ? (
            <Accordion type="multiple" className="space-y-3">
              {data.projects.map((project, index) => (
                <AccordionItem
                  key={index}
                  value={`proj-${index}`}
                  className="rounded-xl border px-4"
                >
                  <AccordionTrigger className="flex flex-col items-start gap-1 text-left">
                    <span className="font-semibold text-foreground">{project.name}</span>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-3 pb-4">
                    {project.description && (
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {project.description}
                      </p>
                    )}
                    {project.technologies && project.technologies.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {project.technologies.map((tech, techIndex) => (
                          <Badge key={techIndex} variant="outline" className="text-xs">
                            {tech}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          ) : (
            <p className="text-sm text-muted-foreground italic">No projects found</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};


