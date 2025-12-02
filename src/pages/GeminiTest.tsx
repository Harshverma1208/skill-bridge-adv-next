import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sparkles, CheckCircle, XCircle } from 'lucide-react';
import { geminiAPI } from '@/lib/gemini-api';

const GeminiTest: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [testResults, setTestResults] = useState<any>({});
  const [testInput, setTestInput] = useState('');
  const { toast } = useToast();

  const runTest = async (testType: string) => {
    setLoading(true);
    try {
      let response;
      
      switch (testType) {
        case 'skills':
          response = await geminiAPI.analyzeSkills({
            targetRole: 'Frontend Developer',
            experienceLevel: 'intermediate',
            currentSkills: ['JavaScript', 'React', 'HTML', 'CSS']
          });
          break;
          
        case 'resume':
          response = await geminiAPI.analyzeResume({
            resumeText: 'Experienced JavaScript developer with 3 years of React experience. Built responsive web applications and worked with REST APIs.',
            targetRole: 'Frontend Developer'
          });
          break;
          
        case 'roadmap':
          response = await geminiAPI.generateRoadmap({
            title: 'Frontend Developer Path',
            targetRole: 'Senior Frontend Developer',
            userGoal: 'Become a senior frontend developer with expertise in modern frameworks',
            experienceLevel: 'intermediate',
            timeframe: '12',
            currentSkills: ['JavaScript', 'React', 'HTML', 'CSS']
          });
          break;
          
        case 'trends':
          response = await geminiAPI.getJobTrends({
            domain: 'Frontend Development',
            location: 'San Francisco',
            includeSalary: true
          });
          break;
          
        case 'company':
          response = await geminiAPI.analyzeCompany('Google', 'Technology');
          break;
          
        case 'interview':
          response = await geminiAPI.generateInterviewPrep('Frontend Developer', 'Google');
          break;
          
        default:
          throw new Error('Unknown test type');
      }

      setTestResults(prev => ({
        ...prev,
        [testType]: {
          success: response.success,
          data: response.data,
          error: response.error
        }
      }));

      if (response.success) {
        toast({
          title: `${testType} Test Passed`,
          description: `Successfully tested ${testType} functionality`,
        });
      } else {
        throw new Error(response.error);
      }
    } catch (error) {
      console.error(`${testType} test error:`, error);
      setTestResults(prev => ({
        ...prev,
        [testType]: {
          success: false,
          error: error.message
        }
      }));
      toast({
        title: `${testType} Test Failed`,
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const runAllTests = async () => {
    const tests = ['skills', 'resume', 'roadmap', 'trends', 'company', 'interview'];
    for (const test of tests) {
      await runTest(test);
      // Small delay between tests
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  };

  const getTestStatus = (testType: string) => {
    const result = testResults[testType];
    if (!result) return 'pending';
    return result.success ? 'passed' : 'failed';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'passed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <div className="w-4 h-4 bg-gray-300 rounded-full" />;
    }
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Gemini API Integration Test</h1>
          <p className="text-xl text-muted-foreground">
            Test all Gemini API functionalities in the Skill Bridge application
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              API Test Suite
            </CardTitle>
            <CardDescription>
              Run individual tests or test all functionalities at once
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {['skills', 'resume', 'roadmap', 'trends', 'company', 'interview'].map((testType) => (
                <div key={testType} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(getTestStatus(testType))}
                    <span className="font-medium capitalize">{testType}</span>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => runTest(testType)}
                    disabled={loading}
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Test'}
                  </Button>
                </div>
              ))}
            </div>

            <div className="flex justify-center">
              <Button
                onClick={runAllTests}
                disabled={loading}
                size="lg"
                className="px-8"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Running Tests...
                  </>
                ) : (
                  'Run All Tests'
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Test Results */}
        {Object.keys(testResults).length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Test Results</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(testResults).map(([testType, result]: [string, any]) => (
                <div key={testType} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold capitalize">{testType}</h3>
                    <Badge variant={result.success ? "default" : "destructive"}>
                      {result.success ? "PASSED" : "FAILED"}
                    </Badge>
                  </div>
                  
                  {result.error && (
                    <div className="text-red-600 text-sm mb-2">
                      Error: {result.error}
                    </div>
                  )}
                  
                  {result.data && (
                    <details className="text-sm">
                      <summary className="cursor-pointer text-muted-foreground">
                        View Response Data
                      </summary>
                      <pre className="mt-2 p-2 bg-muted rounded text-xs overflow-auto">
                        {JSON.stringify(result.data, null, 2)}
                      </pre>
                    </details>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Custom Test Input */}
        <Card>
          <CardHeader>
            <CardTitle>Custom Test</CardTitle>
            <CardDescription>
              Test the Gemini API with custom input
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Test Input</label>
              <Textarea
                placeholder="Enter custom test input..."
                value={testInput}
                onChange={(e) => setTestInput(e.target.value)}
                rows={4}
              />
            </div>
            <Button
              onClick={() => {
                // You can add custom test logic here
                toast({
                  title: "Custom Test",
                  description: "Custom test functionality can be implemented here",
                });
              }}
              disabled={!testInput.trim()}
            >
              Run Custom Test
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default GeminiTest;
