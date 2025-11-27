import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { legacyDataSummary, legacyOfficers, getLegacyTopOrderDetails } from '@/services/legacyDataAdapters';
import { BarChart3, Shirt, Sparkles } from 'lucide-react';

export default function LegacyDataInsights() {
  const { recordCounts, topJepumCodes, topOrderItems } = legacyDataSummary;
  const officerSamples = legacyOfficers.slice(0, 3);
  const topOrderDetails = getLegacyTopOrderDetails(3);

  return (
    <Card className="glass-card p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase text-muted-foreground tracking-wide">Legacy Data Bridge</p>
          <h3 className="text-lg font-semibold text-foreground">기존 시스템 분석 요약</h3>
        </div>
        <Sparkles className="h-5 w-5 text-primary" />
      </div>

      <div className="grid grid-cols-3 gap-3">
        {Object.entries(recordCounts).map(([key, value]) => (
          <div key={key} className="rounded-lg border border-border/30 bg-secondary/30 p-3">
            <p className="text-[10px] text-muted-foreground uppercase">{key}</p>
            <p className="text-xl font-semibold text-foreground">{value}</p>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-primary" />
          <p className="text-sm font-semibold text-foreground">상위 제복 코드</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {topJepumCodes.map(({ code, count }) => (
            <Badge key={code} variant="outline" className="border-primary/40 text-primary">
              {code} · {count}
            </Badge>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Shirt className="h-4 w-4 text-amber-400" />
          <p className="text-sm font-semibold text-foreground">상위 주문 품목</p>
        </div>
        <ul className="space-y-1 text-sm text-muted-foreground">
          {topOrderDetails.map((item) => (
            <li key={`${item.item}-${item.spec}`} className="flex items-center justify-between">
              <span className="truncate">{item.item} ({item.spec})</span>
              <span className="font-mono text-foreground">{item.count}건</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-semibold text-foreground">대표 인원 스냅샷</p>
        <div className="space-y-2">
          {officerSamples.map((officer) => (
            <div key={officer.userId} className="rounded-md border border-border/30 p-3 bg-background/60">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-foreground">{officer.name}</p>
                <Badge variant="secondary" className="text-[10px]">
                  {officer.rank}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                {officer.station} · {officer.base}
              </p>
              {officer.latestMeasurements && officer.latestMeasurements.chest && (
                <p className="text-xs text-foreground/90 mt-1">
                  가슴 {officer.latestMeasurements.chest}cm · 허리 {officer.latestMeasurements.waist ?? '—'}cm · 엉덩이 {officer.latestMeasurements.hip ?? '—'}cm
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

