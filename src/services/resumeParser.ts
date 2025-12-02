/**
 * Resume Parser Service
 * Frontend service to handle resume parsing via Supabase Edge Functions
 * WITH automatic fallback to client-side parsing
 */

import { LLMResumeData } from '@/components/ResumeParsedView';
import { supabase } from '@/integrations/supabase/client';
import { parseResumeClientSide } from './clientSideParser';

export interface ParseResumeResponse {
  success: boolean;
  message: string;
  data?: LLMResumeData;
  error?: string;
  fallback?: boolean;
}

/**
 * Parse resume using Supabase Edge Function with LLM
 * @param file - PDF file to parse
 * @returns Parsed resume data
 */
export async function parseResumeWithLLM(file: File): Promise<ParseResumeResponse> {
  if (!file) {
    throw new Error('No file provided');
  }

  if (file.type !== 'application/pdf') {
    throw new Error('Only PDF files are supported');
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error('File size must be less than 5MB');
  }

  try {
    console.log('📤 Trying Supabase Edge Function first...');
    console.log(`   File: ${file.name} (${(file.size / 1024).toFixed(2)} KB)`);

    // Create FormData for file upload
    // NOTE: Field name must be 'file' to match Edge Function expectation
    const formData = new FormData();
    formData.append('file', file);

    try {
      // Try Supabase Edge Function first
      const { data, error } = await supabase.functions.invoke('parse-resume', {
        body: formData,
      });

      if (error) {
        console.warn('⚠️  Edge Function error:', error.message);
        throw new Error(error.message);
      }

      if (!data || !data.success) {
        throw new Error(data?.error || data?.message || 'Failed to parse resume');
      }

      console.log('✅ Resume parsed successfully via Edge Function');
      console.log(`   Parser used: ${data.data?._meta?.parser}`);

      return {
        success: true,
        message: data.message || 'Resume parsed successfully',
        data: data.data,
        fallback: false,
      };
    } catch (edgeFunctionError) {
      console.warn('⚠️  Edge Function unavailable, using client-side fallback...');
      console.warn('   Error:', edgeFunctionError);
      
      // FALLBACK: Use client-side parsing
      console.log('🔄 Switching to CLIENT-SIDE parsing...');
      const clientResult = await parseResumeClientSide(file);
      
      console.log('✅ Resume parsed successfully via CLIENT-SIDE parser');
      console.log(`   Parser used: ${clientResult._meta?.parser}`);
      
      return {
        success: true,
        message: 'Resume parsed successfully (client-side fallback)',
        data: clientResult,
        fallback: true,
      };
    }
  } catch (error) {
    console.error('❌ All parsing methods failed:', error);
    
    if (error instanceof Error) {
      throw error;
    }
    
    throw new Error('An unexpected error occurred while parsing the resume');
  }
}

/**
 * Check if Supabase is configured properly
 */
export async function checkSupabaseHealth(): Promise<boolean> {
  try {
    const { error } = await supabase.from('profiles').select('count').limit(1).single();
    // If no error or error is just "no rows", Supabase is working
    return !error || error.code === 'PGRST116';
  } catch (error) {
    console.error('Supabase health check failed:', error);
    return false;
  }
}

