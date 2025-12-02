-- AI cache tables for Job Trends and Tech News

-- Job trends AI cache (4h window used by edge function)
CREATE TABLE IF NOT EXISTS public.job_trends_ai_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain TEXT NOT NULL,
  location TEXT,
  result JSONB NOT NULL,
  last_updated TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(domain, location)
);

-- Tech news themes cache
CREATE TABLE IF NOT EXISTS public.tech_news_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL DEFAULT 'all',
  result JSONB NOT NULL,
  last_updated TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(category)
);

-- Enable RLS
ALTER TABLE public.job_trends_ai_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tech_news_cache ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read caches (optional; writes are via service role)
CREATE POLICY "Read job trends AI cache"
ON public.job_trends_ai_cache FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Read tech news cache"
ON public.tech_news_cache FOR SELECT
TO authenticated
USING (true);


