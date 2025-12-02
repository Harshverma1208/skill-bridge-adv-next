/**
 * Job Trends Page - Real-time data from JSearch API + AI Analysis
 * Complete implementation with all visualizations
 */

import { useMemo, useState } from 'react';
import { Navigation } from '@/components/Navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SkillDemandChart } from '@/components/SkillDemandChart';
import { TrendingUp, Building2, BarChart3, Activity, AlertCircle, RefreshCw, Loader2, Sparkles } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  BarChart,
  Bar
} from 'recharts';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useJobTrends } from '@/hooks/useJobTrends';
import { getTopN } from '@/services/jobTrendsService';

type DemandTrend = 'up' | 'steady' | 'down';

interface CompanyInsight {
  name: string;
  hiringVolume: number;
  focus: string;
  location: string;
  momentum: DemandTrend;
}

interface SkillInsight {
  name: string;
  demand_score: number;
  category: string;
}

interface SalaryPoint {
  month: string;
  median: number;
  percentile90: number;
  percentile10: number;
}

interface CityDemand {
  city: string;
  jobs: number;
  yoy: string;
}

interface JobVolumePoint {
  month: string;
  jobs: number;
}

interface RoleSpotlight {
  title: string;
  company: string;
  city: string;
  demand: DemandTrend;
  salary: string;
  highlights: string[];
  tags: string[];
}

interface SnapshotInsight {
  label: string;
  value: string;
  helper?: string;
  delta?: string;
}

// Default tech queries for India market
const INDIA_TECH_QUERIES = [
  'AI Engineer India',
  'Machine Learning India',
  'Full Stack Developer India',
  'DevOps Engineer India',
  'Data Scientist India',
  'Cloud Engineer India',
];

const SKILL_FILTERS = [
  { label: 'All skills', value: 'all' },
  { label: 'AI/ML', value: 'ai' },
  { label: 'Web Development', value: 'web' },
  { label: 'Cloud/DevOps', value: 'cloud' },
  { label: 'Data Science', value: 'data' },
];

const formatCurrency = (value: number) => `₹${value.toFixed(1)}L`;
const formatJobs = (value: number) => `${value.toLocaleString('en-IN')} roles`;

