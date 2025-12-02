import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface JobsByLocationChartProps {
  data: Array<{
    location: string;
    jobs: number;
  }>;
}

export const JobsByLocationChart = ({ data }: JobsByLocationChartProps) => {
  if (!data || data.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No location data available</p>
      </div>
    );
  }

  const formatted = [...data]
    .sort((a, b) => b.jobs - a.jobs)
    .slice(0, 6)
    .map(item => ({ ...item, label: item.location }));

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={formatted} layout="vertical" margin={{ top: 10, right: 12, left: 12, bottom: 10 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis type="number" tick={{ fontSize: 12 }} />
          <YAxis dataKey="label" type="category" tick={{ fontSize: 12 }} width={90} />
          <Tooltip formatter={(value: number) => [`${value.toLocaleString()} roles`, 'Openings']} />
          <Bar dataKey="jobs" fill="hsl(var(--primary))" radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};