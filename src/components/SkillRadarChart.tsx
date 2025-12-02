import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface SkillRadarChartProps {
  data: any;
}

export const SkillRadarChart = ({ data }: SkillRadarChartProps) => {
  return (
    <Card className="glass-card border-glass-border">
      <CardHeader>
        <CardTitle>Market Demand Analysis</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center py-8">
          <p className="text-muted-foreground">Radar chart visualization coming soon</p>
        </div>
      </CardContent>
    </Card>
  );
};