const JobTrends = () => {
  const [filters, setFilters] = useState({ skill: 'all', company: 'all' });

  // Fetch real-time job trends data
  const { trendsData, aiAnalysis, loading, error, retry } = useJobTrends({
    queries: INDIA_TECH_QUERIES,
    location: 'India',
    autoFetch: true,
  });

  // Transform data for visualizations - ALL data from AI
  const visualizationData = useMemo(() => {
    if (!trendsData || !aiAnalysis) {
      return null;
    }

    // Convert AI analysis to our component format
    const skills: SkillInsight[] = aiAnalysis.topSkills.map((skill) => ({
      name: skill.name,
      demand_score: skill.demand,
      category: skill.name, // Using name as category for now
    }));

    // Companies - directly from AI with all fields
    const companies: CompanyInsight[] = aiAnalysis.topCompanies.map((company) => ({
      name: company.name,
      hiringVolume: company.hiringVolume,
      focus: company.focus,
      location: company.location,
      momentum: company.momentum,
    }));

    // City demand - directly from AI
    const cityDemand: CityDemand[] = aiAnalysis.cityInsights.map((city) => ({
      city: city.city,
      jobs: city.jobs,
      yoy: city.growth,
    }));

    // Salary trends - directly from AI (12 months)
    const salaryTrends: SalaryPoint[] = aiAnalysis.salaryTrends;

    // Job volume trends - directly from AI (12 months)
    const jobVolume: JobVolumePoint[] = aiAnalysis.jobVolumeTrends;

    // Role spotlights - directly from AI
    const roles: RoleSpotlight[] = aiAnalysis.roleSpotlights.map((role) => ({
      title: role.title,
      company: role.company,
      city: role.city,
      demand: role.demand,
      salary: role.salaryRange,
      highlights: role.highlights,
      tags: role.tags,
    }));

    const insights: SnapshotInsight[] = [
      { label: 'Total Jobs Analyzed', value: trendsData.totalJobs.toLocaleString(), delta: 'Live Data' },
      { label: 'Active Companies', value: aiAnalysis.topCompanies.length.toString(), helper: 'Hiring now' },
      { label: 'In-Demand Skills', value: aiAnalysis.topSkills.length.toString(), delta: 'Trending' },
      { label: 'Top Locations', value: aiAnalysis.cityInsights.length.toString(), helper: 'Active cities' },
    ];

    return {
      skills,
      companies,
      salaryTrends,
      cityDemand,
      jobVolume,
      roles,
      insights,
      outlook: aiAnalysis.summary,
      marketDirection: aiAnalysis.marketDirection,
      recommendations: aiAnalysis.aiRecommendations,
    };
  }, [trendsData, aiAnalysis]);

  // Filter data
  const filteredSkills = useMemo(() => {
    if (!visualizationData) return [];
    if (filters.skill === 'all') return visualizationData.skills;
    
    const filterLower = filters.skill.toLowerCase();
    return visualizationData.skills.filter((skill) =>
      skill.name.toLowerCase().includes(filterLower) ||
      skill.category.toLowerCase().includes(filterLower)
    );
  }, [visualizationData, filters.skill]);

  const filteredCompanies = useMemo(() => {
    if (!visualizationData) return [];
    if (filters.company === 'all') return visualizationData.companies;
    
    return visualizationData.companies.filter((company) => company.name === filters.company);
  }, [visualizationData, filters.company]);

  const companyOptions = useMemo(() => {
    if (!visualizationData) return ['all'];
    return ['all', ...visualizationData.companies.map((c) => c.name)];
  }, [visualizationData]);

  const getMomentumBadge = (trend: DemandTrend) => {
    if (trend === 'up') return 'bg-emerald-500/15 text-emerald-500';
    if (trend === 'down') return 'bg-red-500/15 text-red-500';
    return 'bg-yellow-500/15 text-yellow-600';
  };

  // Loading state
  if (loading && !visualizationData) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Card className="glass-card border-glass-border">
            <CardContent className="flex flex-col items-center justify-center py-20">
              <Loader2 className="w-16 h-16 text-primary animate-spin mb-4" />
              <h3 className="text-xl font-semibold mb-2">Fetching Live Job Trends</h3>
              <p className="text-muted-foreground text-center max-w-md">
                Analyzing real-time job data from thousands of postings across India...
              </p>
              <div className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
                <Sparkles className="w-4 h-4 text-primary" />
                <span>AI analysis in progress</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Error state with retry
  if (error && !visualizationData) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Failed to Load Job Trends</AlertTitle>
            <AlertDescription className="mt-2">
              {error}
              <div className="mt-4">
                <Button onClick={retry} variant="outline" size="sm">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Retry
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  if (!visualizationData) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <header className="text-center space-y-4">
          <div className="inline-flex items-center px-4 py-2 rounded-full glass-card border-glass-border text-sm">
            <TrendingUp className="w-4 h-4 text-primary mr-2" />
            Live Job Market Data • India Tech
          </div>
          <h1 className="text-4xl font-bold text-foreground">Real-Time Job Trends Dashboard</h1>
          <p className="text-muted-foreground text-lg max-w-3xl mx-auto">
            Live analysis of {trendsData?.totalJobs.toLocaleString()} job postings across India's tech ecosystem,
            powered by real-time data and AI insights.
          </p>
          {loading && (
            <Badge variant="outline" className="animate-pulse">
              <Loader2 className="w-3 h-3 mr-1 animate-spin" />
              Refreshing...
            </Badge>
          )}
        </header>

        {/* Filters */}
        <Card className="glass-card border-glass-border">
          <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <CardTitle>Filters</CardTitle>
              <CardDescription>Customize your view of the job market data</CardDescription>
            </div>
            <Button onClick={retry} variant="outline" size="sm" disabled={loading}>
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh Data
            </Button>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Skill focus</p>
              <Select value={filters.skill} onValueChange={(value) => setFilters((prev) => ({ ...prev, skill: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select skill" />
                </SelectTrigger>
                <SelectContent>
                  {SKILL_FILTERS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Company</p>
              <Select value={filters.company} onValueChange={(value) => setFilters((prev) => ({ ...prev, company: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select company" />
                </SelectTrigger>
                <SelectContent>
                  {companyOptions.map((company) => (
                    <SelectItem key={company} value={company}>
                      {company === 'all' ? 'All companies' : company}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Error Alert (when refreshing fails) */}
        {error && visualizationData && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Update Failed</AlertTitle>
            <AlertDescription>
              {error} - Showing previous data.
            </AlertDescription>
          </Alert>
        )}

        {/* Key Insights */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {visualizationData.insights.map((insight) => (
            <Card key={insight.label} className="glass-card border-glass-border">
              <CardContent className="p-6">
                <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">{insight.label}</p>
                <p className="text-3xl font-bold text-foreground">{insight.value}</p>
                {insight.delta && <p className="text-xs text-primary mt-1">{insight.delta}</p>}
                {insight.helper && <p className="text-xs text-muted-foreground mt-1">{insight.helper}</p>}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Top Companies */}
        <Card className="glass-card border-glass-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary" />
              Top Hiring Companies
            </CardTitle>
            <CardDescription>Companies with highest hiring volume in the analyzed data</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredCompanies.map((company) => (
              <div key={company.name} className="rounded-2xl border border-glass-border/70 bg-card/60 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-lg">{company.name}</p>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">{company.location}</p>
                  </div>
                  <Badge className={getMomentumBadge(company.momentum)}>
                    {company.momentum === 'up' ? 'Rising' : company.momentum === 'down' ? 'Cooling' : 'Steady'}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{company.focus}</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-primary">{company.hiringVolume.toLocaleString('en-IN')}</span>
                  <span className="text-xs uppercase tracking-wide text-muted-foreground">open roles</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Trending Skills */}
          <Card className="glass-card border-glass-border lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-primary" />
                In-Demand Skills
              </CardTitle>
              <CardDescription>Skills extracted from real job postings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <SkillDemandChart skills={filteredSkills} />
              <div className="flex flex-wrap gap-2">
                {filteredSkills.slice(0, 12).map((skill) => (
                  <Badge key={skill.name} variant="outline" className="text-xs">
                    {skill.name} ({skill.demand_score})
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Salary Trends */}
          <Card className="glass-card border-glass-border lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Salary Trends
              </CardTitle>
              <CardDescription>Monthly salary progression (₹LPA)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="w-full h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={visualizationData.salaryTrends} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="medianArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis tickFormatter={formatCurrency} />
                    <Tooltip formatter={(value: number) => formatCurrency(value)} />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="percentile90"
                      stroke="hsl(var(--secondary))"
                      fill="none"
                      strokeWidth={2}
                      name="90th percentile"
                    />
                    <Area
                      type="monotone"
                      dataKey="median"
                      stroke="hsl(var(--primary))"
                      fill="url(#medianArea)"
                      strokeWidth={3}
                      name="Median"
                    />
                    <Area
                      type="monotone"
                      dataKey="percentile10"
                      stroke="hsl(var(--muted-foreground))"
                      fill="none"
                      strokeWidth={1.5}
                      name="10th percentile"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* City-wise Demand */}
          <Card className="glass-card border-glass-border lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary" />
                City-wise Demand
              </CardTitle>
              <CardDescription>Job distribution across cities</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="w-full h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={visualizationData.cityDemand} layout="vertical" margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" tickFormatter={(value) => `${Math.round(value / 100) / 10}K`} />
                    <YAxis type="category" dataKey="city" width={90} />
                    <Tooltip formatter={(value: number) => formatJobs(value)} />
                    <Bar dataKey="jobs" fill="hsl(var(--primary))" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 space-y-2 text-xs text-muted-foreground">
                {visualizationData.cityDemand.map((city) => (
                  <p key={city.city} className="flex items-center justify-between">
                    <span>{city.city}</span>
                    <span className="text-primary font-medium">{city.yoy}</span>
                  </p>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Job Volume Trend */}
        <Card className="glass-card border-glass-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-primary" />
              Job Volume Trend • Last 12 Months
            </CardTitle>
            <CardDescription>Historical job posting volume</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="w-full h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={visualizationData.jobVolume} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(value) => `${Math.round(value / 100) / 10}K`} />
                  <Tooltip formatter={(value: number) => formatJobs(value)} />
                  <Line type="monotone" dataKey="jobs" stroke="hsl(var(--primary))" strokeWidth={3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Role Spotlight */}
        <Card className="glass-card border-glass-border">
          <CardHeader>
            <CardTitle>Role Spotlight</CardTitle>
            <CardDescription>Featured roles from top companies</CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion type="multiple" className="space-y-3">
              {visualizationData.roles.map((role, index) => (
                <AccordionItem
                  key={`${role.title}-${index}`}
                  value={`${role.title}-${index}`}
                  className="rounded-2xl border px-4"
                >
                  <AccordionTrigger className="flex flex-col items-start gap-1 text-left">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-foreground">{role.title}</span>
                      <Badge className={getMomentumBadge(role.demand)}>
                        {role.demand === 'up' ? 'Demand↑' : role.demand === 'down' ? 'Cooling' : 'Steady'}
                      </Badge>
                    </div>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">
                      {role.company} • {role.city} • {role.salary}
                    </p>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-2 pb-4 text-sm text-muted-foreground">
                    <ul className="space-y-1">
                      {role.highlights.map((point, idx) => (
                        <li key={idx}>• {point}</li>
                      ))}
                    </ul>
                    <div className="flex flex-wrap gap-2">
                      {role.tags.map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default JobTrends;

