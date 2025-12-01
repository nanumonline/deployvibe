// @ts-nocheck
import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Sparkles, TrendingUp, AlertTriangle, CheckCircle2, Lightbulb } from 'lucide-react';
import { getLegacyMeasurementSeries, getLegacyOfficerByUserId } from '@/services/legacyDataAdapters';
import { inchToCm } from '@/utils/unitConverter';
import type { LegacyPoPolSizeRecord } from '@/types/legacy';

interface MeasurementAnalysisProps {
  officer: LegacyPoPolSizeRecord | null;
}

interface AnalysisResult {
  recommendations: string[];
  warnings: string[];
  trends: {
    label: string;
    value: number;
    change: number;
    status: 'increase' | 'decrease' | 'stable';
  }[];
  sizeSuggestions: {
    item: string;
    currentSize?: string;
    suggestedSize: string;
    reason: string;
  }[];
}

/**
 * AI 체촌 분석 및 제안 컴포넌트
 */
export default function MeasurementAnalysis({ officer }: MeasurementAnalysisProps) {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (officer) {
      analyzeMeasurements();
    } else {
      setAnalysis(null);
    }
  }, [officer]);

  const analyzeMeasurements = async () => {
    if (!officer) return;

    setLoading(true);
    // AI 분석 시뮬레이션 (실제로는 API 호출)
    await new Promise((resolve) => setTimeout(resolve, 800));

    const series = getLegacyMeasurementSeries(officer.UserID);
    const latest = series[series.length - 1];
    const previous = series.length > 1 ? series[series.length - 2] : null;

    const recommendations: string[] = [];
    const warnings: string[] = [];
    const trends: AnalysisResult['trends'] = [];
    const sizeSuggestions: AnalysisResult['sizeSuggestions'] = [];

    // 가슴둘레 분석
    if (officer.GaSeum) {
      const chestCm = inchToCm(officer.GaSeum) || 0;
      const chestChange = previous ? (latest.chest || 0) - (previous.chest || 0) : 0;
      
      trends.push({
        label: '가슴둘레',
        value: chestCm,
        change: chestChange,
        status: chestChange > 0 ? 'increase' : chestChange < 0 ? 'decrease' : 'stable',
      });

      if (chestCm > 110) {
        warnings.push('가슴둘레가 기준보다 큽니다. 상의 사이즈를 한 단계 크게 고려하세요.');
      }

      // 사이즈 제안
      if (chestCm >= 95 && chestCm < 100) {
        sizeSuggestions.push({
          item: '상의',
          currentSize: '100',
          suggestedSize: '105',
          reason: '가슴둘레 증가 추세로 인한 사이즈 업 권장',
        });
      }
    }

    // 허리둘레 분석
    if (officer.HeoRi) {
      const waistCm = inchToCm(officer.HeoRi) || 0;
      const waistChange = previous ? (latest.waist || 0) - (previous.waist || 0) : 0;
      
      trends.push({
        label: '허리둘레',
        value: waistCm,
        change: waistChange,
        status: waistChange > 0 ? 'increase' : waistChange < 0 ? 'decrease' : 'stable',
      });

      if (waistCm > 90) {
        warnings.push('허리둘레가 기준보다 큽니다. 하의 사이즈 조정이 필요할 수 있습니다.');
      }
    }

    // 엉덩이둘레 분석
    if (officer.HIP) {
      const hipCm = inchToCm(officer.HIP) || 0;
      const hipChange = previous ? (latest.hip || 0) - (previous.hip || 0) : 0;
      
      trends.push({
        label: '엉덩이둘레',
        value: hipCm,
        change: hipChange,
        status: hipChange > 0 ? 'increase' : hipChange < 0 ? 'decrease' : 'stable',
      });
    }

    // AI 제안
    if (series.length > 1) {
      recommendations.push('체촌 히스토리가 있어 변화 추이를 확인할 수 있습니다.');
    }

    if (officer.SideCar === 'Y' || officer.SideCar === '1') {
      recommendations.push('사이드카 운전 특성상 활동성이 높은 의류가 적합합니다.');
    }

    if (trends.some((t) => t.change > 2)) {
      recommendations.push('최근 체형 변화가 있습니다. 정기적인 체촌을 권장합니다.');
    }

    setAnalysis({
      recommendations,
      warnings,
      trends,
      sizeSuggestions,
    });
    setLoading(false);
  };

  if (!officer) {
    return (
      <Card className="glass-card p-4 border-2 border-border/50">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">AI 분석</h3>
        </div>
        <p className="text-xs text-muted-foreground text-center py-4">
          인원을 선택하면 AI 분석 결과를 확인할 수 있습니다
        </p>
      </Card>
    );
  }

  if (loading) {
    return (
      <Card className="glass-card p-4 border-2 border-border/50">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="h-4 w-4 text-primary animate-pulse" />
          <h3 className="text-sm font-semibold text-foreground">AI 분석 중...</h3>
        </div>
        <Progress value={66} className="h-2" />
      </Card>
    );
  }

  if (!analysis) {
    return null;
  }

  return (
    <Card className="glass-card p-4 border-2 border-border/50">
      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-border/30">
        <Sparkles className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground">AI 분석 및 제안</h3>
        <Badge variant="outline" className="text-[10px] ml-auto">
          {officer.NAME}
        </Badge>
      </div>

      <div className="space-y-4">
        {/* 경고사항 */}
        {analysis.warnings.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-3 w-3 text-amber-500" />
              <h4 className="text-xs font-semibold text-foreground">주의사항</h4>
            </div>
            <div className="space-y-1">
              {analysis.warnings.map((warning, idx) => (
                <div
                  key={idx}
                  className="p-2 rounded bg-amber-500/10 border border-amber-500/20 text-xs text-foreground"
                >
                  {warning}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AI 제안 */}
        {analysis.recommendations.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-3 w-3 text-primary" />
              <h4 className="text-xs font-semibold text-foreground">AI 제안</h4>
            </div>
            <div className="space-y-1">
              {analysis.recommendations.map((rec, idx) => (
                <div
                  key={idx}
                  className="p-2 rounded bg-primary/10 border border-primary/20 text-xs text-foreground flex items-start gap-2"
                >
                  <CheckCircle2 className="h-3 w-3 text-primary mt-0.5 flex-shrink-0" />
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 변화 추이 */}
        {analysis.trends.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-3 w-3 text-primary" />
              <h4 className="text-xs font-semibold text-foreground">변화 추이</h4>
            </div>
            <div className="space-y-2">
              {analysis.trends.map((trend, idx) => (
                <div key={idx} className="p-2 rounded bg-secondary/20 border border-border/30">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-foreground">{trend.label}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-semibold">{trend.value.toFixed(1)} cm</span>
                      {trend.change !== 0 && (
                        <Badge
                          variant={trend.status === 'increase' ? 'destructive' : 'default'}
                          className="text-[10px]"
                        >
                          {trend.change > 0 ? '+' : ''}
                          {trend.change.toFixed(1)} cm
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 사이즈 제안 */}
        {analysis.sizeSuggestions.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-foreground">사이즈 제안</h4>
            <div className="space-y-1">
              {analysis.sizeSuggestions.map((suggestion, idx) => (
                <div
                  key={idx}
                  className="p-2 rounded bg-secondary/20 border border-border/30 text-xs"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold">{suggestion.item}</span>
                    <div className="flex items-center gap-2">
                      {suggestion.currentSize && (
                        <span className="text-muted-foreground">
                          현재: {suggestion.currentSize}
                        </span>
                      )}
                      <Badge variant="default" className="text-[10px]">
                        제안: {suggestion.suggestedSize}
                      </Badge>
                    </div>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-1">
                    {suggestion.reason}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

