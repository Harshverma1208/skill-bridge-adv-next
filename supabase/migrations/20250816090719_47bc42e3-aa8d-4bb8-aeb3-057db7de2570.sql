-- Create users skills and career data tables for SkillBridge Next

-- Table for storing different skills and their market data
CREATE TABLE IF NOT EXISTS public.skills (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL, -- e.g., 'Frontend', 'Backend', 'Data Science', 'Design'
  description TEXT,
  demand_score INTEGER NOT NULL DEFAULT 0, -- 1-100 score for market demand
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Table for user skill analyses
CREATE TABLE IF NOT EXISTS public.skill_analyses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  target_role TEXT NOT NULL,
  target_industry TEXT NOT NULL,
  current_skills JSONB NOT NULL DEFAULT '{}'::jsonb, -- Skills with proficiency levels
  skill_gaps JSONB NOT NULL DEFAULT '{}'::jsonb, -- Missing skills analysis
  recommendations TEXT,
  analysis_score INTEGER DEFAULT 0, -- Overall readiness score
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Table for career roadmaps
CREATE TABLE IF NOT EXISTS public.roadmaps (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  target_role TEXT NOT NULL,
  estimated_duration_months INTEGER DEFAULT 6,
  steps JSONB NOT NULL DEFAULT '[]'::jsonb, -- Array of roadmap steps
  progress INTEGER DEFAULT 0, -- 0-100 completion percentage
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Table for companies
CREATE TABLE IF NOT EXISTS public.companies (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  industry TEXT NOT NULL,
  location TEXT,
  website_url TEXT,
  logo_url TEXT,
  description TEXT,
  size_range TEXT, -- e.g., '1-50', '51-200', '201-1000'
  tech_stack TEXT[], -- Array of technologies
  benefits TEXT[], -- Array of benefits
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Table for courses
CREATE TABLE IF NOT EXISTS public.courses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  provider TEXT NOT NULL, -- e.g., 'Coursera', 'Udemy', 'YouTube'
  url TEXT NOT NULL,
  difficulty TEXT NOT NULL, -- 'Beginner', 'Intermediate', 'Advanced'
  category TEXT NOT NULL,
  duration_hours INTEGER,
  rating DECIMAL(3,2),
  is_free BOOLEAN DEFAULT true,
  skills_covered TEXT[], -- Array of skills this course covers
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Table for HR profiles/contacts
CREATE TABLE IF NOT EXISTS public.hr_profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  company TEXT NOT NULL,
  specialization TEXT NOT NULL, -- e.g., 'Tech Recruiting', 'Executive Search'
  location TEXT,
  linkedin_url TEXT,
  email TEXT,
  years_experience INTEGER,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Table for tech news
CREATE TABLE IF NOT EXISTS public.news (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT,
  url TEXT NOT NULL,
  source TEXT NOT NULL,
  category TEXT NOT NULL, -- e.g., 'AI', 'Web Dev', 'Cloud', 'Blockchain'
  published_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security on all tables
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roadmaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hr_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;

-- Create RLS policies

-- Skills are viewable by everyone (public data)
CREATE POLICY "Skills are viewable by everyone" 
ON public.skills 
FOR SELECT 
USING (true);

-- Skill analyses - users can only see their own
CREATE POLICY "Users can view their own skill analyses" 
ON public.skill_analyses 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own skill analyses" 
ON public.skill_analyses 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own skill analyses" 
ON public.skill_analyses 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Roadmaps - users can only see their own
CREATE POLICY "Users can view their own roadmaps" 
ON public.roadmaps 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own roadmaps" 
ON public.roadmaps 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own roadmaps" 
ON public.roadmaps 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Companies are viewable by authenticated users
CREATE POLICY "Companies are viewable by authenticated users" 
ON public.companies 
FOR SELECT 
USING (true);

-- Courses are viewable by authenticated users
CREATE POLICY "Courses are viewable by authenticated users" 
ON public.courses 
FOR SELECT 
USING (true);

-- HR profiles are viewable by authenticated users
CREATE POLICY "HR profiles are viewable by authenticated users" 
ON public.hr_profiles 
FOR SELECT 
USING (true);

-- News is viewable by authenticated users
CREATE POLICY "News is viewable by authenticated users" 
ON public.news 
FOR SELECT 
USING (true);

-- Create updated_at trigger for tables that need it
CREATE TRIGGER update_skill_analyses_updated_at
  BEFORE UPDATE ON public.skill_analyses
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_roadmaps_updated_at
  BEFORE UPDATE ON public.roadmaps
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_companies_updated_at
  BEFORE UPDATE ON public.companies
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_courses_updated_at
  BEFORE UPDATE ON public.courses
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_skills_updated_at
  BEFORE UPDATE ON public.skills
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();