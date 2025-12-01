// @ts-nocheck
import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Ruler, AlertCircle, CheckCircle2 } from 'lucide-react';
import { inchToCm, cmToInch } from '@/utils/unitConverter';
import { validateMeasurement, suggestSize } from '@/utils/measurementValidation';
import { toast } from 'sonner';
import type { LegacyPoPolSizeRecord } from '@/types/legacy';

interface MeasurementSizeFormProps {
  officer: LegacyPoPolSizeRecord | null;
  unitPreference: 'inch' | 'cm';
  showBothUnits: boolean;
  onFieldChange?: (field: keyof LegacyPoPolSizeRecord, value: string) => void;
}

/**
 * 체촌Size 입력 폼 (레거시 스타일)
 */
export default function MeasurementSizeForm({
  officer,
  unitPreference,
  showBothUnits,
  onFieldChange,
}: MeasurementSizeFormProps) {
  if (!officer) {
    return (
      <Card className="glass-card p-4 border-2 border-border/50">
        <div className="flex items-center gap-2 mb-3">
          <Ruler className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">체촌Size</h3>
        </div>
        <p className="text-xs text-muted-foreground text-center py-4">
          인원을 선택하세요
        </p>
      </Card>
    );
  }

  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const handleInchChange = (field: keyof LegacyPoPolSizeRecord, value: string) => {
    // 실시간 검증
    const validation = validateMeasurement(field, value);
    if (!validation.valid && validation.message) {
      setValidationErrors((prev) => ({ ...prev, [field]: validation.message! }));
    } else {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }

    onFieldChange?.(field, value);

    // 사이즈 자동 제안 (가슴, 허리, 엉덩이 입력 시)
    if (field === 'GaSeum' || field === 'HeoRi' || field === 'HIP') {
      const suggestion = suggestSize(
        field === 'GaSeum' ? value : officer?.GaSeum,
        field === 'HeoRi' ? value : officer?.HeoRi,
        field === 'HIP' ? value : officer?.HIP
      );
      if (suggestion.topSize || suggestion.bottomSize) {
        // 사이즈 제안을 토스트로 표시 (너무 자주 뜨지 않도록 debounce 필요)
      }
    }
  };

  const handleCmChange = (field: keyof LegacyPoPolSizeRecord, value: string) => {
    const inchValue = cmToInch(parseFloat(value) || 0);
    onFieldChange?.(field, inchValue.toFixed(1));
  };

  const renderMeasurementField = (
    label: string,
    field: keyof LegacyPoPolSizeRecord,
    placeholder = '0.0'
  ) => {
    const inchValue = officer[field] as string | undefined;
    const cmValue = inchValue ? inchToCm(inchValue) : undefined;
    const hasError = validationErrors[field];
    const isValid = inchValue && !hasError;

    return (
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <Label className="text-xs text-muted-foreground">{label}</Label>
          {isValid && (
            <CheckCircle2 className="h-3 w-3 text-green-500" />
          )}
        </div>
        <div className="flex gap-1">
          {showBothUnits || unitPreference === 'inch' ? (
            <Input
              type="number"
              step="0.1"
              value={inchValue || ''}
              onChange={(e) => handleInchChange(field, e.target.value)}
              placeholder={placeholder}
              className={`h-8 text-sm font-mono flex-1 ${
                hasError ? 'border-destructive' : isValid ? 'border-green-500/50' : ''
              }`}
            />
          ) : null}
          {showBothUnits || unitPreference === 'cm' ? (
            <Input
              type="number"
              step="0.1"
              value={cmValue?.toFixed(1) || ''}
              onChange={(e) => handleCmChange(field, e.target.value)}
              placeholder={placeholder}
              className={`h-8 text-sm font-mono flex-1 ${
                hasError ? 'border-destructive' : isValid ? 'border-green-500/50' : ''
              }`}
            />
          ) : null}
          <div className="w-12 flex items-center justify-center text-xs text-muted-foreground">
            {showBothUnits ? '인치/cm' : unitPreference === 'inch' ? '인치' : 'cm'}
          </div>
        </div>
        {hasError && (
          <div className="flex items-center gap-1 text-[10px] text-destructive">
            <AlertCircle className="h-3 w-3" />
            <span>{hasError}</span>
          </div>
        )}
      </div>
    );
  };

  return (
    <Card className="glass-card p-4 border-2 border-border/50">
      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-border/30">
        <Ruler className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground">체촌Size</h3>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {/* 기본 치수 */}
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-foreground mb-2">기본 치수</h4>
          {renderMeasurementField('원목', 'WonMOK', '17.0')}
          {renderMeasurementField('가슴', 'GaSeum', '43.0')}
          {renderMeasurementField('어깨', 'EoKae', '21.0')}
          {renderMeasurementField('소매', 'SoMae', '33.5')}
          {renderMeasurementField('총장', 'ChongJang', '61.0')}
        </div>
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-foreground mb-2">하의 치수</h4>
          {renderMeasurementField('허리', 'HeoRi', '32.0')}
          {renderMeasurementField('힙', 'HIP', '41.0')}
          {renderMeasurementField('기장', 'GiJang', '42.0')}
          {renderMeasurementField('치마', 'ChiMa', '0.0')}
          {renderMeasurementField('성하목', 'SeongHaMok', '17.5')}
        </div>
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-foreground mb-2">의류 코드</h4>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">상의AB</Label>
            <Input
              placeholder="A"
              className="h-8 text-sm font-mono"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">바지AB</Label>
            <Input
              placeholder="C"
              className="h-8 text-sm font-mono"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">동점퍼</Label>
            <div className="flex gap-1">
              <Input placeholder="1" className="h-8 text-sm flex-1" />
              <Input placeholder="110" className="h-8 text-sm flex-1" />
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">춘점퍼</Label>
            <div className="flex gap-1">
              <Input placeholder="2" className="h-8 text-sm flex-1" />
              <Input placeholder="100" className="h-8 text-sm flex-1" />
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">파카외</Label>
            <Input placeholder="110" className="h-8 text-sm" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">파카내</Label>
            <Input placeholder="100" className="h-8 text-sm" />
          </div>
        </div>
      </div>
    </Card>
  );
}

