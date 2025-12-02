/**
 * ResumeParsedView Component
 * 
 * A brand-new, dynamic component that displays LLM-parsed resume data.
 * Each section appears in a separate card only if data exists.
 * Completely redesigned from scratch - no reused UI from old ParsedResult.
 */

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Globe, 
  Linkedin,
  FileText,
  Briefcase,
  GraduationCap,
  Code,
  Award,
  Trophy,
  FolderGit2,
  Calendar,
  CheckCircle2,
  Sparkles,
  Target,
  Wrench
} from 'lucide-react';

// Type definitions for LLM-parsed resume data
export interface LLMResumeData {
  summary?: string;
  personal_info?: {
    name?: string;
    email?: string;
    phone?: string;
    location?: string;
    linkedin?: string;
    portfolio?: string;
  };
  education?: Array<{
    degree: string;
    institution: string;
    year?: string;
    gpa?: string;
    achievements?: string[];
  }>;
  experience?: Array<{
    role: string;
    company: string;
    duration?: string;
    location?: string;
    responsibilities?: string[];
    achievements?: string[];
  }>;
  skills?: {
    technical?: string[];
    soft?: string[];
    languages?: string[];
    tools?: string[];
  };
  projects?: Array<{
    name: string;
    description?: string;
    technologies?: string[];
    link?: string;
    highlights?: string[];
  }>;
  certifications?: Array<{
    name: string;
    issuer?: string;
    date?: string;
    expires?: string;
    credential_id?: string;
  }>;
  achievements?: Array<{
    title: string;
    description?: string;
    date?: string;
  }>;
  rating?: {
    overall_score: number;
    category_scores?: {
      formatting?: number;
      content?: number;
      skills?: number;
      experience?: number;
      impact?: number;
    };
    strengths?: string[];
    improvements?: string[];
    ats_friendly?: boolean;
  };
  _meta?: {
    parser?: string;
    parsed_at?: string;
  };
}

interface ResumeParsedViewProps {
  data: LLMResumeData | null;
  isLoading?: boolean;
}

