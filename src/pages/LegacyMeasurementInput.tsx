import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Save, X, Settings2, RotateCcw } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '@/components/ui/resizable';
import MeasurementList from '@/components/legacy/MeasurementList';
import PersonalInfoForm from '@/components/legacy/PersonalInfoForm';
import MeasurementSizeForm from '@/components/legacy/MeasurementSizeForm';
import OrderItemList, { type OrderItem } from '@/components/legacy/OrderItemList';
import MeasurementAnalysis from '@/components/ai/MeasurementAnalysis';
import { inchToCm } from '@/utils/unitConverter';
import type { LegacyPoPolSizeRecord } from '@/types/legacy';

/**
 * 레거시 스타일 체촌입력 화면 (이미지 기반 개선)
 * 왼쪽: 체촌명단 리스트
 * 오른쪽: 인적사항 + 체촌Size + 신청품목
 */
export default function LegacyMeasurementInput() {
  const navigate = useNavigate();
  const [selectedOfficer, setSelectedOfficer] = useState<LegacyPoPolSizeRecord | null>(null);
  const [unitPreference, setUnitPreference] = useState<'inch' | 'cm'>('inch');
  const [showBothUnits, setShowBothUnits] = useState(false);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm({
    defaultValues: {
      yearAB: '',
      station: '',
      serno: '',
      department: '',
    },
  });

  // 인원 선택 시 폼에 데이터 로드
  useEffect(() => {
    if (selectedOfficer) {
      setValue('yearAB', selectedOfficer.YEARAB);
      setValue('station', selectedOfficer.KUNG);
      setValue('serno', selectedOfficer.SERNO);
      setValue('department', selectedOfficer.BASE);
      setHasChanges(false);
    }
  }, [selectedOfficer, setValue]);

  const handleOfficerSelect = (officer: LegacyPoPolSizeRecord) => {
    if (hasChanges) {
      if (!window.confirm('변경사항이 저장되지 않았습니다. 계속하시겠습니까?')) {
        return;
      }
    }
    setSelectedOfficer(officer);
    setHasChanges(false);
  };

  const handleFieldChange = (field: string, value: string | boolean) => {
    if (selectedOfficer) {
      setSelectedOfficer({
        ...selectedOfficer,
        [field]: value,
      });
      setHasChanges(true);
    }
  };

  const handleMeasurementChange = (
    field: keyof LegacyPoPolSizeRecord,
    value: string
  ) => {
    if (selectedOfficer) {
      setSelectedOfficer({
        ...selectedOfficer,
        [field]: value,
      });
      setHasChanges(true);
    }
  };

  const onSubmit = async (data: any) => {
    if (!selectedOfficer) {
      toast.error('인원을 선택해주세요');
      return;
    }

    setLoading(true);
    try {
      // TODO: API 호출
      await new Promise((resolve) => setTimeout(resolve, 500));

      toast.success('체촌정보가 저장되었습니다.');
      setHasChanges(false);
    } catch (error) {
      toast.error('저장 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (hasChanges) {
      if (!window.confirm('변경사항이 저장되지 않았습니다. 정말 취소하시겠습니까?')) {
        return;
      }
    }
    navigate('/');
  };

  const handleReset = () => {
    if (window.confirm('모든 입력 내용을 초기화하시겠습니까?')) {
      setSelectedOfficer(null);
      setOrderItems([]);
      setHasChanges(false);
      toast.info('입력 내용이 초기화되었습니다.');
    }
  };

  // 키보드 단축키
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // F1: 저장
      if (e.key === 'F1') {
        e.preventDefault();
        handleSubmit(onSubmit)();
      }
      // F2: 취소
      if (e.key === 'F2') {
        e.preventDefault();
        handleCancel();
      }
      // Esc: 종료
      if (e.key === 'Escape') {
        e.preventDefault();
        navigate('/');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedOfficer, hasChanges, orderItems]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/30 bg-card/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <Link to="/" className="hover:opacity-80 transition-opacity flex items-center gap-3">
              <img src="/logo.svg" alt="로고" className="h-8 w-8" />
              <div>
                <h1 className="text-xl font-bold text-foreground">체촌입력</h1>
                <p className="text-xs text-muted-foreground">Measurement Input System</p>
              </div>
            </Link>
            <div className="flex items-center gap-2">
              {hasChanges && (
                <Badge variant="outline" className="text-xs text-amber-500">
                  변경사항 있음
                </Badge>
              )}
              <div className="flex items-center gap-2 px-3 py-1 rounded bg-secondary/50">
                <Label className="text-xs text-muted-foreground">단위</Label>
                <Switch
                  checked={showBothUnits}
                  onCheckedChange={setShowBothUnits}
                  className="scale-75"
                />
                <Label className="text-xs text-muted-foreground">
                  {showBothUnits ? '인치/cm' : unitPreference === 'inch' ? '인치' : 'cm'}
                </Label>
                {!showBothUnits && (
                  <div className="flex gap-1 ml-2">
                    <Button
                      size="sm"
                      variant={unitPreference === 'cm' ? 'default' : 'outline'}
                      onClick={() => setUnitPreference('cm')}
                      className="h-6 text-xs px-2"
                    >
                      cm
                    </Button>
                    <Button
                      size="sm"
                      variant={unitPreference === 'inch' ? 'default' : 'outline'}
                      onClick={() => setUnitPreference('inch')}
                      className="h-6 text-xs px-2"
                    >
                      인치
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Top Menu Bar (레거시 스타일) */}
      <div className="border-b border-border/30 bg-card/30">
        <div className="container mx-auto px-6 py-2">
          <div className="flex items-center gap-2">
            <Button
              onClick={handleSubmit(onSubmit)}
              disabled={loading || !selectedOfficer}
              className="h-8 text-xs bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Save className="h-3 w-3 mr-1" />
              저장 [F1]
            </Button>
            <Button
              onClick={handleCancel}
              variant="outline"
              className="h-8 text-xs"
            >
              <X className="h-3 w-3 mr-1" />
              취소 [F2]
            </Button>
            <Button
              onClick={handleReset}
              variant="outline"
              className="h-8 text-xs"
            >
              <RotateCcw className="h-3 w-3 mr-1" />
              초기화
            </Button>
            <div className="flex-1" />
            <Button
              onClick={() => navigate('/')}
              variant="ghost"
              className="h-8 text-xs"
            >
              종료 [Esc]
            </Button>
          </div>
        </div>
      </div>

      {/* Header Fields */}
      <div className="border-b border-border/30 bg-card/20">
        <div className="container mx-auto px-6 py-3">
          <form className="grid grid-cols-4 gap-4">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">년도AB</Label>
              <input
                {...register('yearAB')}
                className="h-8 w-full px-2 rounded border border-border/30 bg-background text-sm font-mono"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">경찰서</Label>
              <input
                {...register('station')}
                className="h-8 w-full px-2 rounded border border-border/30 bg-background text-sm"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">번호</Label>
              <input
                {...register('serno')}
                className="h-8 w-full px-2 rounded border border-border/30 bg-background text-sm font-mono"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">부서</Label>
              <input
                {...register('department')}
                className="h-8 w-full px-2 rounded border border-border/30 bg-background text-sm"
              />
            </div>
          </form>
        </div>
      </div>

      {/* Main Content - Split Layout (Resizable) */}
      <main className="container mx-auto px-3 md:px-4 lg:px-6 py-4">
        <ResizablePanelGroup
          direction="horizontal"
          className="h-[calc(100vh-320px)] rounded-lg border border-border/30 bg-card/10"
        >
          {/* Left Panel - 체촌명단 (가로 드래그로 너비 조절) */}
          <ResizablePanel
            defaultSize={25}
            minSize={18}
            maxSize={40}
            className="min-w-[220px] flex flex-col"
          >
            <MeasurementList
              selectedUserId={selectedOfficer?.UserID}
              onSelectOfficer={handleOfficerSelect}
            />
          </ResizablePanel>

          <ResizableHandle withHandle className="hidden md:flex" />

          {/* Right Panel - 인적사항 + 체촌Size + 신청품목 + AI 분석 */}
          <ResizablePanel defaultSize={75} minSize={50} className="flex flex-col">
            <div className="space-y-4 h-full overflow-y-auto px-1 md:px-2 lg:px-3 py-1">
              {/* AI 분석 (상단) */}
              <MeasurementAnalysis officer={selectedOfficer} />

              {/* 인적사항 */}
              <PersonalInfoForm
                officer={selectedOfficer}
                onFieldChange={handleFieldChange}
              />

              {/* 체촌Size */}
              <MeasurementSizeForm
                officer={selectedOfficer}
                unitPreference={unitPreference}
                showBothUnits={showBothUnits}
                onFieldChange={handleMeasurementChange}
              />

              {/* 신청품목 */}
              <OrderItemList
                userId={selectedOfficer?.UserID}
                items={orderItems}
                onItemsChange={setOrderItems}
              />
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </main>
    </div>
  );
}

