import { Card } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface MeasurementDataPoint {
  date: string;
  height?: number;
  weight?: number;
  chest?: number;
  waist?: number;
  hip?: number;
}

interface MeasurementHistoryProps {
  data: MeasurementDataPoint[];
  officerName: string;
}

export default function MeasurementHistory({ data, officerName }: MeasurementHistoryProps) {
  if (!data || data.length === 0) {
    return (
      <Card className="glass-card p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">측정 히스토리</h3>
        <p className="text-sm text-muted-foreground text-center py-8">
          측정 기록이 없습니다
        </p>
      </Card>
    );
  }

  // Calculate trends (comparing latest to previous)
  const calculateTrend = (key: keyof MeasurementDataPoint) => {
    if (data.length < 2) return { value: 0, type: 'stable' as const };
    
    const latest = data[data.length - 1][key];
    const previous = data[data.length - 2][key];
    
    if (latest === undefined || previous === undefined) return { value: 0, type: 'stable' as const };
    
    const diff = Number(latest) - Number(previous);
    if (Math.abs(diff) < 0.5) return { value: diff, type: 'stable' as const };
    return { value: diff, type: diff > 0 ? 'up' as const : 'down' as const };
  };

  const trends = {
    weight: calculateTrend('weight'),
    chest: calculateTrend('chest'),
    waist: calculateTrend('waist'),
    hip: calculateTrend('hip'),
  };

  const TrendIcon = ({ type }: { type: 'up' | 'down' | 'stable' }) => {
    if (type === 'up') return <TrendingUp className="h-4 w-4 text-amber-400" />;
    if (type === 'down') return <TrendingDown className="h-4 w-4 text-blue-400" />;
    return <Minus className="h-4 w-4 text-muted-foreground" />;
  };

  return (
    <Card className="glass-card p-6">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-1">측정 히스토리</h3>
          <p className="text-sm text-muted-foreground">{officerName}님의 체형 변화 추이</p>
        </div>

        {/* Trend Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(trends).map(([key, trend]) => (
            <div key={key} className="bg-secondary/30 rounded-lg p-3 border border-border/30">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-muted-foreground uppercase">
                  {key === 'weight' && '몸무게'}
                  {key === 'chest' && '가슴둘레'}
                  {key === 'waist' && '허리둘레'}
                  {key === 'hip' && '엉덩이둘레'}
                </span>
                <TrendIcon type={trend.type} />
              </div>
              <p className="text-sm font-mono font-semibold text-foreground">
                {trend.value > 0 ? '+' : ''}{trend.value.toFixed(1)}
                {key === 'weight' ? 'kg' : 'cm'}
              </p>
            </div>
          ))}
        </div>

        {/* Line Chart */}
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
              <XAxis 
                dataKey="date" 
                stroke="hsl(var(--muted-foreground))"
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                style={{ fontSize: '12px' }}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
                labelStyle={{ color: 'hsl(var(--foreground))' }}
              />
              <Legend 
                wrapperStyle={{ fontSize: '12px' }}
                iconType="line"
              />
              <Line 
                type="monotone" 
                dataKey="weight" 
                stroke="#fbbf24" 
                strokeWidth={2}
                name="몸무게 (kg)"
                dot={{ fill: '#fbbf24', r: 4 }}
                activeDot={{ r: 6 }}
              />
              <Line 
                type="monotone" 
                dataKey="chest" 
                stroke="#60a5fa" 
                strokeWidth={2}
                name="가슴둘레 (cm)"
                dot={{ fill: '#60a5fa', r: 4 }}
                activeDot={{ r: 6 }}
              />
              <Line 
                type="monotone" 
                dataKey="waist" 
                stroke="#34d399" 
                strokeWidth={2}
                name="허리둘레 (cm)"
                dot={{ fill: '#34d399', r: 4 }}
                activeDot={{ r: 6 }}
              />
              <Line 
                type="monotone" 
                dataKey="hip" 
                stroke="#f472b6" 
                strokeWidth={2}
                name="엉덩이둘레 (cm)"
                dot={{ fill: '#f472b6', r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="text-xs text-muted-foreground text-center pt-2 border-t border-border/30">
          최근 {data.length}회 측정 데이터 표시 중
        </div>
      </div>
    </Card>
  );
}
