import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, User, Mail, Phone, Briefcase, GraduationCap, Code, FileText, TrendingUp, AlertCircle, Lightbulb, Award, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

interface ParsedResumeData {
  name: string;
  email: string;
  phone: string;
  skills: string[];
  education: string[];
  experience: string[];
  summary: string;
}

interface DetailedAnalysis {
  completeness: {
    score: number;
    details: {
      name?: { present: boolean; score: number };
      contact?: { present: boolean; score: number };
      skills?: { present: boolean; count: number; score: number };
      experience?: { present: boolean; count: number; score: number };
      education?: { present: boolean; count: number; score: number };
    };
  };
  strengths: string[];
  improvements: string[];
  skillCategories: {
    technical: string[];
    soft: string[];
    tools: string[];
    languages: string[];
  };
  experienceLevel: string;
  recommendations: string[];
}

interface ResumeAnalysisResultsProps {
  analysisData: {
    success: boolean;
    message?: string;
    text?: string;
    fileName?: string;
    fileSize?: string;
    data: ParsedResumeData;
    analysis?: DetailedAnalysis;
    metadata?: {
      totalCharacters: number;
      totalWords: number;
      processedAt: string;
    };
  };
}

export const ResumeAnalysisResults = ({ analysisData }: ResumeAnalysisResultsProps) => {
  const { data, analysis, metadata, fileName, fileSize } = analysisData;

  // Debug logging
  console.log('🎨 ResumeAnalysisResults - Received data:', analysisData);
  console.log('📋 Parsed data object:', data);
  console.log('📊 Analysis object:', analysis);

  if (!data) {
    console.warn('⚠️ No data object found in analysisData');
    return (
      <Card className="glass-card border-glass-border">
        <CardContent className="py-8 text-center">
          <p className="text-muted-foreground">No data available</p>
        </CardContent>
      </Card>
    );
  }

  console.log('✅ Rendering results with:', {
    name: data.name,
    email: data.email,
    phone: data.phone,
    skillsCount: data.skills?.length || 0,
    experienceCount: data.experience?.length || 0,
    educationCount: data.education?.length || 0,
    hasSummary: !!data.summary,
    hasAnalysis: !!analysis
  });

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="space-y-6">
      {/* Success Message */}
      <Card className="glass-card border-glass-border border-green-500/20 bg-green-500/5">
        <CardContent className="flex items-center gap-3 py-4">
          <CheckCircle className="h-6 w-6 text-green-600 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="font-semibold text-green-600">Resume Parsed Successfully!</h3>
            <p className="text-sm text-muted-foreground">
              {fileName && `File: ${fileName}`} {fileSize && `(${fileSize})`}
            </p>
            {metadata && (
              <p className="text-xs text-muted-foreground mt-1">
                {metadata.totalWords} words • {metadata.totalCharacters} characters
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Detailed Analysis Score */}
      {analysis && (
        <Card className="glass-card border-glass-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-purple-600" />
              Resume Completeness Score
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <div className={`text-5xl font-bold ${getScoreColor(analysis.completeness.score)}`}>
                {analysis.completeness.score}%
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                {analysis.experienceLevel}
              </p>
            </div>
            
            <Progress 
              value={analysis.completeness.score} 
              className="h-3"
            />

            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-4">
              {analysis.completeness.details.name && (
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <div className={`text-lg font-bold ${analysis.completeness.details.name.present ? 'text-green-600' : 'text-red-600'}`}>
                    {analysis.completeness.details.name.score}
                  </div>
                  <div className="text-xs text-muted-foreground">Name</div>
                </div>
              )}
              {analysis.completeness.details.contact && (
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <div className={`text-lg font-bold ${analysis.completeness.details.contact.present ? 'text-green-600' : 'text-red-600'}`}>
                    {analysis.completeness.details.contact.score}
                  </div>
                  <div className="text-xs text-muted-foreground">Contact</div>
                </div>
              )}
              {analysis.completeness.details.skills && (
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <div className={`text-lg font-bold ${analysis.completeness.details.skills.present ? 'text-green-600' : 'text-red-600'}`}>
                    {analysis.completeness.details.skills.score}
                  </div>
                  <div className="text-xs text-muted-foreground">Skills ({analysis.completeness.details.skills.count})</div>
                </div>
              )}
              {analysis.completeness.details.experience && (
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <div className={`text-lg font-bold ${analysis.completeness.details.experience.present ? 'text-green-600' : 'text-red-600'}`}>
                    {analysis.completeness.details.experience.score}
                  </div>
                  <div className="text-xs text-muted-foreground">Experience ({analysis.completeness.details.experience.count})</div>
                </div>
              )}
              {analysis.completeness.details.education && (
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <div className={`text-lg font-bold ${analysis.completeness.details.education.present ? 'text-green-600' : 'text-red-600'}`}>
                    {analysis.completeness.details.education.score}
                  </div>
                  <div className="text-xs text-muted-foreground">Education ({analysis.completeness.details.education.count})</div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Strengths and Improvements */}
      {analysis && (analysis.strengths.length > 0 || analysis.improvements.length > 0) && (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Strengths */}
          {analysis.strengths.length > 0 && (
            <Card className="glass-card border-glass-border border-green-500/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-600">
                  <TrendingUp className="h-5 w-5" />
                  Strengths ({analysis.strengths.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {analysis.strengths.map((strength, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span>{strength}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Improvements */}
          {analysis.improvements.length > 0 && (
            <Card className="glass-card border-glass-border border-orange-500/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-orange-600">
                  <Target className="h-5 w-5" />
                  Areas for Improvement ({analysis.improvements.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {analysis.improvements.map((improvement, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <AlertCircle className="h-4 w-4 text-orange-600 mt-0.5 flex-shrink-0" />
                      <span>{improvement}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Recommendations */}
      {analysis && analysis.recommendations.length > 0 && (
        <Card className="glass-card border-glass-border border-blue-500/20 bg-blue-500/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-600">
              <Lightbulb className="h-5 w-5" />
              Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {analysis.recommendations.map((recommendation, index) => (
                <li key={index} className="flex items-start gap-2 text-sm">
                  <span className="text-blue-600">•</span>
                  <span>{recommendation}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Contact Information */}
      <Card className="glass-card border-glass-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5 text-blue-600" />
            Contact Information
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
            <p className="text-sm text-muted-foreground italic">
              No contact information found. Make sure your resume includes your name, email, and phone number.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Summary */}
      {data.summary && (
        <Card className="glass-card border-glass-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-purple-600" />
              Professional Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-foreground leading-relaxed">{data.summary}</p>
          </CardContent>
        </Card>
      )}

      {/* Skills */}
      <Card className="glass-card border-glass-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code className="h-5 w-5 text-green-600" />
            Skills Identified ({data.skills.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {data.skills.length > 0 ? (
            <>
              {/* Categorized Skills */}
              {analysis && (
                <div className="space-y-4 mb-4">
                  {analysis.skillCategories.technical.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-muted-foreground mb-2">Technical Skills</h4>
                      <div className="flex flex-wrap gap-2">
                        {analysis.skillCategories.technical.map((skill, index) => (
                          <Badge 
                            key={index} 
                            variant="secondary" 
                            className="bg-blue-500/10 text-blue-600 border-blue-500/20"
                          >
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {analysis.skillCategories.tools.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-muted-foreground mb-2">Tools & Platforms</h4>
                      <div className="flex flex-wrap gap-2">
                        {analysis.skillCategories.tools.map((skill, index) => (
                          <Badge 
                            key={index} 
                            variant="secondary" 
                            className="bg-purple-500/10 text-purple-600 border-purple-500/20"
                          >
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {analysis.skillCategories.languages.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-muted-foreground mb-2">Languages</h4>
                      <div className="flex flex-wrap gap-2">
                        {analysis.skillCategories.languages.map((skill, index) => (
                          <Badge 
                            key={index} 
                            variant="secondary" 
                            className="bg-green-500/10 text-green-600 border-green-500/20"
                          >
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {analysis.skillCategories.soft.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-muted-foreground mb-2">Soft Skills</h4>
                      <div className="flex flex-wrap gap-2">
                        {analysis.skillCategories.soft.map((skill, index) => (
                          <Badge 
                            key={index} 
                            variant="secondary" 
                            className="bg-orange-500/10 text-orange-600 border-orange-500/20"
                          >
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
              
              {/* All Skills (if no analysis) */}
              {!analysis && (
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
              )}
            </>
          ) : (
            <p className="text-sm text-muted-foreground italic">
              No skills detected. Consider adding a dedicated "Skills" section to your resume with relevant technical and soft skills.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Experience */}
      <Card className="glass-card border-glass-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-blue-600" />
            Work Experience ({data.experience.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {data.experience.length > 0 ? (
            <div className="space-y-3">
              {data.experience.map((exp, index) => (
                <div 
                  key={index} 
                  className="flex items-start gap-2 p-3 rounded-lg bg-blue-500/5 border border-blue-500/10"
                >
                  <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <span className="text-sm">{exp}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground italic">
              No work experience found. Make sure to include your job titles, companies, and dates in an "Experience" section.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Education */}
      <Card className="glass-card border-glass-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-orange-600" />
            Education ({data.education.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {data.education.length > 0 ? (
            <div className="space-y-3">
              {data.education.map((edu, index) => (
                <div 
                  key={index} 
                  className="flex items-start gap-2 p-3 rounded-lg bg-orange-500/5 border border-orange-500/10"
                >
                  <CheckCircle className="h-4 w-4 text-orange-600 mt-0.5 flex-shrink-0" />
                  <span className="text-sm">{edu}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground italic">
              No education information found. Include your degrees, institutions, and graduation dates in an "Education" section.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-4 pt-4">
        <Button 
          onClick={() => window.location.reload()} 
          variant="outline"
          className="flex-1"
        >
          Upload Another Resume
        </Button>
        <Button 
          onClick={() => window.print()} 
          className="flex-1"
        >
          Print Results
        </Button>
      </div>

      {/* Tips Section */}
      <Card className="glass-card border-glass-border border-blue-500/20 bg-blue-500/5">
        <CardHeader>
          <CardTitle className="text-blue-600 text-lg">💡 Tips for Better Results</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            <li className="flex items-start gap-2">
              <span className="text-blue-600">•</span>
              <span>Use clear section headings like "Skills", "Experience", and "Education"</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600">•</span>
              <span>Include specific technical skills and tools you've used</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600">•</span>
              <span>List job titles, company names, and employment dates clearly</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600">•</span>
              <span>Keep your resume format simple and ATS-friendly (avoid complex layouts)</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600">•</span>
              <span>Include your contact information at the top of the resume</span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};
