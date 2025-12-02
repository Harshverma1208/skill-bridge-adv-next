import { useEffect, useMemo, useState } from 'react';
import { Navigation } from '@/components/Navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SkillDemandChart } from '@/components/SkillDemandChart';
import { supabase } from '@/integrations/supabase/client';
import { TrendingUp, Building2, BarChart3, Activity, AlertCircle } from 'lucide-react';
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

interface IndiaTechDataset {
  topCompanies: CompanyInsight[];
  skills: SkillInsight[];
  salary: SalaryPoint[];
  cityDemand: CityDemand[];
  jobVolume: JobVolumePoint[];
  roles: RoleSpotlight[];
  outlook: string;
  insights: SnapshotInsight[];
}

const INDIA_TECH_DEFAULTS: IndiaTechDataset = {
  topCompanies: [
    { name: 'TCS', hiringVolume: 5200, focus: 'Cloud & AI modernization', location: 'Mumbai + Bengaluru', momentum: 'up' },
    { name: 'Infosys', hiringVolume: 4800, focus: 'Digital engineering & platforms', location: 'Bengaluru', momentum: 'steady' },
    { name: 'Accenture India', hiringVolume: 4300, focus: 'GenAI delivery pods', location: 'Bengaluru + Gurugram', momentum: 'up' },
    { name: 'Amazon India', hiringVolume: 2200, focus: 'Retail tech & devices', location: 'Hyderabad', momentum: 'steady' },
    { name: 'Google India', hiringVolume: 1600, focus: 'Cloud & research', location: 'Bengaluru', momentum: 'up' },
    { name: 'Microsoft India', hiringVolume: 1400, focus: 'Security & platform', location: 'Hyderabad', momentum: 'steady' }
  ],
  skills: [
    { name: 'AI Engineering', demand_score: 95, category: 'AI' },
    { name: 'Machine Learning Ops', demand_score: 91, category: 'ML' },
    { name: 'Data Science & Analytics', demand_score: 88, category: 'Data Science' },
    { name: 'AWS & Cloud-Native', demand_score: 85, category: 'AWS' },
    { name: 'Web Development (React + Next)', demand_score: 82, category: 'Web' },
    { name: 'DevOps & Platform Engineering', demand_score: 84, category: 'DevOps' },
    { name: 'Blockchain Engineering', demand_score: 77, category: 'Blockchain' }
  ],
  salary: [
    { month: 'Jan', median: 24, percentile90: 34, percentile10: 16 },
    { month: 'Feb', median: 24.5, percentile90: 34.5, percentile10: 16.2 },
    { month: 'Mar', median: 25, percentile90: 35, percentile10: 16.5 },
    { month: 'Apr', median: 25.8, percentile90: 36, percentile10: 17 },
    { month: 'May', median: 26.5, percentile90: 36.8, percentile10: 17.4 },
    { month: 'Jun', median: 27, percentile90: 37.5, percentile10: 17.8 },
    { month: 'Jul', median: 27.6, percentile90: 38.2, percentile10: 18.1 },
    { month: 'Aug', median: 28, percentile90: 38.9, percentile10: 18.4 },
    { month: 'Sep', median: 28.4, percentile90: 39.3, percentile10: 18.7 },
    { month: 'Oct', median: 28.8, percentile90: 39.7, percentile10: 19 },
    { month: 'Nov', median: 29.2, percentile90: 40.1, percentile10: 19.2 },
    { month: 'Dec', median: 29.6, percentile90: 40.5, percentile10: 19.4 }
  ],
  cityDemand: [
    { city: 'Bengaluru', jobs: 5200, yoy: '+14% YoY' },
    { city: 'Hyderabad', jobs: 3400, yoy: '+11% YoY' },
    { city: 'Pune', jobs: 2700, yoy: '+8% YoY' },
    { city: 'Gurugram', jobs: 2300, yoy: '+6% YoY' },
    { city: 'Chennai', jobs: 2100, yoy: '+7% YoY' }
  ],
  jobVolume: [
    { month: 'Jan', jobs: 4100 },
    { month: 'Feb', jobs: 4200 },
    { month: 'Mar', jobs: 4300 },
    { month: 'Apr', jobs: 4380 },
    { month: 'May', jobs: 4520 },
    { month: 'Jun', jobs: 4610 },
    { month: 'Jul', jobs: 4700 },
    { month: 'Aug', jobs: 4780 },
    { month: 'Sep', jobs: 4860 },
    { month: 'Oct', jobs: 4950 },
    { month: 'Nov', jobs: 5075 },
    { month: 'Dec', jobs: 5150 }
  ],
  roles: [
    {
      title: 'AI Engineer',
      company: 'TCS',
      city: 'Bengaluru',
      demand: 'up',
      salary: '₹32L median',
      tags: ['AI', 'GenAI', 'Product'],
      highlights: [
        'Shipping internal copilots for BFSI clients with 4-week sprint cadences.',
        'Expect MLOps depth (Vertex AI, Bedrock) and applied research demos.'
      ]
    },
    {
      title: 'ML Ops Lead',
      company: 'Infosys',
      city: 'Hyderabad',
      demand: 'steady',
      salary: '₹35L median',
      tags: ['ML', 'DevOps'],
      highlights: [
        'Focus on feature stores, data contracts, and evaluation guardrails.',
        'Strong demand for infra + product storytelling.'
      ]
    },
    {
      title: 'Data Platform Architect',
      company: 'Accenture India',
      city: 'Gurugram',
      demand: 'up',
      salary: '₹38L median',
      tags: ['Data', 'Platform'],
      highlights: [
        'Leading multi-cloud migrations with Delta Live Tables & Superset.',
        'Hands-on with governance + FinOps narratives.'
      ]
    },
    {
      title: 'DevOps Platform Engineer',
      company: 'Amazon India',
      city: 'Pune',
      demand: 'steady',
      salary: '₹30L median',
      tags: ['DevOps', 'Platform'],
      highlights: [
        'Own golden paths across micro-frontends and device teams.',
        'Kubernetes hardening + multi-region rollout experience expected.'
      ]
    }
  ],
  outlook:
    'India’s tech hiring pulse is stabilizing with AI-heavy charters anchoring headcount plans. Bengaluru and Hyderabad continue to absorb the bulk of high-skill roles while Pune and Gurugram scale platform teams for SaaS and fintech exporters.',
  insights: [
    { label: 'Open tech requisitions', value: '24.6K', delta: '+9% QoQ', helper: 'Mid & senior ICs dominate' },
    { label: 'Avg. notice-to-offer', value: '28 days', helper: 'Faster than global average' },
    { label: 'Remote + hybrid share', value: '46%', delta: '↑ in Tier-1 hubs' },
    { label: 'Upskilling budgets', value: '₹1.4L / engineer', helper: 'AI + platform tooling' }
  ]
};

