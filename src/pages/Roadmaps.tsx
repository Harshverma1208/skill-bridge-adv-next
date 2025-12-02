import { useState, useEffect } from 'react';
import { Navigation } from '@/components/Navigation';
import { RoadmapTimeline } from '@/components/RoadmapTimeline';
import { CreateRoadmapModal } from '@/components/CreateRoadmapModal';
import { RoadmapStepCard } from '@/components/RoadmapStepCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Plus, Target, Clock, CheckCircle, Sparkles } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { updateStepStatus } from '@/services/updateStepStatus';

interface Roadmap {
  id: string;
  title: string;
  target_role: string;
  progress: number;
  estimated_duration_months: number;
  steps: any[];
  user_id: string;
  created_at: string;
}

export default function Roadmaps() {
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);
  const [selectedRoadmap, setSelectedRoadmap] = useState<Roadmap | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to access roadmaps.",
        variant: "destructive",
      });
      navigate('/auth');
      return;
    }
    
    fetchRoadmaps();
  }, [user, navigate, toast]);

  const fetchRoadmaps = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('roadmaps')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const roadmapsData = (data || []).map(item => ({
        ...item,
        steps: Array.isArray(item.steps) ? item.steps : []
      })) as Roadmap[];

      setRoadmaps(roadmapsData);
      if (roadmapsData.length > 0) {
        setSelectedRoadmap(roadmapsData[0]);
      }
    } catch (error) {
      console.error('Error fetching roadmaps:', error);
      toast({
        title: "Error",
        description: "Failed to load roadmaps. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleStepToggle = async (stepIndex: number) => {
    if (!selectedRoadmap || !user) return;
    
    const currentStep = selectedRoadmap.steps[stepIndex];
    const newStatus = currentStep.status === 'completed' || currentStep.completed ? 'pending' : 'completed';
    
    try {
      // Update using the service
      const result = await updateStepStatus({
        roadmapId: selectedRoadmap.id,
        stepIndex,
        newStatus,
        userId: user.id,
      });

      if (!result.success) {
        throw new Error(result.error || 'Failed to update step status');
      }

      // Update local state
      const updatedSteps = selectedRoadmap.steps.map((step: any, index: number) => 
        index === stepIndex 
          ? { ...step, status: newStatus, completed: newStatus === 'completed' }
          : step
      );

      const updatedRoadmap = {
        ...selectedRoadmap,
        steps: updatedSteps,
        progress: result.newProgress
      };

      setSelectedRoadmap(updatedRoadmap);
      setRoadmaps(roadmaps.map(r => r.id === updatedRoadmap.id ? updatedRoadmap : r));
      
      toast({
        title: newStatus === 'completed' ? "Step Completed! 🎉" : "Step Marked as Pending",
        description: `Progress: ${result.newProgress}%`,
      });
    } catch (error) {
      console.error('Error updating roadmap:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update progress",
        variant: "destructive",
      });
    }
  };

  const handleRoadmapCreated = (newRoadmap: Roadmap) => {
    setRoadmaps(prev => [newRoadmap, ...prev]);
    setSelectedRoadmap(newRoadmap);
  };

  if (!user) {
    return null; // Will redirect in useEffect
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading your roadmaps...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="flex justify-between items-center mb-12">
          <div>
            <div className="inline-flex items-center px-4 py-2 rounded-full glass-card border-glass-border text-sm mb-4">
              <BookOpen className="w-4 h-4 text-primary mr-2" />
              <span className="text-foreground">Personalized Learning</span>
            </div>
            <h1 className="text-4xl font-bold text-foreground mb-4">
              Career Roadmaps
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl">
              Follow AI-generated learning paths to achieve your career goals
            </p>
          </div>
          <Button onClick={() => setShowCreateModal(true)} variant="hero">
            <Plus className="w-4 h-4 mr-2" />
            Create Roadmap
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Roadmap List */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-foreground mb-4">Your Roadmaps</h2>
            {roadmaps.length === 0 ? (
              <Card className="glass-card border-glass-border p-8 text-center">
                <BookOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">No Roadmaps Yet</h3>
                <p className="text-muted-foreground mb-4">
                  Create your first AI-powered learning roadmap to start your journey.
                </p>
                <Button onClick={() => setShowCreateModal(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Roadmap
                </Button>
              </Card>
            ) : (
              roadmaps.map((roadmap) => (
                <Card 
                  key={roadmap.id}
                  className={`glass-card border-glass-border cursor-pointer transition-all hover:border-primary/50 ${
                    selectedRoadmap?.id === roadmap.id ? 'ring-2 ring-primary/20 border-primary/50' : ''
                  }`}
                  onClick={() => setSelectedRoadmap(roadmap)}
                >
                  <CardContent className="p-6">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-foreground">{roadmap.title}</h3>
                          <p className="text-sm text-muted-foreground">{roadmap.target_role}</p>
                        </div>
                        <Badge variant="outline" className="ml-2">
                          <Clock className="w-3 h-3 mr-1" />
                          {roadmap.estimated_duration_months} months
                        </Badge>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Progress</span>
                          <span className="font-medium">{roadmap.progress}%</span>
                        </div>
                        <Progress value={roadmap.progress} className="h-2" />
                      </div>
                      
                      <div className="flex items-center text-sm text-muted-foreground">
                        <CheckCircle className="w-4 h-4 mr-1" />
                        {roadmap.steps.filter((step: any) => step.completed).length} of {roadmap.steps.length} steps completed
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Roadmap Details */}
          <div className="lg:col-span-2">
            {selectedRoadmap ? (
              <div className="space-y-6">
                <Card className="glass-card border-glass-border">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-2xl">{selectedRoadmap.title}</CardTitle>
                        <p className="text-lg text-muted-foreground">{selectedRoadmap.target_role}</p>
                      </div>
                      <Badge variant="outline" className="text-lg px-3 py-1">
                        {selectedRoadmap.progress}% Complete
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Progress value={selectedRoadmap.progress} className="h-3 mb-4" />
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-2 text-primary" />
                        <span>{selectedRoadmap.estimated_duration_months} months estimated</span>
                      </div>
                      <div className="flex items-center">
                        <Target className="w-4 h-4 mr-2 text-primary" />
                        <span>{selectedRoadmap.steps.length} learning steps</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="glass-card border-glass-border">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="flex items-center">
                          <Sparkles className="w-5 h-5 mr-2 text-primary" />
                          Learning Steps
                        </CardTitle>
                        <p className="text-muted-foreground text-sm mt-1">
                          Track your progress through each milestone
                        </p>
                      </div>
                      <Badge variant="secondary" className="text-sm">
                        {selectedRoadmap.steps.filter((s: any) => s.status === 'completed' || s.completed).length} / {selectedRoadmap.steps.length}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {selectedRoadmap.steps.map((step: any, index: number) => (
                        <RoadmapStepCard
                          key={step.id || index}
                          step={{
                            ...step,
                            status: step.status || (step.completed ? 'completed' : 'pending'),
                            duration: step.duration || step.duration_weeks ? `${step.duration_weeks} weeks` : 'N/A'
                          }}
                          stepNumber={index + 1}
                          onToggle={() => handleStepToggle(index)}
                        />
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <RoadmapTimeline steps={selectedRoadmap.steps} />
              </div>
            ) : (
              <Card className="glass-card border-glass-border flex items-center justify-center h-96">
                <div className="text-center">
                  <BookOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Select a roadmap to view details, or create your first one!
                  </p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>

      <CreateRoadmapModal 
        open={showCreateModal} 
        onOpenChange={setShowCreateModal}
        onRoadmapCreated={handleRoadmapCreated}
      />
    </div>
  );
}