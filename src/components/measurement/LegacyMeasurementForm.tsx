import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Ruler, Settings2 } from 'lucide-react';
import { inchToCm, cmToInch, formatMeasurement, UnitPreference } from '@/utils/unitConverter';
import type { BodyMeasurements } from '@/types';

interface LegacyMeasurementFormProps {
  measurements: BodyMeasurements;
  onChange: (measurements: BodyMeasurements) => void;
  unitPreference?: UnitPreference;
  onUnitPreferenceChange?: (pref: UnitPreference) => void;
}

/**
 * 레거시 스타일 체촌 입력 폼
 * 기존 WinForm UI와 유사한 레이아웃 및 필드 구성
 */
export default function LegacyMeasurementForm({
  measurements,
  onChange,
  unitPreference = 'cm',
  onUnitPreferenceChange,
}: LegacyMeasurementFormProps) {
  const [showBothUnits, setShowBothUnits] = useState(false);

  const handleInchChange = (field: keyof BodyMeasurements, inchValue: string) => {
    const inch = parseFloat(inchValue) || undefined;
    const cm = inch !== undefined ? inchToCm(inch) : undefined;
    
    const updates: Partial<BodyMeasurements> = {
      [field]: cm,
    };
    if (field === 'neck') {
      updates.neckInch = inch;
    }
    
    onChange({
      ...measurements,
      ...updates,
    });
  };

  const handleCmChange = (field: keyof BodyMeasurements, cmValue: string) => {
    const cm = parseFloat(cmValue) || undefined;
    const inch = cm !== undefined ? cmToInch(cm) : undefined;
    
    const updates: Partial<BodyMeasurements> = {
      [field]: cm,
    };
    if (field === 'neck') {
      updates.neckInch = inch;
    }
    
    onChange({
      ...measurements,
      ...updates,
    });
  };

  const renderMeasurementField = (
    label: string,
    field: keyof BodyMeasurements,
    placeholder: string,
    required = false
  ) => {
    const value = measurements[field] as number | undefined;
    const inchValue = field === 'neck' 
      ? (measurements.neckInch as number | undefined)
      : undefined;
    const displayInch = inchValue ?? (value ? cmToInch(value) : undefined);
    const displayCm = value ?? (inchValue ? inchToCm(inchValue) : undefined);

    return (
      <div className="space-y-1">
        <Label className="text-xs text-muted-foreground">
          {label} {required && <span className="text-destructive">*</span>}
        </Label>
        <div className="flex gap-2">
          {unitPreference === 'inch' || showBothUnits ? (
            <Input
              type="number"
              step="0.1"
              placeholder={placeholder}
              value={displayInch ?? ''}
              onChange={(e) => handleInchChange(field, e.target.value)}
              className="flex-1 font-mono text-sm"
            />
          ) : null}
          {unitPreference === 'cm' || showBothUnits ? (
            <Input
              type="number"
              step="0.1"
              placeholder={placeholder}
              value={displayCm ?? ''}
              onChange={(e) => handleCmChange(field, e.target.value)}
              className="flex-1 font-mono text-sm"
            />
          ) : null}
          <div className="flex items-center gap-1 text-xs text-muted-foreground min-w-[60px]">
            {showBothUnits && displayInch && (
              <span className="font-mono">{formatMeasurement(displayInch, 'inch')}</span>
            )}
            {showBothUnits && displayCm && (
              <span className="font-mono">{formatMeasurement(displayCm, 'cm')}</span>
            )}
            {!showBothUnits && (
              <span className="font-mono">
                {unitPreference === 'inch' ? '인치' : 'cm'}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* 단위 설정 */}
      <Card className="p-4 border-border/30 bg-secondary/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Settings2 className="h-4 w-4 text-muted-foreground" />
            <Label className="text-sm font-semibold">단위 설정</Label>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Switch
                checked={showBothUnits}
                onCheckedChange={setShowBothUnits}
              />
              <Label className="text-xs text-muted-foreground">인치/cm 동시 표시</Label>
            </div>
            {!showBothUnits && (
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant={unitPreference === 'cm' ? 'default' : 'outline'}
                  onClick={() => onUnitPreferenceChange?.('cm')}
                  className="h-7 text-xs"
                >
                  cm
                </Button>
                <Button
                  size="sm"
                  variant={unitPreference === 'inch' ? 'default' : 'outline'}
                  onClick={() => onUnitPreferenceChange?.('inch')}
                  className="h-7 text-xs"
                >
                  인치
                </Button>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* 레거시 스타일 그룹박스: 기본 치수 */}
      <Card className="p-5 border-2 border-border/50 bg-card">
        <div className="flex items-center gap-2 mb-4 pb-2 border-b border-border/30">
          <Ruler className="h-4 w-4 text-primary" />
          <h3 className="text-base font-semibold text-foreground">기본 치수</h3>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {renderMeasurementField('목둘레 (WonMOK)', 'neck', '14.0', true)}
          {renderMeasurementField('성하목 (SeongHaMok)', 'seongHaMok', '0.0')}
          {renderMeasurementField('가슴둘레 (GaSeum)', 'chest', '39.0', true)}
          {renderMeasurementField('어깨너비 (EoKae)', 'shoulder', '18.5', true)}
          {renderMeasurementField('소매길이 (SoMae)', 'armLength', '33.5', true)}
          {renderMeasurementField('총장 (ChongJang)', 'chongJang', '59.0')}
          {renderMeasurementField('허리둘레 (HeoRi)', 'waist', '33.0', true)}
          {renderMeasurementField('엉덩이둘레 (HIP)', 'hip', '40.0', true)}
          {renderMeasurementField('기장 (GiJang)', 'legLength', '40.0', true)}
          {renderMeasurementField('치마 (ChiMa)', 'chiMa', '0.0')}
        </div>
      </Card>

      {/* 레거시 스타일 그룹박스: 추가 정보 */}
      <Card className="p-5 border-2 border-border/50 bg-card">
        <div className="flex items-center gap-2 mb-4 pb-2 border-b border-border/30">
          <h3 className="text-base font-semibold text-foreground">추가 정보</h3>
        </div>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">비고 (BIGO)</Label>
            <Textarea
              value={measurements.notes ?? ''}
              onChange={(e) => onChange({ ...measurements, notes: e.target.value })}
              placeholder="특이사항을 입력하세요..."
              className="min-h-[60px] text-sm"
              rows={2}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">상비고 (SangBigo)</Label>
              <Input
                value={measurements.sangBigo ?? ''}
                onChange={(e) => onChange({ ...measurements, sangBigo: e.target.value })}
                placeholder="상비고 입력..."
                className="text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">하비고 (HaBigo)</Label>
              <Input
                value={measurements.haBigo ?? ''}
                onChange={(e) => onChange({ ...measurements, haBigo: e.target.value })}
                placeholder="하비고 입력..."
                className="text-sm"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Switch
              checked={measurements.sideCar ?? false}
              onCheckedChange={(checked) => onChange({ ...measurements, sideCar: checked })}
            />
            <Label className="text-sm">사이드카 (SideCar)</Label>
          </div>
        </div>
      </Card>

      {/* 레거시 스타일 정보 배지 */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Badge variant="outline" className="text-[10px]">
          Legacy Mode
        </Badge>
        <span>기존 시스템과 동일한 필드 구성 및 레이아웃</span>
      </div>
    </div>
  );
}