const SKILL_FILTERS = [
  { label: 'All skills', value: 'all', matchers: [] },
  { label: 'AI', value: 'ai', matchers: ['ai'] },
  { label: 'Machine Learning', value: 'ml', matchers: ['machine learning', 'ml'] },
  { label: 'Data Science', value: 'data', matchers: ['data'] },
  { label: 'AWS / Cloud', value: 'aws', matchers: ['aws', 'cloud'] },
  { label: 'Web Development', value: 'web', matchers: ['web'] },
  { label: 'Blockchain', value: 'blockchain', matchers: ['blockchain'] },
  { label: 'DevOps', value: 'devops', matchers: ['devops'] }
];

const formatCurrency = (value: number) => `₹${value.toFixed(1)}L`;
const formatJobs = (value: number) => `${value.toLocaleString('en-IN')} roles`;

const JobTrends = () => {
  const [skills, setSkills] = useState<SkillInsight[]>(INDIA_TECH_DEFAULTS.skills);
  const [topCompanies, setTopCompanies] = useState<CompanyInsight[]>(INDIA_TECH_DEFAULTS.topCompanies);
  const [salaryTrends, setSalaryTrends] = useState<SalaryPoint[]>(INDIA_TECH_DEFAULTS.salary);
  const [cityDemand, setCityDemand] = useState<CityDemand[]>(INDIA_TECH_DEFAULTS.cityDemand);
  const [jobVolume, setJobVolume] = useState<JobVolumePoint[]>(INDIA_TECH_DEFAULTS.jobVolume);
  const [roles, setRoles] = useState<RoleSpotlight[]>(INDIA_TECH_DEFAULTS.roles);
  const [insights, setInsights] = useState<SnapshotInsight[]>(INDIA_TECH_DEFAULTS.insights);
  const [outlook, setOutlook] = useState<string>(INDIA_TECH_DEFAULTS.outlook);
  const [filters, setFilters] = useState({ skill: 'all', role: 'all', company: 'all' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const roleOptions = useMemo(() => ['all', ...INDIA_TECH_DEFAULTS.roles.map((role) => role.title)], []);
  const companyOptions = useMemo(() => ['all', ...INDIA_TECH_DEFAULTS.topCompanies.map((company) => company.name)], []);

  const applyDataset = (payload?: Partial<IndiaTechDataset>) => {
    setSkills(payload?.skills && payload.skills.length ? payload.skills : INDIA_TECH_DEFAULTS.skills);
    setTopCompanies(payload?.topCompanies && payload.topCompanies.length ? payload.topCompanies : INDIA_TECH_DEFAULTS.topCompanies);
    setSalaryTrends(payload?.salary && payload.salary.length ? payload.salary : INDIA_TECH_DEFAULTS.salary);
    setCityDemand(payload?.cityDemand && payload.cityDemand.length ? payload.cityDemand : INDIA_TECH_DEFAULTS.cityDemand);
    setJobVolume(payload?.jobVolume && payload.jobVolume.length ? payload.jobVolume : INDIA_TECH_DEFAULTS.jobVolume);
    setRoles(payload?.roles && payload.roles.length ? payload.roles : INDIA_TECH_DEFAULTS.roles);
    setInsights(payload?.insights && payload.insights.length ? payload.insights : INDIA_TECH_DEFAULTS.insights);
    setOutlook(payload?.outlook || INDIA_TECH_DEFAULTS.outlook);
  };

  useEffect(() => {
    const fetchIndiaTrends = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data, error } = await supabase.functions.invoke('job-trends', {
          body: {
            region: 'india',
            sector: 'technology',
            filters
          }
        });
        if (error) throw error;
        applyDataset(data as Partial<IndiaTechDataset>);
      } catch (err: any) {
        setError(err.message || 'Unable to refresh data. Showing cached defaults.');
        applyDataset();
      } finally {
        setLoading(false);
      }
    };

    fetchIndiaTrends();
  }, [filters]);

  const selectedSkillFilter = SKILL_FILTERS.find((option) => option.value === filters.skill) ?? SKILL_FILTERS[0];
  const filteredSkills =
    selectedSkillFilter.matchers.length === 0
      ? skills
      : skills.filter((skill) =>
          selectedSkillFilter.matchers.some((matcher) =>
            [skill.name, skill.category].some((field) => field.toLowerCase().includes(matcher))
          )
        );

  const filteredCompanies =
    filters.company === 'all' ? topCompanies : topCompanies.filter((company) => company.name === filters.company);

  const filteredRoles =
    filters.role === 'all' ? roles : roles.filter((role) => role.title === filters.role || role.tags.includes(filters.role));

  const getMomentumBadge = (trend: DemandTrend) => {
    if (trend === 'up') return 'bg-emerald-500/15 text-emerald-500';
    if (trend === 'down') return 'bg-red-500/15 text-red-500';
    return 'bg-yellow-500/15 text-yellow-600';
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <header className="text-center space-y-4">
          <div className="inline-flex items-center px-4 py-2 rounded-full glass-card border-glass-border text-sm">
            <TrendingUp className="w-4 h-4 text-primary mr-2" />
            India Tech Talent Pulse
          </div>
          <h1 className="text-4xl font-bold text-foreground">Job Trends • India Tech Ecosystem</h1>
          <p className="text-muted-foreground text-lg max-w-3xl mx-auto">
            Track hiring intent, salary momentum, and city-wise demand for high-skill tech roles across Bengaluru, Hyderabad,
            Pune, Gurugram, and Chennai.
          </p>
        </header>

        <Card className="glass-card border-glass-border">
          <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <CardTitle>Filters</CardTitle>
              <CardDescription>Select a focus skill, company, or role to personalize the snapshot.</CardDescription>
            </div>
            {loading && <Badge variant="outline">Refreshing data…</Badge>}
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Role</p>
              <Select value={filters.role} onValueChange={(value) => setFilters((prev) => ({ ...prev, role: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  {roleOptions.map((role) => (
                    <SelectItem key={role} value={role}>
                      {role === 'all' ? 'All roles' : role}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {error && (
          <Alert variant="destructive">
            <AlertTitle>Live data unavailable</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Card className="glass-card border-glass-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary" />
              Top Hiring Tech Companies in India
            </CardTitle>
            <CardDescription>Volume reflects active requisitions aggregated across public job boards.</CardDescription>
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
                  <span className="text-xs uppercase tracking-wide text-muted-foreground">roles / quarter</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="grid gap-8 lg:grid-cols-3">
          <Card className="glass-card border-glass-border lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-primary" />
                Trending Skills
              </CardTitle>
              <CardDescription>AI, ML, Data, AWS, Web, Blockchain, DevOps</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <SkillDemandChart skills={filteredSkills} />
              <div className="flex flex-wrap gap-2">
                {filteredSkills.map((skill) => (
                  <Badge key={skill.name} variant="outline" className="text-xs">
                    {skill.name}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-glass-border lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Salary Trends (Tech ICs)
              </CardTitle>
              <CardDescription>Medians + percentiles in ₹LPA across senior IC tracks.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="w-full h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={salaryTrends} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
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

          <Card className="glass-card border-glass-border lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary" />
                City-wise Demand
              </CardTitle>
              <CardDescription>Bengaluru, Hyderabad, Pune, Gurugram, Chennai</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="w-full h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={cityDemand} layout="vertical" margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" tickFormatter={(value) => `${Math.round(value / 100) / 10}K`} />
                    <YAxis type="category" dataKey="city" width={90} />
                    <Tooltip formatter={(value: number) => formatJobs(value)} />
                    <Bar dataKey="jobs" fill="hsl(var(--primary))" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 space-y-2 text-xs text-muted-foreground">
                {cityDemand.map((city) => (
                  <p key={city.city} className="flex items-center justify-between">
                    <span>{city.city}</span>
                    <span className="text-primary font-medium">{city.yoy}</span>
                  </p>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="glass-card border-glass-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-primary" />
              Job Volume Trend • Last 12 Months
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="w-full h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={jobVolume} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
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

        <div className="grid gap-8 lg:grid-cols-2">
          <Card className="glass-card border-glass-border">
            <CardHeader>
              <CardTitle>Role Spotlight</CardTitle>
              <CardDescription>India tech roles filtering to {filters.role === 'all' ? 'all tracks' : filters.role}.</CardDescription>
            </CardHeader>
            <CardContent>
              {filteredRoles.length === 0 ? (
                <p className="text-sm text-muted-foreground">No roles match the selected filters.</p>
              ) : (
                <Accordion type="multiple" className="space-y-3">
                  {filteredRoles.map((role, index) => (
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
              )}
            </CardContent>
          </Card>

          <Card className="glass-card border-glass-border">
            <CardHeader>
              <CardTitle>Market Outlook</CardTitle>
              <CardDescription>Signals to calibrate your job search or workforce planning.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground leading-relaxed">{outlook}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {insights.map((insight) => (
                  <div key={insight.label} className="rounded-2xl border border-muted/60 bg-muted/30 p-4 space-y-1">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">{insight.label}</p>
                    <p className="text-2xl font-semibold text-foreground">{insight.value}</p>
                    {insight.delta && <p className="text-xs text-primary">{insight.delta}</p>}
                    {insight.helper && <p className="text-xs text-muted-foreground">{insight.helper}</p>}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default JobTrends;
