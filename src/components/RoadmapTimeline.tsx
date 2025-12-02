import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface RoadmapTimelineProps {
  steps: any[];
}

export const RoadmapTimeline = ({ steps }: RoadmapTimelineProps) => {
  return (
    <Card className="glass-card border-glass-border">
      <CardHeader>
        <CardTitle>Timeline View</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center py-8">
          <p className="text-muted-foreground">Interactive timeline coming soon</p>
        </div>
      </CardContent>
    </Card>
  );
};