import { useState, useEffect } from 'react';
import { Navigation } from '@/components/Navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Building2, Search, MapPin, Users, ExternalLink, Heart, Filter } from 'lucide-react';
import { CompanyCard } from '@/components/CompanyCard';
import { CompanyDetails } from '@/components/CompanyDetails';

const Companies = () => {
  const [companies, setCompanies] = useState([]);
  const [filteredCompanies, setFilteredCompanies] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [industryFilter, setIndustryFilter] = useState('all');
  const [sizeFilter, setSizeFilter] = useState('all');

  // Mock data
  const mockCompanies = [
    {
      id: 1,
      name: "TechCorp Inc.",
      industry: "Technology",
      location: "San Francisco, CA",
      sizeRange: "1000-5000",
      logoUrl: "/placeholder.svg",
      websiteUrl: "https://techcorp.com",
      description: "Leading technology company focused on AI and machine learning solutions.",
      techStack: ["React", "Node.js", "Python", "AWS", "Docker", "Kubernetes"],
      benefits: ["Remote Work", "Health Insurance", "Stock Options", "Learning Budget"],
      openPositions: 15,
      saved: false
    },
    {
      id: 2,
      name: "DataFlow Systems",
      industry: "Data & Analytics",
      location: "New York, NY",
      sizeRange: "500-1000",
      logoUrl: "/placeholder.svg",
      websiteUrl: "https://dataflow.com",
      description: "Data analytics platform helping businesses make informed decisions.",
      techStack: ["Python", "PostgreSQL", "Apache Spark", "Tableau", "GCP"],
      benefits: ["Flexible Hours", "Health Insurance", "Retirement Plan", "Conference Budget"],
      openPositions: 8,
      saved: true
    },
    {
      id: 3,
      name: "CloudNative Solutions",
      industry: "Cloud Computing",
      location: "Seattle, WA",
      sizeRange: "100-500",
      logoUrl: "/placeholder.svg",
      websiteUrl: "https://cloudnative.com",
      description: "Cloud infrastructure and DevOps automation solutions.",
      techStack: ["Go", "Kubernetes", "Terraform", "AWS", "Prometheus", "Grafana"],
      benefits: ["Remote Work", "Equity", "Health & Dental", "Professional Development"],
      openPositions: 12,
      saved: false
    },
    {
      id: 4,
      name: "QuantumLeap AI",
      industry: "Artificial Intelligence",
      location: "Austin, TX",
      sizeRange: "200-800",
      logoUrl: "/placeholder.svg",
      websiteUrl: "https://quantumleap.ai",
      description: "Applied AI lab building copilots for finance and supply-chain teams.",
      techStack: ["Python", "PyTorch", "Ray", "Snowflake", "Azure"],
      benefits: ["Hybrid Work", "Wellness Stipend", "Stock Options", "Learning Fridays"],
      openPositions: 9,
      saved: false
    },
    {
      id: 5,
      name: "Nova HealthTech",
      industry: "HealthTech",
      location: "Boston, MA",
      sizeRange: "300-900",
      logoUrl: "/placeholder.svg",
      websiteUrl: "https://novahealth.com",
      description: "Platform modernizing hospital operations with automation and secure analytics.",
      techStack: ["React Native", "GraphQL", "Ruby on Rails", "AWS", "Fargate"],
      benefits: ["Remote First", "Parental Leave", "401k Match", "Volunteer Days"],
      openPositions: 6,
      saved: true
    },
    {
      id: 6,
      name: "Atlas Robotics",
      industry: "Robotics",
      location: "Palo Alto, CA",
      sizeRange: "50-200",
      logoUrl: "/placeholder.svg",
      websiteUrl: "https://atlasrobotics.io",
      description: "Autonomous warehouse robotics startup shipping full-stack automation.",
      techStack: ["C++", "ROS2", "Rust", "Edge AI", "Kubernetes"],
      benefits: ["On-site Lab", "Equity", "Healthcare", "Hardware Budget"],
      openPositions: 14,
      saved: false
    }
  ];

  useEffect(() => {
    setCompanies(mockCompanies);
    setFilteredCompanies(mockCompanies);
  }, []);

  useEffect(() => {
    let filtered = companies;

    if (searchTerm) {
      filtered = filtered.filter(company => 
        company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        company.industry.toLowerCase().includes(searchTerm.toLowerCase()) ||
        company.location.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (industryFilter !== 'all') {
      filtered = filtered.filter(company => company.industry === industryFilter);
    }

    if (sizeFilter !== 'all') {
      filtered = filtered.filter(company => company.sizeRange === sizeFilter);
    }

    setFilteredCompanies(filtered);
  }, [searchTerm, industryFilter, sizeFilter, companies]);

  const toggleSaveCompany = (companyId: number) => {
    setCompanies(companies.map(company => 
      company.id === companyId 
        ? { ...company, saved: !company.saved }
        : company
    ));
  };

  const industries = [...new Set(companies.map(c => c.industry))];
  const sizes = [...new Set(companies.map(c => c.sizeRange))];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center px-4 py-2 rounded-full glass-card border-glass-border text-sm mb-4">
            <Building2 className="w-4 h-4 text-primary mr-2" />
            <span className="text-foreground">Company Discovery</span>
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Explore Companies
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Discover top companies, their tech stacks, and connect with opportunities
          </p>
        </div>

        {/* Search and Filters */}
        <Card className="glass-card border-glass-border mb-8">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search companies, industries, locations..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={industryFilter} onValueChange={setIndustryFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Industries" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Industries</SelectItem>
                  {industries.map(industry => (
                    <SelectItem key={industry} value={industry}>{industry}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={sizeFilter} onValueChange={setSizeFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Sizes" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sizes</SelectItem>
                  {sizes.map(size => (
                    <SelectItem key={size} value={size}>{size} employees</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Company List */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-foreground">
                {filteredCompanies.length} Companies Found
              </h2>
              <Button variant="outline" size="sm">
                <Filter className="w-4 h-4 mr-2" />
                More Filters
              </Button>
            </div>
            
            {filteredCompanies.map((company) => (
              <CompanyCard
                key={company.id}
                company={company}
                isSelected={selectedCompany?.id === company.id}
                onSelect={() => setSelectedCompany(company)}
                onToggleSave={() => toggleSaveCompany(company.id)}
              />
            ))}

            {filteredCompanies.length === 0 && (
              <Card className="glass-card border-glass-border">
                <CardContent className="text-center py-12">
                  <Building2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    No companies found matching your criteria
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Company Details */}
          <div>
            {selectedCompany ? (
              <CompanyDetails company={selectedCompany} />
            ) : (
              <Card className="glass-card border-glass-border">
                <CardContent className="text-center py-12">
                  <Building2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Select a company to view details
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Companies;