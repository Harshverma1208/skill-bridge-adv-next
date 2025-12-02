import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ExternalLink, MapPin, Users } from 'lucide-react';

interface CompanyDetailsProps {
  company: any;
}

export const CompanyDetails = ({ company }: CompanyDetailsProps) => {
  return (
    <div className="space-y-6">
      <Card className="glass-card border-glass-border">
        <CardHeader>
          <CardTitle>{company.name}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">{company.description}</p>
          <div className="space-y-2 text-sm">
            <div className="flex items-center">
              <MapPin className="w-4 h-4 mr-2 text-primary" />
              {company.location}
            </div>
            <div className="flex items-center">
              <Users className="w-4 h-4 mr-2 text-primary" />
              {company.sizeRange} employees
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="glass-card border-glass-border">
        <CardHeader>
          <CardTitle>Tech Stack</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {company.techStack.map((tech: string) => (
              <Badge key={tech} variant="outline">{tech}</Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="glass-card border-glass-border">
        <CardHeader>
          <CardTitle>Benefits</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {company.benefits.map((benefit: string) => (
              <Badge key={benefit} variant="secondary">{benefit}</Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      <Button className="w-full" variant="hero">
        <ExternalLink className="w-4 h-4 mr-2" />
        Visit Company Website
      </Button>
    </div>
  );
};