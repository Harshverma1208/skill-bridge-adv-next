/**
 * Service to update roadmap step status in Supabase
 */

import { supabase } from '@/integrations/supabase/client';

export interface UpdateStepStatusParams {
  roadmapId: string;
  stepIndex: number;
  newStatus: 'pending' | 'completed';
  userId: string;
}

export interface UpdateStepStatusResult {
  success: boolean;
  newProgress: number;
  error?: string;
}

/**
 * Update the status of a specific step in a roadmap
 */
export async function updateStepStatus(
  params: UpdateStepStatusParams
): Promise<UpdateStepStatusResult> {
  try {
    const { roadmapId, stepIndex, newStatus, userId } = params;

    // First, fetch the current roadmap
    const { data: roadmap, error: fetchError } = await supabase
      .from('roadmaps')
      .select('steps, user_id')
      .eq('id', roadmapId)
      .single();

    if (fetchError) {
      throw new Error(`Failed to fetch roadmap: ${fetchError.message}`);
    }

    if (!roadmap) {
      throw new Error('Roadmap not found');
    }

    // Verify user owns this roadmap
    if (roadmap.user_id !== userId) {
      throw new Error('Unauthorized: You do not own this roadmap');
    }

    // Parse and update the steps
    const steps = Array.isArray(roadmap.steps) ? roadmap.steps : [];
    
    if (stepIndex < 0 || stepIndex >= steps.length) {
      throw new Error('Invalid step index');
    }

    // Update the specific step status
    steps[stepIndex] = {
      ...steps[stepIndex],
      status: newStatus,
      completed: newStatus === 'completed', // For backwards compatibility
    };

    // Calculate new progress
    const completedSteps = steps.filter(
      (step: any) => step.status === 'completed' || step.completed === true
    ).length;
    const newProgress = Math.round((completedSteps / steps.length) * 100);

    // Update the database
    const { error: updateError } = await supabase
      .from('roadmaps')
      .update({
        steps,
        progress: newProgress,
        updated_at: new Date().toISOString(),
      })
      .eq('id', roadmapId)
      .eq('user_id', userId);

    if (updateError) {
      throw new Error(`Failed to update roadmap: ${updateError.message}`);
    }

    return {
      success: true,
      newProgress,
    };
  } catch (error) {
    console.error('Error updating step status:', error);
    
    return {
      success: false,
      newProgress: 0,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}

/**
 * Batch update multiple steps at once
 */
export async function batchUpdateSteps(
  roadmapId: string,
  updates: Array<{ stepIndex: number; newStatus: 'pending' | 'completed' }>,
  userId: string
): Promise<UpdateStepStatusResult> {
  try {
    // Fetch current roadmap
    const { data: roadmap, error: fetchError } = await supabase
      .from('roadmaps')
      .select('steps, user_id')
      .eq('id', roadmapId)
      .single();

    if (fetchError || !roadmap) {
      throw new Error('Failed to fetch roadmap');
    }

    if (roadmap.user_id !== userId) {
      throw new Error('Unauthorized');
    }

    const steps = Array.isArray(roadmap.steps) ? [...roadmap.steps] : [];

    // Apply all updates
    updates.forEach(({ stepIndex, newStatus }) => {
      if (stepIndex >= 0 && stepIndex < steps.length) {
        steps[stepIndex] = {
          ...steps[stepIndex],
          status: newStatus,
          completed: newStatus === 'completed',
        };
      }
    });

    // Calculate new progress
    const completedSteps = steps.filter(
      (step: any) => step.status === 'completed' || step.completed === true
    ).length;
    const newProgress = Math.round((completedSteps / steps.length) * 100);

    // Update database
    const { error: updateError } = await supabase
      .from('roadmaps')
      .update({
        steps,
        progress: newProgress,
        updated_at: new Date().toISOString(),
      })
      .eq('id', roadmapId)
      .eq('user_id', userId);

    if (updateError) {
      throw new Error('Failed to update roadmap');
    }

    return {
      success: true,
      newProgress,
    };
  } catch (error) {
    return {
      success: false,
      newProgress: 0,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}



