import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Loader2, AlertCircle } from 'lucide-react';
import { generateRoadmap, generateFallbackRoadmap } from '@/services/generateRoadmap';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface CreateRoadmapModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRoadmapCreated: (roadmap: any) => void;
}

export const CreateRoadmapModal = ({ open, onOpenChange, onRoadmapCreated }: CreateRoadmapModalProps) => {
  // Form fields as per requirements
  const [goal, setGoal] = useState('');
  const [currentLevel, setCurrentLevel] = useState('');
  const [timeAvailability, setTimeAvailability] = useState('2');
  const [learningMode, setLearningMode] = useState('');
  const [deadline, setDeadline] = useState('');
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { user } = useAuth();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to create a roadmap.",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);
    setError(null);
    
    try {
      // Validate inputs
      if (!goal.trim()) {
        throw new Error('Please enter your learning goal');
      }
      if (!currentLevel) {
        throw new Error('Please select your current level');
      }
      if (!learningMode) {
        throw new Error('Please select a learning mode');
      }

      // Generate roadmap using AI
      let roadmapData;
      try {
        roadmapData = await generateRoadmap({
          goal,
          currentLevel,
          timeAvailability: parseFloat(timeAvailability) || 2,
          learningMode,
          deadline: deadline || undefined,
        });
      } catch (aiError) {
        console.error('AI error:', aiError);
        
        // Show error but use fallback
        toast({
          title: "AI Generation Failed",
          description: "Using fallback roadmap. You can regenerate later.",
          variant: "default"
        });
        
        roadmapData = generateFallbackRoadmap({
          goal,
          currentLevel,
          timeAvailability: parseFloat(timeAvailability) || 2,
          learningMode,
          deadline: deadline || undefined,
        });
      }

      // Calculate estimated duration
      const estimatedMonths = roadmapData.total_duration_months || 6;
      
      // Create title from goal
      const title = goal.length > 50 ? goal.substring(0, 47) + '...' : goal;

      // Save to Supabase
      const { data, error: dbError } = await supabase
        .from('roadmaps')
        .insert({
          user_id: user.id,
          title,
          target_role: goal,
          steps: roadmapData.steps,
          estimated_duration_months: estimatedMonths,
          progress: 0
        })
        .select()
        .single();

      if (dbError) {
        throw new Error(`Database error: ${dbError.message}`);
      }

      onRoadmapCreated(data);
      
      toast({
        title: "Roadmap Created! 🎉",
        description: `Your ${roadmapData.steps.length}-step learning roadmap has been generated successfully.`
      });
      
      // Reset form
      setGoal('');
      setCurrentLevel('');
      setTimeAvailability('2');
      setLearningMode('');
      setDeadline('');
      setError(null);
      onOpenChange(false);
      
    } catch (error) {
      console.error('Error creating roadmap:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      setError(errorMessage);
      
      toast({
        title: "Error Creating Roadmap",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create AI-Powered Roadmap</DialogTitle>
          <DialogDescription>
            Fill in your details and let AI generate a personalized 8-10 step learning roadmap
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Error Alert */}
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Learning Goal */}
          <div className="space-y-2">
            <Label htmlFor="goal">
              Learning Goal <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="goal"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="e.g., Become a Full-Stack Developer, Master Machine Learning, Learn Cloud Architecture..."
              rows={3}
              required
              disabled={isGenerating}
            />
            <p className="text-xs text-muted-foreground">
              Describe what you want to learn or achieve
            </p>
          </div>

          {/* Current Level */}
          <div className="space-y-2">
            <Label htmlFor="currentLevel">
              Current Experience Level <span className="text-destructive">*</span>
            </Label>
            <Select 
              value={currentLevel} 
              onValueChange={setCurrentLevel}
              disabled={isGenerating}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Select your current level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Beginner">Beginner - Just starting out</SelectItem>
                <SelectItem value="Intermediate">Intermediate - Some experience</SelectItem>
                <SelectItem value="Advanced">Advanced - Strong foundation</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Time Availability */}
          <div className="space-y-2">
            <Label htmlFor="timeAvailability">
              Time Available Per Day (hours) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="timeAvailability"
              type="number"
              min="0.5"
              max="24"
              step="0.5"
              value={timeAvailability}
              onChange={(e) => setTimeAvailability(e.target.value)}
              placeholder="2"
              required
              disabled={isGenerating}
            />
            <p className="text-xs text-muted-foreground">
              How many hours per day can you dedicate to learning?
            </p>
          </div>

          {/* Learning Mode */}
          <div className="space-y-2">
            <Label htmlFor="learningMode">
              Learning Mode <span className="text-destructive">*</span>
            </Label>
            <Select 
              value={learningMode} 
              onValueChange={setLearningMode}
              disabled={isGenerating}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Select your preferred learning mode" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Self-paced">Self-paced - Learn at your own speed</SelectItem>
                <SelectItem value="Structured">Structured - Follow a fixed schedule</SelectItem>
                <SelectItem value="Project-based">Project-based - Learn by building</SelectItem>
                <SelectItem value="Bootcamp-style">Bootcamp-style - Intensive learning</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Deadline (Optional) */}
          <div className="space-y-2">
            <Label htmlFor="deadline">
              Target Completion Date <span className="text-muted-foreground">(Optional)</span>
            </Label>
            <Input
              id="deadline"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              disabled={isGenerating}
            />
            <p className="text-xs text-muted-foreground">
              When do you want to complete this roadmap?
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => {
                onOpenChange(false);
                setError(null);
              }}
              disabled={isGenerating}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isGenerating} variant="hero">
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating Roadmap...
                </>
              ) : (
                'Generate Roadmap with AI'
              )}
            </Button>
          </div>

          {isGenerating && (
            <div className="text-center text-sm text-muted-foreground">
              <p>✨ AI is crafting your personalized roadmap...</p>
              <p className="text-xs mt-1">This may take 10-30 seconds</p>
            </div>
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
};