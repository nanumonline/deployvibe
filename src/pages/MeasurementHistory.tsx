import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Search, TrendingUp, User, Calendar, Ruler } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  getLegacyOfficers,
  getLegacyMeasurementSeries,
  getLegacyOfficerByUserId,
} from '@/services/legacyDataAdapters';
import { inchToCm } from '@/utils/unitConverter';
import type { LegacyPoPolSizeRecord } from '@/types/legacy';

/**
 * 체촌 히스토리 조회 페이지 (시계열 데이터)
 * poPolSize 데이터의 시계열 분석
 */
export default function MeasurementHistory() {
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [selectedOfficer, setSelectedOfficer] = useState<LegacyPoPolSizeRecord | null>(null);
  const [measurementSeries, setMeasurementSeries] = useState<any[]>([]);

  const legacyOfficers = getLegacyOfficers();

  const handleOfficerSelect = (userId: string) => {
    setSelectedUserId(userId);
    const officer = getLegacyOfficerByUserId(userId);
    setSelectedOfficer(officer || null);

    // 시계열 데이터 가져오기
    const series = getLegacyMeasurementSeries(userId);
    const chartData = series.map((point) => ({
      date: point.date,
      가슴둘레: point.chest,
      허리둘레: point.waist,
      엉덩이둘레: point.hip,
      체중추정: point.weight,
    }));
    setMeasurementSeries(chartData);
  };

  // 전체 통계
  const allSeries = Array.from(
    new Map(
      legacyOfficers.map((o) => [o.UserID, getLegacyMeasurementSeries(o.UserID)])
    ).entries()
  );

  const totalMeasurements = legacyOfficers.reduce(
    (sum, o) => sum + getLegacyMeasurementSeries(o.UserID).length,
    0
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/30 bg-card/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="hover:opacity-80 transition-opacity flex items-center gap-3">
              <img src="/logo.svg" alt="로고" className="h-10 w-10" />
              <div>
                <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                  <TrendingUp className="h-6 w-6 text-primary" />
                  체촌 히스토리 조회
                </h1>
                <p className="text-sm text-muted-foreground">체촌 데이터 시계열 분석 (poPolSize 기반)</p>
              </div>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <div className="space-y-6">
          {/* 통계 카드 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="glass-card p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10 border border-primary/30">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">총 인원 수</p>
                  <p className="text-lg font-semibold text-foreground">{legacyOfficers.length}명</p>
                </div>
              </div>
            </Card>
            <Card className="glass-card p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10 border border-primary/30">
                  <Ruler className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">총 체촌 기록</p>
                  <p className="text-lg font-semibold text-foreground">{totalMeasurements}건</p>
                </div>
              </div>
            </Card>
            <Card className="glass-card p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10 border border-primary/30">
                  <Calendar className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">평균 기록 수</p>
                  <p className="text-lg font-semibold text-foreground">
                    {legacyOfficers.length > 0
                      ? Math.round((totalMeasurements / legacyOfficers.length) * 10) / 10
                      : 0}
                    건/인원
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* 인원 선택 */}
          <Card className="glass-card p-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <User className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold text-foreground">인원 선택</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">인원 선택 (UserID)</Label>
                  <Select value={selectedUserId} onValueChange={handleOfficerSelect}>
                    <SelectTrigger className="input-gold-focus">
                      <SelectValue placeholder="인원을 선택하세요" />
                    </SelectTrigger>
                    <SelectContent>
                      {legacyOfficers.map((officer) => {
                        const seriesCount = getLegacyMeasurementSeries(officer.UserID).length;
                        return (
                          <SelectItem key={officer.UserID} value={officer.UserID}>
                            {officer.NAME} ({officer.RANK}) - {officer.KUNG} [{seriesCount}건]
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
                {selectedOfficer && (
                  <div className="p-3 rounded-lg bg-secondary/20 border border-border/30">
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <p className="text-xs text-muted-foreground">이름</p>
                        <p className="font-semibold">{selectedOfficer.NAME}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">계급</p>
                        <p>{selectedOfficer.RANK}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">경찰서</p>
                        <p>{selectedOfficer.KUNG}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">부서</p>
                        <p>{selectedOfficer.BASE}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">성별</p>
                        <p>{selectedOfficer.SEX}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">UserID</p>
                        <p className="font-mono text-xs">{selectedOfficer.UserID}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* 시계열 차트 */}
          {measurementSeries.length > 0 && (
            <Card className="glass-card p-6">
              <div className="flex items-center gap-3 mb-4">
                <TrendingUp className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold text-foreground">체촌 시계열 차트</h3>
              </div>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={measurementSeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis
                      dataKey="date"
                      stroke="hsl(var(--muted-foreground))"
                      style={{ fontSize: '12px' }}
                    />
                    <YAxis stroke="hsl(var(--muted-foreground))" style={{ fontSize: '12px' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="가슴둘레"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="허리둘레"
                      stroke="hsl(var(--destructive))"
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="엉덩이둘레"
                      stroke="hsl(var(--secondary))"
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="체중추정"
                      stroke="hsl(var(--accent))"
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}

          {/* 상세 체촌 데이터 테이블 */}
          {selectedOfficer && measurementSeries.length > 0 && (
            <Card className="glass-card p-6">
              <div className="flex items-center gap-3 mb-4">
                <Ruler className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold text-foreground">체촌 상세 데이터</h3>
              </div>
              <div className="space-y-2">
                {measurementSeries.map((point, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg border border-border/30 bg-secondary/20 grid grid-cols-5 gap-4 text-sm"
                  >
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">일자</p>
                      <p className="font-mono font-semibold">{point.date}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">가슴둘레</p>
                      <p className="font-semibold">
                        {point.가슴둘레 ? `${point.가슴둘레.toFixed(1)} cm` : '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">허리둘레</p>
                      <p className="font-semibold">
                        {point.허리둘레 ? `${point.허리둘레.toFixed(1)} cm` : '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">엉덩이둘레</p>
                      <p className="font-semibold">
                        {point.엉덩이둘레 ? `${point.엉덩이둘레.toFixed(1)} cm` : '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">체중 추정</p>
                      <p className="font-semibold">
                        {point.체중추정 ? `${point.체중추정.toFixed(1)} kg` : '—'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {selectedUserId && measurementSeries.length === 0 && (
            <Card className="glass-card p-6">
              <div className="text-center py-8 text-muted-foreground">
                <p>선택한 인원의 체촌 기록이 없습니다.</p>
              </div>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}

