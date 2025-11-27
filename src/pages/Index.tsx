import { useState, useRef, useEffect } from 'react';
import MeasurementForm, { MeasurementFormRef } from '@/components/measurement/MeasurementForm';
import LegacyMeasurementForm from '@/components/measurement/LegacyMeasurementForm';
import MeasurementHistory from '@/components/measurement/MeasurementHistory';
import LegacyDataInsights from '@/components/measurement/LegacyDataInsights';
import BodyModel3D from '@/components/measurement/BodyModel3D';
import { MeasurementGuideTooltip } from '@/components/measurement/MeasurementGuide';
import MeasurementAnalysis from '@/components/ai/MeasurementAnalysis';
import { mockOfficers, mockMeasurementHistory } from '@/services/mockData';
import {
  getLegacyOfficers,
  getLegacyOfficerByUserId,
  getLegacyMeasurementSeries,
  getLegacyJepumByUserId,
} from '@/services/legacyDataAdapters';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { User, Building2, Phone, BookOpen, Palette, Sparkles, RotateCcw, Settings, Wrench, Ruler, Package, History, FileText, TrendingUp, Search, ChevronRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { inchToCm } from '@/utils/unitConverter';
import type { BodyMeasurements } from '@/types';
import type { UnitPreference } from '@/utils/unitConverter';
import type { LegacyPoPolSizeRecord } from '@/types/legacy';

const Index = () => {
  const navigate = useNavigate();
  const [selectedLegacyUserId, setSelectedLegacyUserId] = useState<string>('');
  const [selectedLegacyOfficer, setSelectedLegacyOfficer] = useState<LegacyPoPolSizeRecord | null>(null);
  const [selectedOfficer, setSelectedOfficer] = useState(mockOfficers[0]);
  const [focusedBodyPart, setFocusedBodyPart] = useState<string | null>(null);
  const [errorBodyPart, setErrorBodyPart] = useState<string | null>(null);
  const [guideMode, setGuideMode] = useState(false);
  const [selectedGuidePart, setSelectedGuidePart] = useState<string | null>(null);
  const [measurements, setMeasurements] = useState<{
    height?: number;
    weight?: number;
    chest?: number;
    waist?: number;
    hip?: number;
    shoulder?: number;
    armLength?: number;
    legLength?: number;
  }>({});
  const [modelColor, setModelColor] = useState("#546e7a");
  const [isCustomColor, setIsCustomColor] = useState(false);
  const [legacyMode, setLegacyMode] = useState(false);
  const [unitPreference, setUnitPreference] = useState<UnitPreference>('cm');
  const [legacyMeasurements, setLegacyMeasurements] = useState<BodyMeasurements>({});
  const measurementFormRef = useRef<MeasurementFormRef>(null);
  const [searchKeyword, setSearchKeyword] = useState('');

  const legacyOfficers = getLegacyOfficers();
  
  // 검색 필터링된 인원 목록
  const filteredLegacyOfficers = legacyOfficers.filter((officer) => {
    if (!searchKeyword.trim()) return true;
    const keyword = searchKeyword.toLowerCase();
    return (
      officer.NAME.toLowerCase().includes(keyword) ||
      officer.RANK.toLowerCase().includes(keyword) ||
      officer.KUNG.toLowerCase().includes(keyword) ||
      officer.BASE.toLowerCase().includes(keyword) ||
      officer.UserID.toLowerCase().includes(keyword)
    );
  });

  // 레거시 인원 선택 시 데이터 로드
  useEffect(() => {
    if (selectedLegacyUserId) {
      const officer = getLegacyOfficerByUserId(selectedLegacyUserId);
      if (officer) {
        setSelectedLegacyOfficer(officer);
        // 체촌 데이터를 measurements에 로드
        const loadedMeasurements = {
          chest: officer.GaSeum ? inchToCm(officer.GaSeum) : undefined,
          waist: officer.HeoRi ? inchToCm(officer.HeoRi) : undefined,
          hip: officer.HIP ? inchToCm(officer.HIP) : undefined,
          shoulder: officer.EoKae ? inchToCm(officer.EoKae) : undefined,
          armLength: officer.SoMae ? inchToCm(officer.SoMae) : undefined,
          legLength: officer.GiJang ? inchToCm(officer.GiJang) : undefined,
        };
        setMeasurements(loadedMeasurements);
        toast.success(`${officer.NAME}님의 체촌 데이터를 불러왔습니다.`);
      }
    }
  }, [selectedLegacyUserId]);

  // 로컬스토리지에서 설정 불러오기
  useEffect(() => {
    const savedLegacyMode = localStorage.getItem('mido_legacyMode');
    const savedUnitPreference = localStorage.getItem('mido_unitPreference');
    if (savedLegacyMode === 'true') setLegacyMode(true);
    if (savedUnitPreference) setUnitPreference(savedUnitPreference as UnitPreference);
  }, []);

  // 레거시 모드 설정 저장
  useEffect(() => {
    localStorage.setItem('mido_legacyMode', legacyMode.toString());
  }, [legacyMode]);

  useEffect(() => {
    localStorage.setItem('mido_unitPreference', unitPreference);
  }, [unitPreference]);

  // 레거시 측정값을 일반 측정값으로 변환
  useEffect(() => {
    if (legacyMode) {
      setMeasurements({
        height: legacyMeasurements.height,
        weight: legacyMeasurements.weight,
        chest: legacyMeasurements.chest,
        waist: legacyMeasurements.waist,
        hip: legacyMeasurements.hip,
        shoulder: legacyMeasurements.shoulder,
        armLength: legacyMeasurements.armLength,
        legLength: legacyMeasurements.legLength,
      });
    }
  }, [legacyMeasurements, legacyMode]);

  // 고급스럽고 깔끔한 6개의 프리셋 색상
  const premiumColorPresets = [
    { name: "엘레간트 슬레이트", color: "#546e7a", description: "세련된 회색 톤" },
    { name: "프리미엄 네이비", color: "#1a237e", description: "클래식한 네이비 블루" },
    { name: "소피스티케이티드 틸", color: "#00695c", description: "고급스러운 청록색" },
    { name: "럭셔리 버건디", color: "#4a148c", description: "우아한 보라빛" },
    { name: "리파인드 차콜", color: "#263238", description: "정제된 차콜 그레이" },
    { name: "모던 인디고", color: "#283593", description: "현대적인 인디고 블루" },
  ];

  // 부위 이름을 measurements 키로 매핑
  const partToMeasurementKey: Record<string, keyof typeof measurements> = {
    height: 'height',
    weight: 'weight',
    neck: 'neck',
    chest: 'chest',
    waist: 'waist',
    hip: 'hip',
    shoulder: 'shoulder',
    armLength: 'armLength',
    legLength: 'legLength',
  };

  const handlePartClick = (part: string) => {
    if (guideMode) {
      setSelectedGuidePart(part);
    }
  };

  const handlePartDoubleClick = (part: string) => {
    if (!guideMode && measurementFormRef.current) {
      // 이미 등록된 값이 있는지 확인
      const measurementKey = partToMeasurementKey[part];
      if (measurementKey && measurements[measurementKey] !== undefined && measurements[measurementKey] !== null) {
        // 이미 값이 있으면 포커스 이동하지 않음
        toast.info(`${part === 'height' ? '키' : part === 'weight' ? '몸무게' : part === 'chest' ? '가슴둘레' : part === 'waist' ? '허리둘레' : part === 'hip' ? '엉덩이둘레' : part === 'shoulder' ? '어깨너비' : part === 'armLength' ? '팔길이' : part === 'legLength' ? '다리길이' : part === 'neck' ? '목둘레' : part} 값이 이미 입력되어 있습니다.`);
        return;
      }
      // 값이 없을 때만 포커스 이동
      measurementFormRef.current.focusField(part);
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
                <h1 className="text-2xl font-bold text-foreground">경찰복 체촌 시스템</h1>
                <p className="text-sm text-muted-foreground">Police Uniform Measurement Platform</p>
              </div>
            </Link>
            <div className="flex items-center gap-4">
              {/* 메인 메뉴 */}
              <div className="flex items-center gap-2 border-r border-border/30 pr-4">
                <Link to="/legacy-measurement-input">
                  <Button variant="outline" size="sm" className="border-border/50 hover:border-primary/50">
                    <Ruler className="h-4 w-4 mr-2" />
                    체촌입력
                  </Button>
                </Link>
                <Link to="/as">
                  <Button variant="outline" size="sm" className="border-border/50 hover:border-primary/50">
                    <Wrench className="h-4 w-4 mr-2" />
                    AS관리
                  </Button>
                </Link>
                <Link to="/orders">
                  <Button variant="outline" size="sm" className="border-border/50 hover:border-primary/50">
                    <Package className="h-4 w-4 mr-2" />
                    발주관리
                  </Button>
                </Link>
              </div>
              
              {/* 관리자 기능 */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground px-2">관리자</span>
                <Link to="/admin">
                  <Button variant="outline" size="sm" className="border-border/50 hover:border-primary/50">
                    <Building2 className="h-4 w-4 mr-2" />
                    기준정보
                  </Button>
                </Link>
                <Link to="/officers">
                  <Button variant="outline" size="sm" className="border-border/50 hover:border-primary/50">
                    <User className="h-4 w-4 mr-2" />
                    경찰관리
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content - Split Screen Layout */}
      <main className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 min-h-[calc(100vh-200px)]">
          {/* Left Pane - Officer Profile & Visual Context */}
          <div className="lg:col-span-2 space-y-6">
            {/* Officer Selection - 개선된 UI */}
            <Card className="glass-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                인원 선택
              </h3>
                <Badge variant="outline" className="text-xs">
                  {filteredLegacyOfficers.length}명
                </Badge>
              </div>
              
              {/* 검색 바 */}
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  placeholder="이름, 계급, 경찰서, 부서로 검색..."
                  className="pl-9 input-gold-focus"
                />
              </div>

              {/* 인원 리스트 (스크롤 가능) */}
              <div className="max-h-[300px] overflow-y-auto border border-border/30 rounded-lg mb-4">
                {filteredLegacyOfficers.length === 0 ? (
                  <div className="p-8 text-center text-sm text-muted-foreground">
                    검색 결과가 없습니다.
                  </div>
                ) : (
                  <div className="divide-y divide-border/30">
                    {filteredLegacyOfficers.map((officer) => (
                      <button
                        key={officer.UserID}
                        onClick={() => setSelectedLegacyUserId(officer.UserID)}
                        className={`w-full p-3 text-left hover:bg-primary/10 transition-colors ${
                          selectedLegacyUserId === officer.UserID
                            ? 'bg-primary/20 border-l-4 border-l-primary'
                            : ''
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-semibold text-foreground truncate">
                                {officer.NAME}
                              </p>
                              <Badge variant="outline" className="text-xs shrink-0">
                                {officer.RANK}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-3 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Building2 className="h-3 w-3" />
                                {officer.KUNG}
                              </span>
                              <span>{officer.BASE}</span>
                            </div>
                            <p className="text-[10px] font-mono text-muted-foreground mt-1">
                              {officer.UserID}
                            </p>
                          </div>
                          {selectedLegacyUserId === officer.UserID && (
                            <ChevronRight className="h-4 w-4 text-primary shrink-0 ml-2" />
                          )}
                        </div>
                      </button>
                ))}
                  </div>
                )}
              </div>

              {/* 선택된 인원 상세 정보 및 AI 분석 */}
              {selectedLegacyOfficer && (
                <div className="space-y-4 pt-4 border-t border-border/30">
                  {/* 인원 정보 카드 */}
                  <div className="p-4 rounded-lg bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20">
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center border border-primary/30 shrink-0">
                        <User className="h-6 w-6 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-lg font-bold text-foreground mb-1">
                          {selectedLegacyOfficer.NAME}
                        </h4>
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <Badge variant="outline" className="bg-primary/20 text-primary border-primary/30">
                            {selectedLegacyOfficer.RANK}
                          </Badge>
                          <span className="text-muted-foreground">{selectedLegacyOfficer.KUNG}</span>
                          <span className="text-muted-foreground">•</span>
                          <span className="text-muted-foreground">{selectedLegacyOfficer.BASE}</span>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-border/20">
                      <div>
                        <p className="text-muted-foreground">UserID</p>
                        <p className="font-mono font-semibold">{selectedLegacyOfficer.UserID}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">성별</p>
                        <p>{selectedLegacyOfficer.SEX}</p>
                      </div>
                    </div>
                  </div>

                  {/* AI 분석 */}
                  <MeasurementAnalysis officer={selectedLegacyOfficer} />

                  {/* 액션 버튼들 */}
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate('/legacy-measurement-input', { state: { userId: selectedLegacyUserId } })}
                      className="flex items-center justify-center gap-2"
                    >
                      <Ruler className="h-4 w-4" />
                      체촌 등록
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate('/measurement-history', { state: { userId: selectedLegacyUserId } })}
                      className="flex items-center justify-center gap-2"
                    >
                      <History className="h-4 w-4" />
                      히스토리
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const jepum = getLegacyJepumByUserId(selectedLegacyUserId);
                        if (jepum.length > 0) {
                          navigate('/orders', { state: { userId: selectedLegacyUserId } });
                        } else {
                          toast.info('발주 내역이 없습니다.');
                        }
                      }}
                      className="flex items-center justify-center gap-2"
                    >
                      <Package className="h-4 w-4" />
                      발주 조회
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate('/products')}
                      className="flex items-center justify-center gap-2"
                    >
                      <FileText className="h-4 w-4" />
                      제품 관리
                    </Button>
                  </div>
                </div>
              )}
            </Card>

            {/* 3D Body Model Visualizer */}
            <Card className="glass-card p-6 sticky top-24">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                    3D 체형 시각화
                  </h3>
                  <div className="flex gap-2">
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-border/50 hover:border-primary/50"
                        >
                          <Palette className="h-4 w-4 mr-2" />
                          색상
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-80 p-5 bg-card/95 backdrop-blur-sm border-border/50">
                        <div className="space-y-4">
                          <div className="flex items-center gap-2 mb-2">
                            <Sparkles className="h-4 w-4 text-primary" />
                            <h4 className="text-sm font-semibold text-foreground">프리미엄 색상 팔레트</h4>
                          </div>
                          
                          {/* 프리셋 색상 그리드 */}
                          <div className="grid grid-cols-3 gap-3">
                            {premiumColorPresets.map((preset) => {
                              const isSelected = !isCustomColor && modelColor === preset.color;
                              return (
                              <button
                                key={preset.color}
                                  onClick={() => {
                                    setModelColor(preset.color);
                                    setIsCustomColor(false);
                                  }}
                                  className={`group relative aspect-square rounded-xl border-2 transition-all duration-200 hover:scale-105 hover:shadow-lg ${
                                    isSelected
                                      ? 'border-primary ring-2 ring-primary/50 ring-offset-2 ring-offset-background shadow-lg scale-105'
                                      : 'border-border/30 hover:border-primary/40'
                                }`}
                                style={{ backgroundColor: preset.color }}
                                title={preset.name}
                                >
                                  {isSelected && (
                                    <div className="absolute inset-0 flex items-center justify-center">
                                      <div className="w-3 h-3 rounded-full bg-white/90 shadow-sm" />
                                    </div>
                                  )}
                                  <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                                    <div className="bg-foreground/90 text-background text-[10px] px-2 py-1 rounded whitespace-nowrap">
                                      {preset.name}
                                    </div>
                                  </div>
                                </button>
                              );
                            })}
                          </div>

                          {/* 현재 선택된 색상 정보 */}
                          <div className="pt-3 border-t border-border/30">
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex-1">
                                <p className="text-xs font-medium text-foreground mb-1">
                                  {!isCustomColor 
                                    ? premiumColorPresets.find(p => p.color === modelColor)?.name || "선택된 색상"
                                    : "커스텀 색상"
                                  }
                                </p>
                                <p className="text-[10px] text-muted-foreground">
                                  {!isCustomColor 
                                    ? premiumColorPresets.find(p => p.color === modelColor)?.description || ""
                                    : "원하는 색상을 선택하세요"
                                  }
                                </p>
                              </div>
                              <div 
                                className="w-12 h-12 rounded-lg border-2 border-border/30 shadow-sm"
                                style={{ backgroundColor: modelColor }}
                              />
                            </div>
                          </div>

                          {/* 커스텀 색상 선택 */}
                          <div className="pt-3 border-t border-border/30">
                            <label className="text-xs font-medium text-foreground mb-2 block">
                              커스텀 색상 선택
                            </label>
                            <div className="flex items-center gap-3">
                              <input
                                type="color"
                                value={modelColor}
                                onChange={(e) => {
                                  setModelColor(e.target.value);
                                  setIsCustomColor(true);
                                }}
                                className="w-16 h-16 rounded-lg border-2 border-border/30 cursor-pointer bg-transparent"
                                style={{ 
                                  WebkitAppearance: 'none',
                                  MozAppearance: 'none',
                                  appearance: 'none',
                                }}
                              />
                              <div className="flex-1">
                                <input
                                  type="text"
                                  value={modelColor.toUpperCase()}
                                  onChange={(e) => {
                                    const color = e.target.value;
                                    if (/^#[0-9A-Fa-f]{6}$/.test(color)) {
                                      setModelColor(color);
                                      setIsCustomColor(true);
                                    }
                                  }}
                                  placeholder="#000000"
                                  className="w-full h-9 px-3 rounded-md border border-border/30 bg-background text-sm font-mono text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
                                />
                                <p className="text-[10px] text-muted-foreground mt-1">
                                  HEX 코드를 입력하거나 색상 피커를 사용하세요
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </PopoverContent>
                    </Popover>
                    <Button
                      size="sm"
                      variant={guideMode ? 'default' : 'outline'}
                      onClick={() => {
                        setGuideMode(!guideMode);
                        setSelectedGuidePart(null);
                      }}
                      className={guideMode ? 'bg-primary text-primary-foreground shadow-gold' : ''}
                    >
                      <BookOpen className="h-4 w-4 mr-2" />
                      {guideMode ? '가이드 모드 ON' : '측정 가이드'}
                    </Button>
                  </div>
                </div>
                
                {guideMode && !selectedGuidePart && (
                  <div className="text-xs text-muted-foreground bg-primary/10 border border-primary/20 rounded p-3 animate-fade-in">
                    💡 3D 모델의 신체 부위를 클릭하면 측정 방법을 확인할 수 있습니다
                  </div>
                )}

                {focusedBodyPart && !guideMode && (
                  <span className="text-xs px-2 py-1 bg-primary/20 text-primary rounded border border-primary/30 animate-fade-in block text-center">
                    {focusedBodyPart === 'height' && '키'}
                    {focusedBodyPart === 'weight' && '몸무게'}
                    {focusedBodyPart === 'chest' && '가슴둘레'}
                    {focusedBodyPart === 'waist' && '허리둘레'}
                    {focusedBodyPart === 'hip' && '엉덩이둘레'}
                    {focusedBodyPart === 'shoulder' && '어깨너비'}
                    {focusedBodyPart === 'armLength' && '팔길이'}
                    {focusedBodyPart === 'legLength' && '다리길이'}
                    {focusedBodyPart === 'neck' && '목둘레'}
                  </span>
                )}

                <div className="h-[400px] w-full">
                  <BodyModel3D 
                    highlightedPart={focusedBodyPart} 
                    errorPart={errorBodyPart}
                    measurements={measurements}
                    guideMode={guideMode}
                    onPartClick={handlePartClick}
                    onPartDoubleClick={handlePartDoubleClick}
                    modelColor={modelColor}
                  />
                </div>
                {Object.keys(measurements).length > 0 && !guideMode && (
                  <div className="text-xs text-muted-foreground text-center pt-2 border-t border-border/30">
                    <span className="text-primary">●</span> 실시간 체형 반영 중 
                    <span className="ml-2 text-amber-400">💡 더블클릭으로 입력필드 이동</span>
                  </div>
                )}
              </div>
            </Card>

            {/* Measurement Guide Tooltip */}
            {selectedGuidePart && (
              <div className="sticky top-[480px]">
                <MeasurementGuideTooltip
                  bodyPart={selectedGuidePart}
                  onClose={() => setSelectedGuidePart(null)}
                />
              </div>
            )}

            {/* Measurement History + Insights */}
            {!selectedGuidePart && (
              <div className="sticky top-[480px] space-y-6">
                {selectedLegacyOfficer && (
                  <Card className="glass-card p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-primary" />
                        체촌 히스토리
                      </h3>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate('/measurement-history', { state: { userId: selectedLegacyUserId } })}
                      >
                        전체 보기
                      </Button>
                    </div>
                    {(() => {
                      const series = getLegacyMeasurementSeries(selectedLegacyUserId);
                      if (series.length > 0) {
                        return (
                          <div className="space-y-2">
                            {series.slice(-3).map((point, idx) => (
                              <div key={idx} className="p-2 rounded bg-secondary/20 text-xs">
                                <p className="font-mono text-muted-foreground">{point.date}</p>
                                <div className="grid grid-cols-3 gap-2 mt-1">
                                  {point.chest && <span>가슴: {point.chest.toFixed(1)}cm</span>}
                                  {point.waist && <span>허리: {point.waist.toFixed(1)}cm</span>}
                                  {point.hip && <span>엉덩이: {point.hip.toFixed(1)}cm</span>}
                                </div>
                              </div>
                            ))}
                          </div>
                        );
                      }
                      return <p className="text-sm text-muted-foreground">체촌 기록이 없습니다.</p>;
                    })()}
                  </Card>
                )}
                {mockMeasurementHistory[selectedOfficer.id] && !selectedLegacyOfficer && (
                <MeasurementHistory 
                  data={mockMeasurementHistory[selectedOfficer.id]}
                  officerName={selectedOfficer.name}
                />
                )}
                <LegacyDataInsights />
              </div>
            )}

            {/* Officer Profile Card */}
            {!selectedGuidePart && !selectedLegacyOfficer && !mockMeasurementHistory[selectedOfficer.id] && (
              <>
              <Card className="glass-card p-8 sticky top-[480px]">
                <div className="space-y-6">
                {/* Profile Header */}
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center border border-primary/30">
                    <User className="h-8 w-8 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-3xl font-bold text-foreground mb-2">
                      {selectedOfficer.name}
                    </h2>
                    <span className="inline-flex items-center px-3 py-1 bg-primary/20 text-primary rounded-full text-sm font-medium border border-primary/30">
                      {selectedOfficer.rank}
                    </span>
                  </div>
                </div>

                {/* Profile Details */}
                <div className="space-y-4 pt-4 border-t border-border/30">
                  <div className="flex items-center gap-3 text-foreground/90">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">소속</p>
                      <p className="font-medium">{selectedOfficer.stationName}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-foreground/90">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">부서</p>
                      <p className="font-medium">{selectedOfficer.department}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-foreground/90">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">연락처</p>
                      <p className="font-medium font-mono">{selectedOfficer.phone}</p>
                    </div>
                  </div>
                </div>

                {/* Measurement History */}
                {(selectedOfficer.lastMeasurementAt || selectedOfficer.lastOrderAt) && (
                  <div className="space-y-3 pt-4 border-t border-border/30">
                    <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                      이력
                    </h4>
                    {selectedOfficer.lastMeasurementAt && (
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">최근 체촌</span>
                        <span className="font-mono text-foreground">
                          {selectedOfficer.lastMeasurementAt}
                        </span>
                      </div>
                    )}
                    {selectedOfficer.lastOrderAt && (
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">최근 발주</span>
                        <span className="font-mono text-foreground">
                          {selectedOfficer.lastOrderAt}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
                </Card>
                <div className="sticky top-[760px] mt-6">
                  <LegacyDataInsights />
                </div>
              </>
            )}

            {/* Legacy Officer Profile Card */}
            {!selectedGuidePart && selectedLegacyOfficer && (
              <Card className="glass-card p-8 sticky top-[480px]">
                <div className="space-y-6">
                  {/* Profile Header */}
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center border border-primary/30">
                      <User className="h-8 w-8 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h2 className="text-3xl font-bold text-foreground mb-2">
                        {selectedLegacyOfficer.NAME}
                      </h2>
                      <span className="inline-flex items-center px-3 py-1 bg-primary/20 text-primary rounded-full text-sm font-medium border border-primary/30">
                        {selectedLegacyOfficer.RANK}
                      </span>
                    </div>
                  </div>

                  {/* Profile Details */}
                  <div className="space-y-4 pt-4 border-t border-border/30">
                    <div className="flex items-center gap-3 text-foreground/90">
                      <Building2 className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">경찰서</p>
                        <p className="font-medium">{selectedLegacyOfficer.KUNG}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-foreground/90">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">부서</p>
                        <p className="font-medium">{selectedLegacyOfficer.BASE}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-foreground/90">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">UserID</p>
                        <p className="font-medium font-mono text-xs">{selectedLegacyOfficer.UserID}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-foreground/90">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">성별</p>
                        <p className="font-medium">{selectedLegacyOfficer.SEX}</p>
                      </div>
                    </div>
                  </div>

                  {/* Current Measurements */}
                  {Object.keys(measurements).length > 0 && (
                    <div className="space-y-3 pt-4 border-t border-border/30">
                      <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                        현재 체촌 데이터
                      </h4>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        {measurements.chest && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">가슴둘레</span>
                            <span className="font-semibold">{measurements.chest.toFixed(1)} cm</span>
                          </div>
                        )}
                        {measurements.waist && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">허리둘레</span>
                            <span className="font-semibold">{measurements.waist.toFixed(1)} cm</span>
                          </div>
                        )}
                        {measurements.hip && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">엉덩이둘레</span>
                            <span className="font-semibold">{measurements.hip.toFixed(1)} cm</span>
                          </div>
                        )}
                        {measurements.shoulder && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">어깨너비</span>
                            <span className="font-semibold">{measurements.shoulder.toFixed(1)} cm</span>
                          </div>
                        )}
                      </div>
                  </div>
                )}
              </div>
            </Card>
            )}
          </div>

          {/* Right Pane - Measurement Form */}
          <div className="lg:col-span-3">
            <MeasurementForm 
              ref={measurementFormRef}
              officer={selectedOfficer} 
              initialMeasurements={measurements}
              onFocusChange={setFocusedBodyPart}
              onErrorChange={setErrorBodyPart}
              onMeasurementChange={setMeasurements}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
