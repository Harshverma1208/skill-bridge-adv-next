-- =====================================================
-- ROADMAP GENERATION SYSTEM - DATABASE SCHEMA
-- =====================================================
-- This migration ensures the roadmaps table is properly configured
-- for the GROQ-powered roadmap generation feature
-- =====================================================

-- Create roadmaps table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.roadmaps (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  target_role TEXT NOT NULL,
  estimated_duration_months INTEGER DEFAULT 6,
  steps JSONB NOT NULL DEFAULT '[]'::jsonb,
  progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_roadmaps_user_id ON public.roadmaps(user_id);
CREATE INDEX IF NOT EXISTS idx_roadmaps_created_at ON public.roadmaps(created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE public.roadmaps ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view their own roadmaps" ON public.roadmaps;
DROP POLICY IF EXISTS "Users can create their own roadmaps" ON public.roadmaps;
DROP POLICY IF EXISTS "Users can update their own roadmaps" ON public.roadmaps;
DROP POLICY IF EXISTS "Users can delete their own roadmaps" ON public.roadmaps;

-- Create RLS policies for secure access
CREATE POLICY "Users can view their own roadmaps"
  ON public.roadmaps FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own roadmaps"
  ON public.roadmaps FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own roadmaps"
  ON public.roadmaps FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own roadmaps"
  ON public.roadmaps FOR DELETE
  USING (auth.uid() = user_id);

-- Create trigger function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS update_roadmaps_updated_at ON public.roadmaps;

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_roadmaps_updated_at
    BEFORE UPDATE ON public.roadmaps
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- STEP STRUCTURE (stored in steps JSONB column)
-- =====================================================
-- Each step in the steps array should have this structure:
-- {
--   "id": 1,
--   "title": "Step Title",
--   "description": "Detailed description",
--   "duration": "2 weeks",
--   "status": "pending|completed",
--   "resources": [
--     {
--       "title": "Resource Name",
--       "type": "course|documentation|video|book",
--       "url": "https://example.com"
--     }
--   ],
--   "skills_to_learn": ["Skill 1", "Skill 2"],
--   "projects": [
--     {
--       "name": "Project Name",
--       "description": "Project description"
--     }
--   ],
--   "milestones": ["Milestone 1", "Milestone 2"]
-- }

-- Example query to get roadmaps with step count
COMMENT ON TABLE public.roadmaps IS 'Stores AI-generated learning roadmaps with steps stored as JSONB';
COMMENT ON COLUMN public.roadmaps.steps IS 'JSONB array containing 8-10 learning steps with resources, projects, and milestones';
COMMENT ON COLUMN public.roadmaps.progress IS 'Completion percentage (0-100) calculated from completed steps';



