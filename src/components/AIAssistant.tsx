import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sparkles, Brain, FileText } from 'lucide-react';
import { geminiAPI } from '@/lib/gemini-api';

export const AIAssistant: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [skillData, setSkillData] = useState({
    targetRole: '',
    experienceLevel: '',
    currentSkills: ''
  });
  const [resumeData, setResumeData] = useState({
    resumeText: '',
    targetRole: ''
  });
  const { toast } = useToast();

  const handleSkillAnalysis = async () => {
    if (!skillData.targetRole || !skillData.experienceLevel) {
      toast({
        title: "Missing Information",
        description: "Please fill in target role and experience level.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const response = await geminiAPI.analyzeSkills({
        targetRole: skillData.targetRole,
        experienceLevel: skillData.experienceLevel,
        currentSkills: skillData.currentSkills.split(',').map(s => s.trim()).filter(Boolean)
      });

      if (response.success) {
        setResults(response.data);
        toast({
          title: "Analysis Complete",
          description: "Your skill analysis has been generated successfully!",
        });
      } else {
        throw new Error(response.error);
      }
    } catch (error) {
      console.error('Skill analysis error:', error);
      toast({
        title: "Analysis Failed",
        description: "Failed to analyze skills. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResumeAnalysis = async () => {
    if (!resumeData.resumeText) {
      toast({
        title: "Missing Information",
        description: "Please provide your resume text.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const response = await geminiAPI.analyzeResume({
        resumeText: resumeData.resumeText,
        targetRole: resumeData.targetRole || undefined
      });

      if (response.success) {
        setResults(response.data);
        toast({
          title: "Analysis Complete",
          description: "Your resume has been analyzed successfully!",
        });
      } else {
        throw new Error(response.error);
      }
    } catch (error) {
      console.error('Resume analysis error:', error);
      toast({
        title: "Analysis Failed",
        description: "Failed to analyze resume. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            AI Career Assistant
          </CardTitle>
          <CardDescription>
            Powered by Gemini AI - Get personalized insights for your career development
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Skill Analysis Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Brain className="w-5 h-5" />
              Skill Analysis
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Target Role</label>
                <Input
                  placeholder="e.g., Frontend Developer"
                  value={skillData.targetRole}
                  onChange={(e) => setSkillData({ ...skillData, targetRole: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm font-medium">Experience Level</label>
                <select
                  className="w-full p-2 border rounded-md"
                  value={skillData.experienceLevel}
                  onChange={(e) => setSkillData({ ...skillData, experienceLevel: e.target.value })}
                >
                  <option value="">Select level</option>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Current Skills (comma-separated)</label>
              <Input
                placeholder="e.g., JavaScript, React, HTML, CSS"
                value={skillData.currentSkills}
                onChange={(e) => setSkillData({ ...skillData, currentSkills: e.target.value })}
              />
            </div>
            <Button onClick={handleSkillAnalysis} disabled={loading} className="w-full">
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Brain className="w-4 h-4 mr-2" />}
              Analyze Skills
            </Button>
          </div>

          {/* Resume Analysis Section */}
          <div className="space-y-4 pt-6 border-t">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Resume Analysis
            </h3>
            <div>
              <label className="text-sm font-medium">Resume Text</label>
              <Textarea
                placeholder="Paste your resume text here..."
                value={resumeData.resumeText}
                onChange={(e) => setResumeData({ ...resumeData, resumeText: e.target.value })}
                rows={4}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Target Role (optional)</label>
              <Input
                placeholder="e.g., Software Engineer"
                value={resumeData.targetRole}
                onChange={(e) => setResumeData({ ...resumeData, targetRole: e.target.value })}
              />
            </div>
            <Button onClick={handleResumeAnalysis} disabled={loading} className="w-full">
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <FileText className="w-4 h-4 mr-2" />}
              Analyze Resume
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results Display */}
      {results && (
        <Card>
          <CardHeader>
            <CardTitle>Analysis Results</CardTitle>
          </CardHeader>
          <CardContent>
            {results.score && (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <Badge variant="secondary">Score: {results.score}/100</Badge>
                  {results.estimatedTimeToTarget && (
                    <Badge variant="outline">Time to Target: {results.estimatedTimeToTarget}</Badge>
                  )}
                </div>
                
                {results.skillGaps && (
                  <div>
                    <h4 className="font-semibold mb-2">Skill Gaps</h4>
                    <div className="flex flex-wrap gap-2">
                      {results.skillGaps.map((skill: string, index: number) => (
                        <Badge key={index} variant="destructive">{skill}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {results.recommendations && (
                  <div>
                    <h4 className="font-semibold mb-2">Recommendations</h4>
                    <ul className="list-disc list-inside space-y-1">
                      {results.recommendations.map((rec: string, index: number) => (
                        <li key={index} className="text-sm">{rec}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {results.ats_score && (
                  <div>
                    <h4 className="font-semibold mb-2">Resume Analysis</h4>
                    <div className="flex items-center gap-4 mb-4">
                      <Badge variant="secondary">ATS Score: {results.ats_score}/100</Badge>
                    </div>
                    
                    {results.technical_skills && (
                      <div className="mb-4">
                        <h5 className="font-medium mb-2">Technical Skills</h5>
                        <div className="flex flex-wrap gap-2">
                          {results.technical_skills.map((skill: string, index: number) => (
                            <Badge key={index} variant="default">{skill}</Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {results.improvement_areas && (
                      <div>
                        <h5 className="font-medium mb-2">Improvement Areas</h5>
                        <ul className="list-disc list-inside space-y-1">
                          {results.improvement_areas.map((area: string, index: number) => (
                            <li key={index} className="text-sm">{area}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};
