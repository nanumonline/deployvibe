// @ts-nocheck
import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { Ruler, Calendar, User, Settings2, Save, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { inchToCm, cmToInch, formatMeasurement, UnitPreference } from '@/utils/unitConverter';
import { mockOfficers, mockStations, mockRanks } from '@/services/mockData';
import {
  getLegacyOfficers,
  getLegacyOfficerByUserId,
  getLegacyMeasurementSeries,
} from '@/services/legacyDataAdapters';
import type { BodyMeasurements } from '@/types';
import type { LegacyPoPolSizeRecord } from '@/types/legacy';

const legacyMeasurementSchema = z.object({
  measuredAt: z.string().min(1, '체촌일자를 입력해주세요'),
  measuredBy: z.string().optional(),
  // 인치 단위로 입력받되, 내부적으로는 cm로 변환하여 저장
});

type LegacyMeasurementFormData = z.infer<typeof legacyMeasurementSchema>;

/**
 * 레거시 환경 체촌정보 등록 페이지
 * 기존 WinForm 스타일의 체촌입력.jpg와 동일한 레이아웃
 */
export default function LegacyMeasurement() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [unitPreference, setUnitPreference] = useState<UnitPreference>('inch');
  const [showBothUnits, setShowBothUnits] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [selectedLegacyOfficer, setSelectedLegacyOfficer] = useState<LegacyPoPolSizeRecord | null>(null);
  
  const legacyOfficers = getLegacyOfficers();
  const stations = Array.from(new Set(legacyOfficers.map((o) => o.KUNG))).sort();

  // 레거시 인원 선택 시 기존 체촌 데이터 불러오기
  const handleOfficerSelect = (userId: string) => {
    setSelectedUserId(userId);
    const officer = getLegacyOfficerByUserId(userId);
    if (officer) {
      setSelectedLegacyOfficer(officer);
      // 기존 체촌 데이터를 폼에 로드
      setMeasurements({
        neckInch: officer.WonMOK ? parseFloat(officer.WonMOK) : undefined,
        seongHaMok: officer.SeongHaMok ? parseFloat(officer.SeongHaMok) : undefined,
        chest: officer.GaSeum ? inchToCm(officer.GaSeum) : undefined,
        waist: officer.HeoRi ? inchToCm(officer.HeoRi) : undefined,
        hip: officer.HIP ? inchToCm(officer.HIP) : undefined,
        shoulder: officer.EoKae ? inchToCm(officer.EoKae) : undefined,
        armLength: officer.SoMae ? inchToCm(officer.SoMae) : undefined,
        legLength: officer.GiJang ? inchToCm(officer.GiJang) : undefined,
        chongJang: officer.ChongJang ? inchToCm(officer.ChongJang) : undefined,
        chiMa: officer.ChiMa ? inchToCm(officer.ChiMa) : undefined,
        sideCar: officer.SideCar === 'Y' || officer.SideCar === '1',
        sangBigo: officer.SangBigo || '',
        haBigo: officer.HaBigo || '',
        notes: officer.BIGO || '',
      });
    }
  };

  const [measurements, setMeasurements] = useState<BodyMeasurements>({
    neckInch: undefined,
    seongHaMok: undefined,
    chest: undefined,
    waist: undefined,
    hip: undefined,
    shoulder: undefined,
    armLength: undefined,
    legLength: undefined,
    chongJang: undefined,
    chiMa: undefined,
    sideCar: false,
    sangBigo: '',
    haBigo: '',
    notes: '',
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LegacyMeasurementFormData>({
    resolver: zodResolver(legacyMeasurementSchema),
    defaultValues: {
      measuredAt: new Date().toISOString().split('T')[0],
      measuredBy: '관리자',
    },
  });

  const handleInchChange = (field: keyof BodyMeasurements, inchValue: string) => {
    const inch = parseFloat(inchValue) || undefined;
    const cm = inch !== undefined ? inchToCm(inch) : undefined;

    const updates: Partial<BodyMeasurements> = {};
    if (field === 'neck') {
      updates.neck = cm;
      updates.neckInch = inch;
    } else {
      updates[field] = cm;
    }

    setMeasurements((prev) => ({ ...prev, ...updates }));
  };

  const handleCmChange = (field: keyof BodyMeasurements, cmValue: string) => {
    const cm = parseFloat(cmValue) || undefined;
    const inch = cm !== undefined ? cmToInch(cm) : undefined;

    const updates: Partial<BodyMeasurements> = {};
    if (field === 'neck') {
      updates.neck = cm;
      updates.neckInch = inch;
    } else {
      updates[field] = cm;
    }

    setMeasurements((prev) => ({ ...prev, ...updates }));
  };

  const renderMeasurementField = (
    label: string,
    field: keyof BodyMeasurements,
    placeholder: string,
    required = false
  ) => {
    const value = measurements[field] as number | undefined;
    const inchValue = field === 'neck' ? measurements.neckInch : undefined;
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
          <div className="flex items-center gap-1 text-xs text-muted-foreground min-w-[60px] justify-end">
            {showBothUnits && displayInch && (
              <span className="font-mono">{formatMeasurement(displayInch, 'inch')}</span>
            )}
            {showBothUnits && displayCm && (
              <span className="font-mono ml-1">{formatMeasurement(displayCm, 'cm')}</span>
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

  const onSubmit = async (data: LegacyMeasurementFormData) => {
    setLoading(true);
    try {
      // TODO: API 호출
      await new Promise((resolve) => setTimeout(resolve, 500));

      toast.success('체촌정보가 저장되었습니다.');
    } catch (error) {
      toast.error('저장 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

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
                  <Ruler className="h-6 w-6 text-primary" />
                  체촌정보 등록 (레거시)
                </h1>
                <p className="text-sm text-muted-foreground">기존 시스템 스타일 체촌 입력</p>
              </div>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* 인원 선택 (레거시 데이터 기반) */}
          <Card className="glass-card p-6 border-2 border-border/50">
            <div className="flex items-center gap-3 mb-4 pb-3 border-b border-border/30">
              <User className="h-5 w-5 text-primary" />
              <h3 className="text-base font-semibold text-foreground">인원 선택</h3>
              <Badge variant="outline" className="text-[10px] ml-auto">
                레거시 데이터: {legacyOfficers.length}명
              </Badge>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">인원 선택 (UserID 기준)</Label>
                <Select value={selectedUserId} onValueChange={handleOfficerSelect}>
                  <SelectTrigger className="input-gold-focus">
                    <SelectValue placeholder="인원을 선택하세요" />
                  </SelectTrigger>
                  <SelectContent>
                    {legacyOfficers.map((officer) => (
                      <SelectItem key={officer.UserID} value={officer.UserID}>
                        {officer.NAME} ({officer.RANK}) - {officer.KUNG} {officer.BASE} [{officer.UserID}]
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {selectedLegacyOfficer && (
                <div className="p-3 rounded-lg bg-secondary/20 border border-border/30">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground">이름</p>
                      <p className="font-semibold">{selectedLegacyOfficer.NAME}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">계급</p>
                      <p>{selectedLegacyOfficer.RANK}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">경찰서</p>
                      <p>{selectedLegacyOfficer.KUNG}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">부서</p>
                      <p>{selectedLegacyOfficer.BASE}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">성별</p>
                      <p>{selectedLegacyOfficer.SEX}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">UserID</p>
                      <p className="font-mono text-xs">{selectedLegacyOfficer.UserID}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* 체촌 기본 정보 */}
          <Card className="glass-card p-6 border-2 border-border/50">
            <div className="flex items-center gap-3 mb-4 pb-3 border-b border-border/30">
              <Calendar className="h-5 w-5 text-primary" />
              <h3 className="text-base font-semibold text-foreground">체촌 기본 정보</h3>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="measuredAt" className="text-xs text-muted-foreground">
                  체촌일자 *
                </Label>
                <Input
                  id="measuredAt"
                  type="date"
                  {...register('measuredAt')}
                  className="input-gold-focus font-mono"
                />
                {errors.measuredAt && (
                  <p className="text-sm text-destructive">{errors.measuredAt.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="measuredBy" className="text-xs text-muted-foreground">
                  체촌자
                </Label>
                <Input
                  id="measuredBy"
                  {...register('measuredBy')}
                  className="input-gold-focus"
                />
              </div>
            </div>
          </Card>

          {/* 단위 설정 */}
          <Card className="glass-card p-4 border-2 border-border/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Settings2 className="h-4 w-4 text-muted-foreground" />
                <Label className="text-sm font-semibold">단위 설정</Label>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Switch checked={showBothUnits} onCheckedChange={setShowBothUnits} />
                  <Label className="text-xs text-muted-foreground">인치/cm 동시 표시</Label>
                </div>
                {!showBothUnits && (
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant={unitPreference === 'cm' ? 'default' : 'outline'}
                      onClick={() => setUnitPreference('cm')}
                      className="h-7 text-xs"
                    >
                      cm
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={unitPreference === 'inch' ? 'default' : 'outline'}
                      onClick={() => setUnitPreference('inch')}
                      className="h-7 text-xs"
                    >
                      인치
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* 체촌 치수 입력 (레거시 스타일 그룹박스) */}
          <Card className="glass-card p-6 border-2 border-border/50">
            <div className="flex items-center gap-3 mb-4 pb-3 border-b border-border/30">
              <Ruler className="h-5 w-5 text-primary" />
              <h3 className="text-base font-semibold text-foreground">체촌 치수</h3>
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

          {/* 추가 정보 */}
          <Card className="glass-card p-6 border-2 border-border/50">
            <div className="flex items-center gap-3 mb-4 pb-3 border-b border-border/30">
              <h3 className="text-base font-semibold text-foreground">추가 정보</h3>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">비고 (BIGO)</Label>
                <Textarea
                  value={measurements.notes ?? ''}
                  onChange={(e) => setMeasurements((prev) => ({ ...prev, notes: e.target.value }))}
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
                    onChange={(e) =>
                      setMeasurements((prev) => ({ ...prev, sangBigo: e.target.value }))
                    }
                    placeholder="상비고 입력..."
                    className="text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">하비고 (HaBigo)</Label>
                  <Input
                    value={measurements.haBigo ?? ''}
                    onChange={(e) =>
                      setMeasurements((prev) => ({ ...prev, haBigo: e.target.value }))
                    }
                    placeholder="하비고 입력..."
                    className="text-sm"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={measurements.sideCar ?? false}
                  onCheckedChange={(checked) =>
                    setMeasurements((prev) => ({ ...prev, sideCar: checked }))
                  }
                />
                <Label className="text-sm">사이드카 (SideCar)</Label>
              </div>
            </div>
          </Card>

          {/* 액션 버튼 */}
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              className="border-border/50 hover:border-muted-foreground/50"
              onClick={() => {
                if (window.confirm('입력한 내용이 저장되지 않습니다. 정말 취소하시겠습니까?')) {
                  navigate('/');
                }
              }}
            >
              <X className="h-4 w-4 mr-2" />
              취소
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-gold font-semibold px-8"
            >
              <Save className="h-4 w-4 mr-2" />
              {loading ? '저장 중...' : '저장'}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}

