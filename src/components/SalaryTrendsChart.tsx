import {
  AreaChart,
  Area,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend
} from 'recharts';

interface SalaryTrendsChartProps {
  data: Array<{
    month: string;
    median: number;
    percentile90: number;
    percentile10: number;
  }>;
}

const currencyFormatter = (value: number) => `$${value}k`;

export const SalaryTrendsChart = ({ data }: SalaryTrendsChartProps) => {
  if (!data || data.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No salary data available</p>
      </div>
    );
  }

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="medianGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
              <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="percentile90Gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(var(--secondary))" stopOpacity={0.2} />
              <stop offset="95%" stopColor="hsl(var(--secondary))" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="percentile10Gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(var(--muted-foreground))" stopOpacity={0.25} />
              <stop offset="95%" stopColor="hsl(var(--muted-foreground))" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" tick={{ fontSize: 12 }} />
          <YAxis tickFormatter={currencyFormatter} tick={{ fontSize: 12 }} />
          <Tooltip formatter={(value: number) => currencyFormatter(value)} />
          <Legend verticalAlign="top" height={24} />
          <Area
            type="monotone"
            dataKey="percentile90"
            stroke="hsl(var(--secondary))"
            fillOpacity={1}
            fill="url(#percentile90Gradient)"
            strokeWidth={2}
            name="90th percentile"
          />
          <Area
            type="monotone"
            dataKey="median"
            stroke="hsl(var(--primary))"
            fillOpacity={1}
            fill="url(#medianGradient)"
            strokeWidth={3}
            name="Median"
          />
          <Area
            type="monotone"
            dataKey="percentile10"
            stroke="hsl(var(--muted-foreground))"
            fillOpacity={1}
            fill="url(#percentile10Gradient)"
            strokeWidth={1.5}
            name="10th percentile"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};