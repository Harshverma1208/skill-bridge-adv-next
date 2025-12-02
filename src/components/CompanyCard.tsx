import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Building2, MapPin, Users, Heart } from 'lucide-react';

interface CompanyCardProps {
  company: any;
  isSelected: boolean;
  onSelect: () => void;
  onToggleSave: () => void;
}

export const CompanyCard = ({ company, isSelected, onSelect, onToggleSave }: CompanyCardProps) => {
  return (
    <Card 
      className={`glass-card border-glass-border cursor-pointer transition-all hover:glass-card-hover ${
        isSelected ? 'ring-2 ring-primary' : ''
      }`}
      onClick={onSelect}
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
              <Building2 className="w-6 h-6 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">{company.name}</CardTitle>
              <div className="flex items-center text-sm text-muted-foreground">
                <MapPin className="w-3 h-3 mr-1" />
                {company.location}
              </div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave();
            }}
          >
            <Heart className={`w-4 h-4 ${company.saved ? 'fill-red-500 text-red-500' : 'text-muted-foreground'}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-3">{company.description}</p>
        <div className="flex items-center justify-between">
          <div className="flex items-center text-sm text-muted-foreground">
            <Users className="w-3 h-3 mr-1" />
            {company.sizeRange} employees
          </div>
          <Badge variant="outline">{company.openPositions} jobs</Badge>
        </div>
      </CardContent>
    </Card>
  );
};