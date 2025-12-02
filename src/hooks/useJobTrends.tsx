/**
 * Custom hook for fetching and managing job trends data
 */

import { useState, useEffect, useCallback } from 'react';
import {
  fetchComprehensiveJobTrends,
  type JobTrendsData,
} from '@/services/jobTrendsService';
import {
  analyzeJobTrendsWithAI,
  generateFallbackAnalysis,
  type AITrendsAnalysis,
} from '@/services/groqTrendsAnalysis';

export interface UseJobTrendsOptions {
  queries: string[];
  location?: string;
  autoFetch?: boolean;
}

export interface UseJobTrendsReturn {
  trendsData: JobTrendsData | null;
  aiAnalysis: AITrendsAnalysis | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  retry: () => Promise<void>;
}

/**
 * Hook to fetch and analyze job trends data
 */
export function useJobTrends(options: UseJobTrendsOptions): UseJobTrendsReturn {
  const { queries, location = 'India', autoFetch = true } = options;

  const [trendsData, setTrendsData] = useState<JobTrendsData | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<AITrendsAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (queries.length === 0) {
      setError('No queries provided');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Step 1: Fetch job trends data
      console.log('Fetching job trends for:', queries);
      const trends = await fetchComprehensiveJobTrends(queries, location);
      setTrendsData(trends);

      // Step 2: Analyze with AI
      console.log('Analyzing trends with AI...');
      let analysis: AITrendsAnalysis;

      try {
        analysis = await analyzeJobTrendsWithAI(trends, location);
      } catch (aiError) {
        console.warn('AI analysis failed, using fallback:', aiError);
        // Use fallback analysis if AI fails
        analysis = generateFallbackAnalysis(trends);
      }

      setAiAnalysis(analysis);
      setError(null);
    } catch (err) {
      console.error('Error fetching job trends:', err);
      setError(
        err instanceof Error ? err.message : 'Failed to fetch job trends data'
      );
      setTrendsData(null);
      setAiAnalysis(null);
    } finally {
      setLoading(false);
    }
  }, [queries, location]);

  const retry = useCallback(async () => {
    await fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (autoFetch) {
      fetchData();
    }
  }, [autoFetch, fetchData]);

  return {
    trendsData,
    aiAnalysis,
    loading,
    error,
    refetch: fetchData,
    retry,
  };
}

/**
 * Hook for analyzing existing trends data with AI
 */
export function useGroqAnalysis(trendsData: JobTrendsData | null, region: string = 'India') {
  const [analysis, setAnalysis] = useState<AITrendsAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analyze = useCallback(async () => {
    if (!trendsData) {
      setError('No trends data to analyze');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await analyzeJobTrendsWithAI(trendsData, region);
      setAnalysis(result);
      setError(null);
    } catch (err) {
      console.error('AI analysis error:', err);
      setError(err instanceof Error ? err.message : 'Analysis failed');
      // Use fallback
      const fallback = generateFallbackAnalysis(trendsData);
      setAnalysis(fallback);
    } finally {
      setLoading(false);
    }
  }, [trendsData, region]);

  useEffect(() => {
    if (trendsData) {
      analyze();
    }
  }, [trendsData, analyze]);

  return {
    analysis,
    loading,
    error,
    refetch: analyze,
  };
}



