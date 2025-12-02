import { useState, useEffect } from 'react';
import { Navigation } from '@/components/Navigation';
import { PdfUpload } from '@/components/PdfUpload';
import { PdfViewer } from '@/components/PdfViewer';
import { ResumeParsedView, LLMResumeData } from '@/components/ResumeParsedView';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Sparkles, AlertCircle } from 'lucide-react';
import { parseResumeWithLLM } from '@/services/resumeParser';

export default function ResumeCheck() {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [parsedData, setParsedData] = useState<LLMResumeData | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  // Check authentication
  useEffect(() => {
    if (!user) {
      toast({
        title: 'Authentication Required',
        description: 'Please sign in to analyze your resume.',
        variant: 'destructive'
      });
      navigate('/auth');
    }
  }, [user, navigate, toast]);

  // Clean up file URL when component unmounts
  useEffect(() => {
    return () => {
      if (fileUrl) {
        URL.revokeObjectURL(fileUrl);
      }
    };
  }, [fileUrl]);

  const handleFileUpload = async (file: File) => {
    if (!user) {
      toast({
        title: 'Authentication Required',
        description: 'Please log in to analyze your resume',
        variant: 'destructive'
      });
      navigate('/auth');
      return;
    }

    // Create object URL for PDF preview
    const url = URL.createObjectURL(file);
    setFileUrl(url);
    setUploadedFile(file);
    setUploadedFileName(file.name);
    setUploadError(null);
    setIsParsing(true);
    setParsedData(null);

    try {
      console.log('🚀 Starting LLM-powered resume parsing with Supabase...');
      
      // Parse resume using Supabase Edge Function
      const response = await parseResumeWithLLM(file);

      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to parse resume');
      }

      setParsedData(response.data);

      const parserName = 'AI';
      const method = response.fallback ? '(Client-Side)' : '(Supabase Edge Function)';
      
      toast({
        title: 'Resume Analyzed Successfully! 🎉',
        description: `Your resume was analyzed using ${parserName} AI ${method}`,
      });

      console.log('✅ Resume parsing completed');
      console.log('📊 Parsed sections:', {
        hasSummary: !!response.data.summary,
        hasPersonalInfo: !!response.data.personal_info,
        educationCount: response.data.education?.length || 0,
        experienceCount: response.data.experience?.length || 0,
        hasSkills: !!response.data.skills,
        projectsCount: response.data.projects?.length || 0,
        certificationsCount: response.data.certifications?.length || 0,
        achievementsCount: response.data.achievements?.length || 0,
      });

    } catch (error) {
      console.error('❌ Resume parsing error:', error);
      
      let errorMessage = 'Failed to parse resume. Please try again.';
      
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      
      setUploadError(errorMessage);
      toast({
        title: 'Parsing Failed',
        description: errorMessage,
        variant: 'destructive'
      });
    } finally {
      setIsParsing(false);
    }
  };

  const handleReset = () => {
    if (fileUrl) {
      URL.revokeObjectURL(fileUrl);
    }
    setFileUrl(null);
    setUploadedFile(null);
    setUploadedFileName(null);
    setParsedData(null);
    setUploadError(null);
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5">
      <Navigation />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <Card className="glass-card border-glass-border">
            <CardHeader className="text-center space-y-3">
              <div className="flex items-center justify-center gap-2">
                <Sparkles className="h-5 w-5 text-primary animate-pulse" />
                <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium">
                  AI-Powered Resume Parser
                </div>
              </div>
              <CardTitle className="text-3xl font-bold">
                AI Resume Analysis
              </CardTitle>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Upload your PDF resume and let our AI extract structured data with intelligent parsing and analysis.
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              <PdfUpload
                onUpload={handleFileUpload}
                isUploading={isParsing}
                uploadedFileName={uploadedFileName}
              />
              {uploadError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Parsing Failed</AlertTitle>
                  <AlertDescription>{uploadError}</AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* Main Content: PDF Viewer and Parsed Results */}
          {(uploadedFile || parsedData) && (
            <div className="grid gap-8 lg:grid-cols-2">
              {/* PDF Viewer */}
              <div className="space-y-4">
                <PdfViewer file={uploadedFile} fileUrl={fileUrl} />
                {uploadedFile && (
              <Card className="glass-card border-glass-border">
                    <CardContent className="p-4">
                      <button
                        onClick={handleReset}
                        className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors"
                      >
                        Upload Another Resume
                      </button>
                  </CardContent>
                </Card>
                )}
              </div>

              {/* Parsed Results */}
              <div className="space-y-4">
                <ResumeParsedView data={parsedData} isLoading={isParsing} />
              </div>
                        </div>
          )}

          {/* Loading State */}
          {isParsing && !parsedData && (
            <Card className="glass-card border-glass-border">
              <CardContent className="p-8 text-center space-y-4">
                <div className="relative inline-block">
                  <Sparkles className="h-12 w-12 text-primary animate-pulse" />
                  <div className="absolute inset-0 blur-xl bg-primary/30 animate-pulse" />
                </div>
                <div className="space-y-2">
                  <p className="text-lg font-semibold">AI is analyzing your resume...</p>
                  <p className="text-sm text-muted-foreground">
                    Extracting structured data using advanced language models
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
