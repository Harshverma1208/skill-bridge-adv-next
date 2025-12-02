// Example component demonstrating JSearch API integration
// This component provides a job search interface using the RapidAPI JSearch integration

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, MapPin, Briefcase, DollarSign, ExternalLink, Clock, Building2 } from 'lucide-react';
import { jSearchAPI } from '@/lib/jsearch-api';
import type { JobCardData } from '@/lib/jsearch-types';
import { useToast } from '@/hooks/use-toast';

interface JobSearchCardProps {
  defaultQuery?: string;
  defaultLocation?: string;
}

export function JobSearchCard({ defaultQuery = '', defaultLocation = 'us' }: JobSearchCardProps) {
  const [query, setQuery] = useState(defaultQuery);
  const [country, setCountry] = useState(defaultLocation);
  const [datePosted, setDatePosted] = useState<'all' | 'today' | '3days' | 'week' | 'month'>('month');
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [jobs, setJobs] = useState<JobCardData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasSearched, setHasSearched] = useState(false);
  const { toast } = useToast();

  const handleSearch = async (page: number = 1) => {
    if (!query.trim()) {
      toast({
        title: 'Search Query Required',
        description: 'Please enter a job title, skill, or company name',
        variant: 'destructive'
      });
      return;
    }

    setIsLoading(true);
    setHasSearched(true);

    try {
      const response = await jSearchAPI.searchJobs({
        query: query.trim(),
        page,
        num_pages: 1,
        country,
        date_posted: datePosted,
        remote_jobs_only: remoteOnly
      });

      if (response.success && response.data) {
        const formattedJobs = response.data.data.map((job) => ({
          id: job.job_id,
          title: job.job_title,
          company: job.employer_name,
          location: [job.job_city, job.job_state, job.job_country].filter(Boolean).join(', ') || 'Location not specified',
          salary: job.job_min_salary && job.job_max_salary
            ? `${job.job_salary_currency || '$'}${job.job_min_salary.toLocaleString()} - ${job.job_max_salary.toLocaleString()} / ${job.job_salary_period || 'year'}`
            : undefined,
          type: job.job_employment_type,
          isRemote: job.job_is_remote,
          postedDate: new Date(job.job_posted_at_datetime_utc).toLocaleDateString(),
          logo: job.employer_logo,
          description: job.job_description.slice(0, 200) + '...',
          applyLink: job.job_apply_link
        }));

        setJobs(formattedJobs);
        setCurrentPage(page);

        toast({
          title: 'Jobs Found!',
          description: `Found ${formattedJobs.length} job opportunities`
        });
      } else {
        toast({
          title: 'No Results',
          description: response.error || 'No jobs found matching your criteria',
          variant: 'destructive'
        });
        setJobs([]);
      }
    } catch (error: any) {
      console.error('Job search error:', error);
      toast({
        title: 'Search Failed',
        description: error.message || 'An error occurred while searching for jobs',
        variant: 'destructive'
      });
      setJobs([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch(1);
    }
  };

  return (
    <div className="space-y-6">
      {/* Search Filters Card */}
      <Card className="glass-card border-glass-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="w-5 h-5 text-primary" />
            Job Search
          </CardTitle>
          <CardDescription>
            Search for job opportunities using our integrated job search
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search Query */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Job Title, Skills, or Company</label>
            <Input
              placeholder="e.g., Frontend Developer, React, Google"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              className="w-full"
            />
          </div>

          {/* Filters Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Country</label>
              <Select value={country} onValueChange={setCountry}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="us">United States</SelectItem>
                  <SelectItem value="gb">United Kingdom</SelectItem>
                  <SelectItem value="ca">Canada</SelectItem>
                  <SelectItem value="au">Australia</SelectItem>
                  <SelectItem value="de">Germany</SelectItem>
                  <SelectItem value="fr">France</SelectItem>
                  <SelectItem value="in">India</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Posted Date</label>
              <Select value={datePosted} onValueChange={(val) => setDatePosted(val as any)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="3days">Last 3 Days</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Remote Jobs</label>
              <Button
                variant={remoteOnly ? 'default' : 'outline'}
                className="w-full"
                onClick={() => setRemoteOnly(!remoteOnly)}
              >
                {remoteOnly ? 'Remote Only' : 'All Locations'}
              </Button>
            </div>
          </div>

          {/* Search Button */}
          <Button
            onClick={() => handleSearch(1)}
            disabled={isLoading}
            className="w-full"
            size="lg"
          >
            {isLoading ? (
              <>
                <span className="animate-spin mr-2">⏳</span>
                Searching...
              </>
            ) : (
              <>
                <Search className="w-4 h-4 mr-2" />
                Search Jobs
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Results Section */}
      {isLoading && (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="glass-card border-glass-border">
              <CardContent className="p-6">
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2 mb-4" />
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!isLoading && hasSearched && jobs.length === 0 && (
        <Card className="glass-card border-glass-border">
          <CardContent className="p-12 text-center">
            <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Jobs Found</h3>
            <p className="text-muted-foreground">
              Try adjusting your search criteria or filters
            </p>
          </CardContent>
        </Card>
      )}

      {/* Job Results */}
      {!isLoading && jobs.length > 0 && (
        <div className="space-y-4">
          {jobs.map((job) => (
            <Card key={job.id} className="glass-card border-glass-border hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  {/* Company Logo */}
                  {job.logo && (
                    <div className="flex-shrink-0">
                      <img
                        src={job.logo}
                        alt={job.company}
                        className="w-16 h-16 object-contain rounded-lg border border-glass-border"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                  )}

                  {/* Job Details */}
                  <div className="flex-grow space-y-3">
                    {/* Title and Company */}
                    <div>
                      <h3 className="text-xl font-bold text-foreground mb-1">
                        {job.title}
                      </h3>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Building2 className="w-4 h-4" />
                        <span className="font-medium">{job.company}</span>
                      </div>
                    </div>

                    {/* Job Meta Information */}
                    <div className="flex flex-wrap gap-4 text-sm">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <MapPin className="w-4 h-4" />
                        <span>{job.location}</span>
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Briefcase className="w-4 h-4" />
                        <span>{job.type}</span>
                      </div>
                      {job.salary && (
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <DollarSign className="w-4 h-4" />
                          <span>{job.salary}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        <span>{job.postedDate}</span>
                      </div>
                    </div>

                    {/* Badges */}
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary">{job.type}</Badge>
                      {job.isRemote && (
                        <Badge variant="default" className="bg-green-600">
                          Remote
                        </Badge>
                      )}
                    </div>

                    {/* Description Preview */}
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {job.description}
                    </p>

                    {/* Apply Button */}
                    <div className="pt-2">
                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => window.open(job.applyLink, '_blank')}
                        className="gap-2"
                      >
                        Apply Now
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Pagination */}
          <div className="flex justify-center gap-2">
            <Button
              variant="outline"
              onClick={() => handleSearch(currentPage - 1)}
              disabled={currentPage === 1 || isLoading}
            >
              Previous
            </Button>
            <span className="flex items-center px-4 text-sm text-muted-foreground">
              Page {currentPage}
            </span>
            <Button
              variant="outline"
              onClick={() => handleSearch(currentPage + 1)}
              disabled={jobs.length < 10 || isLoading}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default JobSearchCard;


