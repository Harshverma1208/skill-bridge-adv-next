// Job Search Page - Demonstrates RapidAPI JSearch Integration
import { Navigation } from '@/components/Navigation';
import { JobSearchCard } from '@/components/JobSearchCard';
import { Card, CardContent } from '@/components/ui/card';
import { Search, Zap, Shield, TrendingUp } from 'lucide-react';

export default function JobSearch() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center px-4 py-2 rounded-full glass-card border-glass-border text-sm mb-4">
            <Search className="w-4 h-4 text-primary mr-2" />
            <span className="text-foreground">Real-Time Job Search</span>
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Find Your Dream Job
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Search thousands of job opportunities from top companies worldwide with our integrated job search
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card className="glass-card border-glass-border">
            <CardContent className="p-6 text-center">
              <Zap className="w-10 h-10 text-primary mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Real-Time Results</h3>
              <p className="text-sm text-muted-foreground">
                Access live job postings from thousands of companies worldwide
              </p>
            </CardContent>
          </Card>

          <Card className="glass-card border-glass-border">
            <CardContent className="p-6 text-center">
              <Shield className="w-10 h-10 text-primary mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Verified Listings</h3>
              <p className="text-sm text-muted-foreground">
                All job postings are verified and come from trusted sources
              </p>
            </CardContent>
          </Card>

          <Card className="glass-card border-glass-border">
            <CardContent className="p-6 text-center">
              <TrendingUp className="w-10 h-10 text-primary mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Smart Filters</h3>
              <p className="text-sm text-muted-foreground">
                Filter by location, date, remote work, and more
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Job Search Component */}
        <JobSearchCard />

        {/* Info Section */}
        <Card className="glass-card border-glass-border mt-12">
          <CardContent className="p-8">
            <h2 className="text-2xl font-bold mb-4">About Our Job Search</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                Our job search provides you with access to millions of job postings from around the world. The system is designed with security and performance in mind:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Secure Search:</strong> Your searches are routed through our secure backend, ensuring your data stays private
                </li>
                <li>
                  <strong>Smart Caching:</strong> Frequently searched queries are cached to provide faster results
                </li>
                <li>
                  <strong>Rate Limiting:</strong> Built-in rate limiting ensures reliable and consistent service
                </li>
                <li>
                  <strong>Real-Time Data:</strong> Get access to the latest job postings, updated continuously from thousands of sources
                </li>
              </ul>
              <p className="pt-4">
                <strong>Tips for better results:</strong>
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Be specific with job titles (e.g., "Senior Frontend Developer" vs "Developer")</li>
                <li>Include location for more targeted results (e.g., "React Developer in San Francisco")</li>
                <li>Use the date filter to find the most recent postings</li>
                <li>Enable "Remote Only" to find remote work opportunities</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


