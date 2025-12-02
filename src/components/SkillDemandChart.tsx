import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

interface SkillDemandChartProps {
  skills: Array<{ name: string; demand_score: number }>;
}

export const SkillDemandChart = ({ skills }: SkillDemandChartProps) => {
  const topFive = [...skills]
    .sort((a, b) => (b.demand_score || 0) - (a.demand_score || 0))
    .slice(0, 5)
    .map(s => ({ name: s.name, demand: s.demand_score }));

  if (topFive.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No skill data available</p>
      </div>
    );
  }

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={topFive} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
          <Tooltip formatter={(value) => [`${value}%`, 'Demand']} />
          <Bar dataKey="demand" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};