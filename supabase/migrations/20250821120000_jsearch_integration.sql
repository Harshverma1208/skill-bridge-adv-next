-- JSearch RapidAPI Integration Tables
-- This migration creates tables for caching API responses and rate limiting

-- Cache table for JSearch API responses
CREATE TABLE IF NOT EXISTS jsearch_cache (
  id BIGSERIAL PRIMARY KEY,
  cache_key TEXT UNIQUE NOT NULL,
  response JSONB NOT NULL,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for faster cache lookups
CREATE INDEX IF NOT EXISTS idx_jsearch_cache_key ON jsearch_cache(cache_key);
CREATE INDEX IF NOT EXISTS idx_jsearch_cache_updated ON jsearch_cache(last_updated);

-- Rate limiting table
CREATE TABLE IF NOT EXISTS api_rate_limits (
  id BIGSERIAL PRIMARY KEY,
  endpoint TEXT UNIQUE NOT NULL,
  request_count INTEGER DEFAULT 0,
  last_reset TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for rate limit checks
CREATE INDEX IF NOT EXISTS idx_rate_limits_endpoint ON api_rate_limits(endpoint);

-- Cleanup old cache entries (older than 24 hours) - optional automated cleanup
CREATE OR REPLACE FUNCTION cleanup_old_jsearch_cache()
RETURNS void AS $$
BEGIN
  DELETE FROM jsearch_cache
  WHERE last_updated < NOW() - INTERVAL '24 hours';
END;
$$ LANGUAGE plpgsql;

-- Optional: Create a scheduled job to run cleanup (requires pg_cron extension)
-- SELECT cron.schedule('cleanup-jsearch-cache', '0 2 * * *', 'SELECT cleanup_old_jsearch_cache()');

-- User saved jobs table
CREATE TABLE IF NOT EXISTS user_saved_jobs (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  job_id TEXT NOT NULL,
  job_data JSONB NOT NULL,
  saved_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  notes TEXT,
  status TEXT DEFAULT 'saved' CHECK (status IN ('saved', 'applied', 'interviewing', 'rejected', 'accepted')),
  UNIQUE(user_id, job_id)
);

-- Indexes for user saved jobs
CREATE INDEX IF NOT EXISTS idx_user_saved_jobs_user ON user_saved_jobs(user_id);
CREATE INDEX IF NOT EXISTS idx_user_saved_jobs_status ON user_saved_jobs(status);
CREATE INDEX IF NOT EXISTS idx_user_saved_jobs_saved_at ON user_saved_jobs(saved_at);

-- User job search history
CREATE TABLE IF NOT EXISTS user_job_search_history (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  search_query TEXT NOT NULL,
  filters JSONB,
  results_count INTEGER,
  searched_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for search history
CREATE INDEX IF NOT EXISTS idx_user_search_history_user ON user_job_search_history(user_id);
CREATE INDEX IF NOT EXISTS idx_user_search_history_date ON user_job_search_history(searched_at);

-- Enable Row Level Security
ALTER TABLE user_saved_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_job_search_history ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_saved_jobs
CREATE POLICY "Users can view their own saved jobs"
  ON user_saved_jobs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own saved jobs"
  ON user_saved_jobs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own saved jobs"
  ON user_saved_jobs FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own saved jobs"
  ON user_saved_jobs FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for user_job_search_history
CREATE POLICY "Users can view their own search history"
  ON user_job_search_history FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own search history"
  ON user_job_search_history FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Comments for documentation
COMMENT ON TABLE jsearch_cache IS 'Caches JSearch API responses to reduce API calls and improve performance';
COMMENT ON TABLE api_rate_limits IS 'Tracks API usage to prevent exceeding RapidAPI rate limits';
COMMENT ON TABLE user_saved_jobs IS 'Stores jobs saved by users for later reference and application tracking';
COMMENT ON TABLE user_job_search_history IS 'Tracks user job search queries for analytics and personalization';


