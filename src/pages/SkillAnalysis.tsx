import { useState } from 'react';
import { Navigation } from '@/components/Navigation';
import { SkillAnalysisResult } from '@/components/SkillAnalysisResult';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Brain, Loader2, AlertCircle, Sparkles, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import {
  generateSkillAnalysis,
  generateFallbackAnalysis,
  type SkillAnalysisResponse,
} from '@/services/generateSkillAnalysis';

// Common skills list for quick selection
const commonSkills = [
  'JavaScript', 'TypeScript', 'React', 'Vue.js', 'Angular', 'Node.js', 'Python', 'Java',
  'C++', 'Go', 'Rust', 'PHP', 'Ruby', 'SQL', 'MongoDB', 'PostgreSQL', 'Docker', 'Kubernetes',
  'AWS', 'Azure', 'GCP', 'Git', 'CI/CD', 'DevOps', 'Machine Learning', 'Data Analysis',
  'UI/UX Design', 'Project Management', 'Agile', 'Scrum', 'Testing', 'TDD', 'REST API',
  'GraphQL', 'Redux', 'Next.js', 'Express', 'Django', 'Flask', 'Spring Boot'
];

export default function SkillAnalysis() {
  // Form state
  const [targetRole, setTargetRole] = useState('');
  const [currentExperience, setCurrentExperience] = useState('');
  const [customSkillInput, setCustomSkillInput] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [targetIndustry, setTargetIndustry] = useState('');

  // UI state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<SkillAnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saveToDb, setSaveToDb] = useState(true);

  const { user } = useAuth();
  const { toast } = useToast();

  // Skill management
  const handleSkillToggle = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const handleAddCustomSkill = () => {
    const trimmed = customSkillInput.trim();
    if (trimmed && !selectedSkills.includes(trimmed)) {
      setSelectedSkills((prev) => [...prev, trimmed]);
      setCustomSkillInput('');
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setSelectedSkills((prev) => prev.filter((s) => s !== skill));
  };

  // Save analysis to Supabase
  const saveAnalysisToDatabase = async (analysis: SkillAnalysisResponse) => {
    if (!user || !saveToDb) return;

    try {
      const { error: dbError } = await supabase.from('skill_analyses').insert({
        user_id: user.id,
        target_role: targetRole,
        target_industry: targetIndustry || 'General',
        current_skills: selectedSkills,
        skill_gaps: {
          core_skills: analysis.missing_skills.core_skills,
          technologies: analysis.missing_skills.technologies,
          tools: analysis.missing_skills.tools,
          concepts: analysis.missing_skills.concepts,
        },
        recommendations: JSON.stringify({
          learning_path: analysis.recommended_learning_path,
          projects: analysis.project_recommendations,
          resources: analysis.resource_recommendations,
        }),
        analysis_score: analysis.overall_readiness_score,
      });

      if (dbError) {
        console.error('Error saving to database:', dbError);
        toast({
          title: 'Analysis Complete',
          description: 'Analysis generated but not saved to database.',
          variant: 'default',
        });
      } else {
        toast({
          title: 'Success! 🎉',
          description: 'Your skill analysis has been generated and saved.',
        });
      }
    } catch (err) {
      console.error('Database save error:', err);
    }
  };

  // Main analysis function
  const handleAnalyze = async () => {
    // Validation
    if (!targetRole.trim()) {
      setError('Please enter your target role');
      return;
    }
    if (!currentExperience.trim()) {
      setError('Please describe your current experience');
      return;
    }
    if (selectedSkills.length === 0) {
      setError('Please select or add at least one current skill');
      return;
    }

    setError(null);
    setIsAnalyzing(true);
    
    try {
      // Try to generate with GROQ
      let analysis: SkillAnalysisResponse;
      
      try {
        analysis = await generateSkillAnalysis({
          targetRole,
          currentExperience,
          currentSkills: selectedSkills,
          targetIndustry: targetIndustry || undefined,
        });

        toast({
          title: 'AI Analysis Complete',
          description: 'Your skills have been analyzed successfully.',
        });
      } catch (aiError) {
        console.error('AI error:', aiError);
        
        // Use fallback analysis
        toast({
          title: 'Using Fallback Analysis',
          description: 'AI service unavailable, generated offline analysis.',
          variant: 'default',
        });

        analysis = generateFallbackAnalysis({
          targetRole,
          currentExperience,
          currentSkills: selectedSkills,
          targetIndustry: targetIndustry || undefined,
        });
      }

      // Set the result
      setAnalysisResult(analysis);

      // Save to database
      if (saveToDb) {
        await saveAnalysisToDatabase(analysis);
      } else {
      toast({
          title: 'Analysis Complete! 🎉',
          description: 'Your skill gap analysis has been generated.',
        });
      }
    } catch (err) {
      console.error('Analysis error:', err);
      setError(err instanceof Error ? err.message : 'Failed to analyze skills');
      toast({
        title: 'Analysis Failed',
        description: 'Failed to generate analysis. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center px-4 py-2 rounded-full glass-card border-glass-border text-sm mb-4">
            <Sparkles className="w-4 h-4 text-primary mr-2" />
            <span className="text-foreground">AI-Powered Analysis</span>
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Comprehensive Skill Gap Analysis
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Get detailed insights into your skills, identify gaps, and receive personalized recommendations
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Analysis Form */}
          <div className="lg:col-span-1">
            <Card className="glass-card border-glass-border sticky top-4">
            <CardHeader>
              <CardTitle className="flex items-center">
                  <Brain className="w-5 h-5 mr-2 text-primary" />
                  Skill Analysis Form
              </CardTitle>
                <CardDescription>Fill in your details for AI analysis</CardDescription>
            </CardHeader>
              <CardContent className="space-y-5">
                {/* Error Alert */}
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {/* Target Role */}
                <div className="space-y-2">
                  <Label htmlFor="targetRole">
                    Target Role <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="targetRole"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    placeholder="e.g., Full-Stack Developer, Data Scientist"
                    disabled={isAnalyzing}
                  />
                  <p className="text-xs text-muted-foreground">What role are you aiming for?</p>
                </div>

                {/* Current Experience */}
                <div className="space-y-2">
                  <Label htmlFor="currentExperience">
                    Current Experience <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    id="currentExperience"
                    value={currentExperience}
                    onChange={(e) => setCurrentExperience(e.target.value)}
                    placeholder="e.g., 2 years in web development, built 5 projects..."
                    rows={3}
                    disabled={isAnalyzing}
                  />
                  <p className="text-xs text-muted-foreground">Describe your experience</p>
                </div>

                {/* Target Industry (Optional) */}
                <div className="space-y-2">
                  <Label htmlFor="targetIndustry">Target Industry (Optional)</Label>
                  <Input
                    id="targetIndustry"
                    value={targetIndustry}
                    onChange={(e) => setTargetIndustry(e.target.value)}
                    placeholder="e.g., FinTech, Healthcare, E-commerce"
                    disabled={isAnalyzing}
                  />
              </div>

                {/* Current Skills */}
                <div className="space-y-2">
                  <Label>
                    Current Skills <span className="text-destructive">*</span>
                  </Label>
                  
                  {/* Custom skill input */}
                  <div className="flex gap-2">
                    <Input
                      value={customSkillInput}
                      onChange={(e) => setCustomSkillInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAddCustomSkill()}
                      placeholder="Add custom skill..."
                      disabled={isAnalyzing}
                    />
                    <Button
                      type="button"
                      onClick={handleAddCustomSkill}
                      disabled={!customSkillInput.trim() || isAnalyzing}
                      variant="outline"
                    >
                      Add
                    </Button>
              </div>

                  {/* Selected skills display */}
                  {selectedSkills.length > 0 && (
                    <div className="flex flex-wrap gap-2 p-3 rounded-lg border border-glass-border bg-muted/30">
                      {selectedSkills.map((skill) => (
                        <Badge
                          key={skill}
                          variant="default"
                          className="cursor-pointer hover:bg-destructive transition-colors"
                          onClick={() => handleRemoveSkill(skill)}
                        >
                          {skill}
                          <X className="w-3 h-3 ml-1" />
                        </Badge>
                      ))}
                    </div>
                  )}

                  {/* Common skills selection */}
                  <div className="max-h-40 overflow-y-auto p-2 rounded-lg border border-glass-border">
                    <p className="text-xs text-muted-foreground mb-2">Quick select:</p>
                    <div className="flex flex-wrap gap-1">
                      {commonSkills.map((skill) => (
                    <Badge
                      key={skill}
                          variant={selectedSkills.includes(skill) ? 'default' : 'outline'}
                          className="cursor-pointer hover:bg-primary/80 transition-colors text-xs"
                      onClick={() => handleSkillToggle(skill)}
                    >
                      {skill}
                    </Badge>
                  ))}
                </div>
                  </div>

                  <p className="text-xs text-muted-foreground">
                    Selected: {selectedSkills.length} skill{selectedSkills.length !== 1 ? 's' : ''}
                </p>
              </div>

                {/* Save to DB option */}
                {user && (
                  <div className="flex items-center space-x-2 p-3 rounded-lg bg-muted/50">
                    <input
                      type="checkbox"
                      id="saveToDb"
                      checked={saveToDb}
                      onChange={(e) => setSaveToDb(e.target.checked)}
                      className="rounded"
                    />
                    <Label htmlFor="saveToDb" className="text-sm cursor-pointer">
                      Save analysis to my account
                    </Label>
                  </div>
                )}

                {/* Analyze Button */}
              <Button 
                  onClick={handleAnalyze}
                  disabled={isAnalyzing || !targetRole || !currentExperience || selectedSkills.length === 0}
                className="w-full" 
                  variant="hero"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Analyzing Your Skills...
                  </>
                ) : (
                  <>
                    <Brain className="w-4 h-4 mr-2" />
                      Generate Skill Analysis
                  </>
                )}
              </Button>

                {isAnalyzing && (
                  <div className="text-center text-sm text-muted-foreground">
                    <p>✨ AI is analyzing your skills...</p>
                    <p className="text-xs mt-1">This may take 15-30 seconds</p>
                  </div>
                )}
                </CardContent>
              </Card>
                      </div>

          {/* Results Section */}
          <div className="lg:col-span-2">
            {analysisResult ? (
              <SkillAnalysisResult analysis={analysisResult} />
            ) : (
              <Card className="glass-card border-glass-border flex items-center justify-center min-h-[600px]">
                <div className="text-center space-y-4 p-8">
                  <Brain className="w-20 h-20 text-muted-foreground mx-auto" />
                  <h3 className="text-2xl font-semibold text-foreground">
                    Ready to Analyze Your Skills
                  </h3>
                  <p className="text-muted-foreground max-w-md mx-auto">
                    Fill out the form on the left with your target role, experience, and current skills.
                    Our AI will generate a comprehensive skill gap analysis with personalized recommendations.
                  </p>
                  <div className="pt-4">
                    <Badge variant="outline" className="text-sm">
                      <Sparkles className="w-3 h-3 mr-1" />
                      Powered by AI
                    </Badge>
                  </div>
                  </div>
              </Card>
            )}
              </div>
        </div>
      </div>
    </div>
  );
}