export const ResumeParsedView = ({ data, isLoading = false }: ResumeParsedViewProps) => {
  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-6 animate-in fade-in-50 duration-500">
        <Card className="border-2 border-primary/20">
          <CardContent className="p-8">
            <div className="flex flex-col items-center justify-center space-y-4">
              <div className="relative">
                <Sparkles className="h-12 w-12 text-primary animate-pulse" />
                <div className="absolute inset-0 blur-xl bg-primary/30 animate-pulse" />
              </div>
              <div className="text-center space-y-2">
                <p className="text-lg font-semibold">AI is analyzing your resume...</p>
                <p className="text-sm text-muted-foreground">
                  Extracting skills, experience, and insights
                </p>
              </div>
              <div className="flex gap-2">
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className="w-2 h-2 rounded-full bg-primary animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // No data state
  if (!data) {
    return (
      <Card className="border-2 border-dashed">
        <CardContent className="p-8 text-center">
          <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">
            Upload a resume to see AI-powered analysis and structured data
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6 animate-in slide-in-from-right-5 duration-500">
      {/* AI Parser Badge */}
      {data._meta?.parser && (
        <div className="flex items-center justify-between p-3 rounded-lg bg-primary/5 border border-primary/20">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">
              Analyzed by AI
            </span>
          </div>
          {data._meta.parsed_at && (
            <span className="text-xs text-muted-foreground">
              {new Date(data._meta.parsed_at).toLocaleString()}
            </span>
          )}
        </div>
      )}

      {/* Summary Section */}
      {data.summary && (
        <Card className="border-l-4 border-l-primary shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Target className="h-5 w-5 text-primary" />
              Professional Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-base leading-relaxed text-foreground/90">
              {data.summary}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Personal Information Section */}
      {data.personal_info && Object.keys(data.personal_info).length > 0 && (
        <Card className="border-l-4 border-l-blue-500 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <User className="h-5 w-5 text-blue-500" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              {data.personal_info.name && (
                <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                  <User className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                      Full Name
                    </p>
                    <p className="font-semibold text-base">{data.personal_info.name}</p>
                  </div>
                </div>
              )}
              {data.personal_info.email && (
                <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                  <Mail className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                      Email Address
                    </p>
                    <p className="font-medium text-base break-all">{data.personal_info.email}</p>
                  </div>
                </div>
              )}
              {data.personal_info.phone && (
                <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                  <Phone className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                      Phone Number
                    </p>
                    <p className="font-medium text-base">{data.personal_info.phone}</p>
                  </div>
                </div>
              )}
              {data.personal_info.location && (
                <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                  <MapPin className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                      Location
                    </p>
                    <p className="font-medium text-base">{data.personal_info.location}</p>
                  </div>
                </div>
              )}
              {data.personal_info.linkedin && (
                <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                  <Linkedin className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                      LinkedIn
                    </p>
                    <a
                      href={data.personal_info.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-base text-primary hover:underline break-all"
                    >
                      View Profile
                    </a>
                  </div>
                </div>
              )}
              {data.personal_info.portfolio && (
                <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                  <Globe className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                      Portfolio / Website
                    </p>
                    <a
                      href={data.personal_info.portfolio}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-base text-primary hover:underline break-all"
                    >
                      Visit Website
                    </a>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Skills Section */}
      {data.skills && Object.values(data.skills).some(arr => arr && arr.length > 0) && (
        <Card className="border-l-4 border-l-green-500 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Code className="h-5 w-5 text-green-500" />
              Skills & Expertise
            </CardTitle>
            <CardDescription>
              Comprehensive breakdown of technical and soft skills
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {data.skills.technical && data.skills.technical.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Code className="h-4 w-4 text-green-600" />
                  <h3 className="font-semibold text-sm uppercase tracking-wide">
                    Technical Skills
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {data.skills.technical.map((skill, idx) => (
                    <Badge
                      key={idx}
                      variant="secondary"
                      className="px-3 py-1.5 bg-green-500/10 text-green-700 border-green-500/30 hover:bg-green-500/20"
                    >
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {data.skills.tools && data.skills.tools.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Wrench className="h-4 w-4 text-blue-600" />
                  <h3 className="font-semibold text-sm uppercase tracking-wide">
                    Tools & Technologies
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {data.skills.tools.map((tool, idx) => (
                    <Badge
                      key={idx}
                      variant="secondary"
                      className="px-3 py-1.5 bg-blue-500/10 text-blue-700 border-blue-500/30 hover:bg-blue-500/20"
                    >
                      {tool}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {data.skills.soft && data.skills.soft.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <User className="h-4 w-4 text-purple-600" />
                  <h3 className="font-semibold text-sm uppercase tracking-wide">
                    Soft Skills
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {data.skills.soft.map((skill, idx) => (
                    <Badge
                      key={idx}
                      variant="secondary"
                      className="px-3 py-1.5 bg-purple-500/10 text-purple-700 border-purple-500/30 hover:bg-purple-500/20"
                    >
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {data.skills.languages && data.skills.languages.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Globe className="h-4 w-4 text-orange-600" />
                  <h3 className="font-semibold text-sm uppercase tracking-wide">
                    Languages
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {data.skills.languages.map((lang, idx) => (
                    <Badge
                      key={idx}
                      variant="secondary"
                      className="px-3 py-1.5 bg-orange-500/10 text-orange-700 border-orange-500/30 hover:bg-orange-500/20"
                    >
                      {lang}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Experience Section */}
      {data.experience && data.experience.length > 0 && (
        <Card className="border-l-4 border-l-indigo-500 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Briefcase className="h-5 w-5 text-indigo-500" />
              Work Experience
            </CardTitle>
            <CardDescription>
              {data.experience.length} {data.experience.length === 1 ? 'position' : 'positions'} listed
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {data.experience.map((exp, idx) => (
              <div key={idx} className="relative pl-6 pb-6 border-l-2 border-muted last:pb-0">
                <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-indigo-500 border-4 border-background" />
                <div className="space-y-3">
                  <div>
                    <h3 className="font-bold text-lg">{exp.role}</h3>
                    <p className="text-base font-medium text-indigo-600">{exp.company}</p>
                    <div className="flex flex-wrap gap-3 mt-2 text-sm text-muted-foreground">
                      {exp.duration && (
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {exp.duration}
                        </span>
                      )}
                      {exp.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {exp.location}
                        </span>
                      )}
                    </div>
                  </div>

                  {exp.responsibilities && exp.responsibilities.length > 0 && (
                    <div>
                      <p className="text-xs uppercase tracking-wide font-semibold text-muted-foreground mb-2">
                        Key Responsibilities
                      </p>
                      <ul className="space-y-1.5">
                        {exp.responsibilities.map((resp, respIdx) => (
                          <li key={respIdx} className="flex gap-2 text-sm">
                            <span className="text-indigo-500 mt-1.5">•</span>
                            <span className="flex-1">{resp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {exp.achievements && exp.achievements.length > 0 && (
                    <div>
                      <p className="text-xs uppercase tracking-wide font-semibold text-muted-foreground mb-2">
                        Notable Achievements
                      </p>
                      <ul className="space-y-1.5">
                        {exp.achievements.map((ach, achIdx) => (
                          <li key={achIdx} className="flex gap-2 text-sm">
                            <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                            <span className="flex-1">{ach}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Education Section */}
      {data.education && data.education.length > 0 && (
        <Card className="border-l-4 border-l-orange-500 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <GraduationCap className="h-5 w-5 text-orange-500" />
              Education
            </CardTitle>
            <CardDescription>
              Academic qualifications and achievements
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.education.map((edu, idx) => (
              <div key={idx} className="p-4 rounded-lg border-2 border-muted hover:border-orange-500/50 transition-colors">
                <div className="space-y-2">
                  <div>
                    <h3 className="font-bold text-lg">{edu.degree}</h3>
                    <p className="text-base text-orange-600 font-medium">{edu.institution}</p>
                  </div>
                  <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                    {edu.year && (
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {edu.year}
                      </span>
                    )}
                    {edu.gpa && (
                      <span className="flex items-center gap-1">
                        <Award className="h-3.5 w-3.5" />
                        GPA: {edu.gpa}
                      </span>
                    )}
                  </div>
                  {edu.achievements && edu.achievements.length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs uppercase tracking-wide font-semibold text-muted-foreground mb-2">
                        Achievements
                      </p>
                      <ul className="space-y-1">
                        {edu.achievements.map((ach, achIdx) => (
                          <li key={achIdx} className="flex gap-2 text-sm">
                            <Trophy className="h-4 w-4 text-orange-500 mt-0.5 flex-shrink-0" />
                            <span>{ach}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Projects Section */}
      {data.projects && data.projects.length > 0 && (
        <Card className="border-l-4 border-l-purple-500 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <FolderGit2 className="h-5 w-5 text-purple-500" />
              Projects
            </CardTitle>
            <CardDescription>
              Personal and professional projects
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {data.projects.map((project, idx) => (
              <div key={idx} className="p-4 rounded-lg bg-muted/50 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-bold text-lg">{project.name}</h3>
                  {project.link && (
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary hover:underline flex items-center gap-1 flex-shrink-0"
                    >
                      <Globe className="h-3.5 w-3.5" />
                      View
                    </a>
                  )}
                </div>
                {project.description && (
                  <p className="text-sm leading-relaxed text-foreground/80">
                    {project.description}
                  </p>
                )}
                {project.technologies && project.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {project.technologies.map((tech, techIdx) => (
                      <Badge
                        key={techIdx}
                        variant="outline"
                        className="text-xs bg-purple-500/5 border-purple-500/30"
                      >
                        {tech}
                      </Badge>
                    ))}
                  </div>
                )}
                {project.highlights && project.highlights.length > 0 && (
                  <ul className="space-y-1 mt-2">
                    {project.highlights.map((highlight, hlIdx) => (
                      <li key={hlIdx} className="flex gap-2 text-sm">
                        <Sparkles className="h-4 w-4 text-purple-500 mt-0.5 flex-shrink-0" />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Certifications Section */}
      {data.certifications && data.certifications.length > 0 && (
        <Card className="border-l-4 border-l-cyan-500 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Award className="h-5 w-5 text-cyan-500" />
              Certifications
            </CardTitle>
            <CardDescription>
              Professional certifications and credentials
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.certifications.map((cert, idx) => (
              <div key={idx} className="p-4 rounded-lg border border-muted hover:border-cyan-500/50 transition-colors">
                <div className="flex items-start gap-3">
                  <Award className="h-5 w-5 text-cyan-500 mt-1 flex-shrink-0" />
                  <div className="flex-1 space-y-1">
                    <h3 className="font-bold text-base">{cert.name}</h3>
                    {cert.issuer && (
                      <p className="text-sm text-cyan-600 font-medium">{cert.issuer}</p>
                    )}
                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                      {cert.date && (
                        <span>Issued: {cert.date}</span>
                      )}
                      {cert.expires && (
                        <span>Expires: {cert.expires}</span>
                      )}
                      {cert.credential_id && (
                        <span>ID: {cert.credential_id}</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Achievements Section */}
      {data.achievements && data.achievements.length > 0 && (
        <Card className="border-l-4 border-l-amber-500 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Trophy className="h-5 w-5 text-amber-500" />
              Achievements & Awards
            </CardTitle>
            <CardDescription>
              Notable accomplishments and recognitions
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.achievements.map((achievement, idx) => (
              <div key={idx} className="p-4 rounded-lg bg-amber-500/5 border border-amber-500/20">
                <div className="flex items-start gap-3">
                  <Trophy className="h-5 w-5 text-amber-500 mt-1 flex-shrink-0" />
                  <div className="flex-1 space-y-1">
                    <h3 className="font-bold text-base">{achievement.title}</h3>
                    {achievement.description && (
                      <p className="text-sm text-foreground/80">{achievement.description}</p>
                    )}
                    {achievement.date && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {achievement.date}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Resume Rating & Improvements */}
      {data.rating && (
        <Card className="border-l-4 border-l-blue-500 shadow-lg bg-gradient-to-br from-blue-50/50 to-purple-50/50 dark:from-blue-950/20 dark:to-purple-950/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Target className="h-5 w-5 text-blue-500" />
              Resume Score & Recommendations
            </CardTitle>
            <CardDescription>
              AI-powered analysis of your resume quality
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Overall Score */}
            <div className="flex items-center justify-center p-6 bg-white/50 dark:bg-gray-900/50 rounded-xl border-2 border-blue-200 dark:border-blue-800">
              <div className="text-center">
                <div className="relative inline-block">
                  <svg className="w-32 h-32 transform -rotate-90">
                    <circle
                      cx="64"
                      cy="64"
                      r="56"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="none"
                      className="text-gray-200 dark:text-gray-700"
                    />
                    <circle
                      cx="64"
                      cy="64"
                      r="56"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="none"
                      strokeDasharray={`${2 * Math.PI * 56}`}
                      strokeDashoffset={`${2 * Math.PI * 56 * (1 - data.rating.overall_score / 100)}`}
                      className={`${
                        data.rating.overall_score >= 80 ? 'text-green-500' :
                        data.rating.overall_score >= 60 ? 'text-blue-500' :
                        data.rating.overall_score >= 40 ? 'text-yellow-500' :
                        'text-red-500'
                      } transition-all duration-1000 ease-out`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-4xl font-bold">{data.rating.overall_score}</div>
                      <div className="text-xs text-muted-foreground">out of 100</div>
                    </div>
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-lg font-semibold">
                    {data.rating.overall_score >= 90 ? '🌟 Outstanding!' :
                     data.rating.overall_score >= 80 ? '🎯 Excellent!' :
                     data.rating.overall_score >= 70 ? '✅ Very Good!' :
                     data.rating.overall_score >= 60 ? '👍 Good!' :
                     data.rating.overall_score >= 50 ? '📈 Fair' :
                     '⚠️ Needs Work'}
                  </p>
                  {data.rating.ats_friendly !== undefined && (
                    <p className="text-sm text-muted-foreground mt-2">
                      {data.rating.ats_friendly ? '✅ ATS-Friendly' : '⚠️ May have ATS issues'}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Category Scores */}
            {data.rating.category_scores && (
              <div className="space-y-3">
                <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">
                  Detailed Breakdown
                </h3>
                <div className="grid gap-3">
                  {Object.entries(data.rating.category_scores).map(([category, score]) => (
                    <div key={category} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="capitalize font-medium">{category}</span>
                        <span className="font-semibold">{score}/100</span>
                      </div>
                      <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-1000 ease-out ${
                            score >= 80 ? 'bg-green-500' :
                            score >= 60 ? 'bg-blue-500' :
                            score >= 40 ? 'bg-yellow-500' :
                            'bg-red-500'
                          }`}
                          style={{ width: `${score}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Strengths */}
            {data.rating.strengths && data.rating.strengths.length > 0 && (
              <div className="rounded-xl border-2 border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-950/20 p-4">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  <h3 className="font-semibold">Strengths</h3>
                </div>
                <ul className="space-y-2">
                  {data.rating.strengths.map((strength, idx) => (
                    <li key={idx} className="flex gap-2 text-sm">
                      <span className="text-green-600 mt-0.5">✓</span>
                      <span>{strength}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Improvements */}
            {data.rating.improvements && data.rating.improvements.length > 0 && (
              <div className="rounded-xl border-2 border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20 p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="h-5 w-5 text-amber-600" />
                  <h3 className="font-semibold">Suggested Improvements</h3>
                </div>
                <ul className="space-y-2">
                  {data.rating.improvements.map((improvement, idx) => (
                    <li key={idx} className="flex gap-2 text-sm">
                      <span className="text-amber-600 mt-0.5">➤</span>
                      <span>{improvement}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Footer with metadata */}
      <div className="text-center text-xs text-muted-foreground pt-4">
        <Separator className="mb-4" />
        <p>
          Parsed dynamically using AI • Each resume produces unique results
        </p>
      </div>
    </div>
  );
};

