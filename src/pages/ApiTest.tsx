// API Test Page - Test RapidAPI JSearch Integration
import { useState } from 'react';
import { Navigation } from '@/components/Navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, XCircle, Loader2, AlertCircle } from 'lucide-react';
import { jSearchAPI } from '@/lib/jsearch-api';

export default function ApiTest() {
  const [testing, setTesting] = useState(false);
  const [results, setResults] = useState<{
    quickSearch?: { success: boolean; message: string; data?: any };
    searchJobs?: { success: boolean; message: string; data?: any };
    remoteJobs?: { success: boolean; message: string; data?: any };
  }>({});

  const runTests = async () => {
    setTesting(true);
    setResults({});

    // Test 1: Quick Search
    try {
      const quickSearchResult = await jSearchAPI.quickSearch('software engineer', 1);
      setResults(prev => ({
        ...prev,
        quickSearch: {
          success: quickSearchResult.success,
          message: quickSearchResult.success 
            ? `Found ${quickSearchResult.data?.length || 0} jobs` 
            : quickSearchResult.error || 'Failed',
          data: quickSearchResult.data
        }
      }));
    } catch (error) {
      setResults(prev => ({
        ...prev,
        quickSearch: {
          success: false,
          message: error instanceof Error ? error.message : 'Unknown error'
        }
      }));
    }

    // Small delay between tests
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Test 2: Advanced Search
    try {
      const searchResult = await jSearchAPI.searchJobs({
        query: 'react developer',
        country: 'us',
        date_posted: 'week',
        page: 1
      });
      setResults(prev => ({
        ...prev,
        searchJobs: {
          success: searchResult.success,
          message: searchResult.success 
            ? `Found ${searchResult.data?.data?.length || 0} jobs` 
            : searchResult.error || 'Failed',
          data: searchResult.data
        }
      }));
    } catch (error) {
      setResults(prev => ({
        ...prev,
        searchJobs: {
          success: false,
          message: error instanceof Error ? error.message : 'Unknown error'
        }
      }));
    }

    // Small delay between tests
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Test 3: Remote Jobs
    try {
      const remoteResult = await jSearchAPI.searchRemoteJobs('python developer');
      setResults(prev => ({
        ...prev,
        remoteJobs: {
          success: remoteResult.success,
          message: remoteResult.success 
            ? `Found ${remoteResult.data?.data?.length || 0} remote jobs` 
            : remoteResult.error || 'Failed',
          data: remoteResult.data
        }
      }));
    } catch (error) {
      setResults(prev => ({
        ...prev,
        remoteJobs: {
          success: false,
          message: error instanceof Error ? error.message : 'Unknown error'
        }
      }));
    }

    setTesting(false);
  };

  const getStatusIcon = (success?: boolean) => {
    if (success === undefined) return <AlertCircle className="w-5 h-5 text-muted-foreground" />;
    return success 
      ? <CheckCircle className="w-5 h-5 text-green-600" /> 
      : <XCircle className="w-5 h-5 text-red-600" />;
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">API Integration Test</h1>
          <p className="text-xl text-muted-foreground">
            Test the RapidAPI JSearch integration
          </p>
        </div>

        {/* Test Instructions */}
        <Alert className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Before testing:</strong> Make sure you have deployed the Edge Function and set the RAPIDAPI_KEY in Supabase secrets.
          </AlertDescription>
        </Alert>

        {/* Run Tests Button */}
        <Card className="glass-card border-glass-border mb-6">
          <CardContent className="p-6 text-center">
            <Button
              onClick={runTests}
              disabled={testing}
              size="lg"
              className="w-full sm:w-auto"
            >
              {testing ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Running Tests...
                </>
              ) : (
                'Run API Tests'
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Test Results */}
        <div className="space-y-4">
          {/* Test 1: Quick Search */}
          <Card className="glass-card border-glass-border">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {getStatusIcon(results.quickSearch?.success)}
                    Test 1: Quick Search
                  </CardTitle>
                  <CardDescription>Testing jSearchAPI.quickSearch()</CardDescription>
                </div>
                {results.quickSearch && (
                  <Badge variant={results.quickSearch.success ? 'default' : 'destructive'}>
                    {results.quickSearch.success ? 'PASS' : 'FAIL'}
                  </Badge>
                )}
              </div>
            </CardHeader>
            {results.quickSearch && (
              <CardContent>
                <p className="text-sm mb-2">
                  <strong>Query:</strong> "software engineer"
                </p>
                <p className="text-sm mb-2">
                  <strong>Result:</strong> {results.quickSearch.message}
                </p>
                {results.quickSearch.data && (
                  <div className="mt-4 p-4 bg-muted rounded-lg">
                    <p className="text-xs font-mono mb-2">
                      <strong>Sample Job:</strong>
                    </p>
                    <pre className="text-xs overflow-auto">
                      {JSON.stringify(results.quickSearch.data[0], null, 2).slice(0, 500)}...
                    </pre>
                  </div>
                )}
              </CardContent>
            )}
          </Card>

          {/* Test 2: Advanced Search */}
          <Card className="glass-card border-glass-border">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {getStatusIcon(results.searchJobs?.success)}
                    Test 2: Advanced Search
                  </CardTitle>
                  <CardDescription>Testing jSearchAPI.searchJobs() with filters</CardDescription>
                </div>
                {results.searchJobs && (
                  <Badge variant={results.searchJobs.success ? 'default' : 'destructive'}>
                    {results.searchJobs.success ? 'PASS' : 'FAIL'}
                  </Badge>
                )}
              </div>
            </CardHeader>
            {results.searchJobs && (
              <CardContent>
                <p className="text-sm mb-2">
                  <strong>Query:</strong> "react developer" (US, last week)
                </p>
                <p className="text-sm mb-2">
                  <strong>Result:</strong> {results.searchJobs.message}
                </p>
                {results.searchJobs.data && (
                  <div className="mt-4 p-4 bg-muted rounded-lg">
                    <p className="text-xs font-mono mb-2">
                      <strong>Response Structure:</strong>
                    </p>
                    <pre className="text-xs overflow-auto">
                      {JSON.stringify({
                        status: results.searchJobs.data.status,
                        total_results: results.searchJobs.data.data?.length,
                        first_job: results.searchJobs.data.data?.[0]?.job_title
                      }, null, 2)}
                    </pre>
                  </div>
                )}
              </CardContent>
            )}
          </Card>

          {/* Test 3: Remote Jobs */}
          <Card className="glass-card border-glass-border">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {getStatusIcon(results.remoteJobs?.success)}
                    Test 3: Remote Jobs Filter
                  </CardTitle>
                  <CardDescription>Testing jSearchAPI.searchRemoteJobs()</CardDescription>
                </div>
                {results.remoteJobs && (
                  <Badge variant={results.remoteJobs.success ? 'default' : 'destructive'}>
                    {results.remoteJobs.success ? 'PASS' : 'FAIL'}
                  </Badge>
                )}
              </div>
            </CardHeader>
            {results.remoteJobs && (
              <CardContent>
                <p className="text-sm mb-2">
                  <strong>Query:</strong> "python developer" (Remote only)
                </p>
                <p className="text-sm mb-2">
                  <strong>Result:</strong> {results.remoteJobs.message}
                </p>
                {results.remoteJobs.data && (
                  <div className="mt-4 p-4 bg-muted rounded-lg">
                    <p className="text-xs font-mono mb-2">
                      <strong>Remote Jobs Found:</strong>
                    </p>
                    <pre className="text-xs overflow-auto">
                      {JSON.stringify({
                        total: results.remoteJobs.data.data?.length,
                        all_remote: results.remoteJobs.data.data?.every((j: any) => j.job_is_remote)
                      }, null, 2)}
                    </pre>
                  </div>
                )}
              </CardContent>
            )}
          </Card>
        </div>

        {/* Summary */}
        {Object.keys(results).length > 0 && (
          <Card className="glass-card border-glass-border mt-6">
            <CardHeader>
              <CardTitle>Test Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p className="text-sm">
                  <strong>Total Tests:</strong> 3
                </p>
                <p className="text-sm">
                  <strong>Passed:</strong> {Object.values(results).filter(r => r?.success).length}
                </p>
                <p className="text-sm">
                  <strong>Failed:</strong> {Object.values(results).filter(r => r && !r.success).length}
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Next Steps */}
        <Card className="glass-card border-glass-border mt-6">
          <CardHeader>
            <CardTitle>Next Steps</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">If tests are failing:</h3>
              <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                <li>Check that the Edge Function is deployed: <code className="bg-muted px-1 py-0.5 rounded">supabase functions deploy jsearch-jobs</code></li>
                <li>Verify secrets are set: <code className="bg-muted px-1 py-0.5 rounded">supabase secrets list</code></li>
                <li>Check your RapidAPI key is valid and has quota remaining</li>
                <li>Review Supabase Function logs for errors</li>
              </ol>
            </div>
            <div>
              <h3 className="font-semibold mb-2">If tests are passing:</h3>
              <ul className="list-disc list-inside space-y-2 text-sm text-muted-foreground">
                <li>Check the database for cached results</li>
                <li>Monitor API usage in the RapidAPI dashboard</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}













