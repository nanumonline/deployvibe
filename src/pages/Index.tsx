import { useState, useRef } from 'react';
import MeasurementForm, { MeasurementFormRef } from '@/components/measurement/MeasurementForm';
import MeasurementHistory from '@/components/measurement/MeasurementHistory';
import BodyModel3D from '@/components/measurement/BodyModel3D';
import { MeasurementGuideTooltip } from '@/components/measurement/MeasurementGuide';
import { mockOfficers, mockMeasurementHistory } from '@/services/mockData';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { User, Building2, Phone, BookOpen, Palette } from 'lucide-react';

const Index = () => {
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
  const [modelColor, setModelColor] = useState("#475569");
  const measurementFormRef = useRef<MeasurementFormRef>(null);

  const colorPresets = [
    { name: "Slate Grey", color: "#475569" },
    { name: "Navy Blue", color: "#1e3a8a" },
    { name: "Forest Green", color: "#14532d" },
    { name: "Charcoal", color: "#18181b" },
    { name: "Steel Blue", color: "#0c4a6e" },
    { name: "Deep Purple", color: "#4c1d95" },
    { name: "Indigo", color: "#312e81" },
    { name: "Teal", color: "#115e59" },
    { name: "Emerald", color: "#064e3b" },
    { name: "Amber", color: "#78350f" },
    { name: "Rose", color: "#881337" },
    { name: "Sky Blue", color: "#075985" },
    { name: "Violet", color: "#5b21b6" },
    { name: "Cyan", color: "#164e63" },
    { name: "Lime", color: "#3f6212" },
  ];

  const handlePartClick = (part: string) => {
    if (guideMode) {
      setSelectedGuidePart(part);
    }
  };

  const handlePartDoubleClick = (part: string) => {
    if (!guideMode && measurementFormRef.current) {
      measurementFormRef.current.focusField(part);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/30 bg-card/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">경찰복 체촌 시스템</h1>
              <p className="text-sm text-muted-foreground">Police Uniform Measurement Platform</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground px-4 py-2 rounded-full bg-secondary/50">
                관리자
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content - Split Screen Layout */}
      <main className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 min-h-[calc(100vh-200px)]">
          {/* Left Pane - Officer Profile & Visual Context */}
          <div className="lg:col-span-2 space-y-6">
            {/* Officer Selection */}
            <Card className="glass-card p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                인원 선택
              </h3>
              <div className="flex flex-wrap gap-2">
                {mockOfficers.map((officer) => (
                  <Button
                    key={officer.id}
                    variant={selectedOfficer.id === officer.id ? 'default' : 'outline'}
                    onClick={() => setSelectedOfficer(officer)}
                    size="sm"
                    className={
                      selectedOfficer.id === officer.id
                        ? 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-gold'
                        : 'border-border/50 hover:border-primary/50 hover:bg-secondary/50'
                    }
                  >
                    {officer.name} ({officer.rank})
                  </Button>
                ))}
              </div>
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
                      <PopoverContent className="w-64 p-4">
                        <div className="space-y-3">
                          <h4 className="text-sm font-semibold text-foreground">모델 색상 선택</h4>
                          <div className="grid grid-cols-3 gap-2">
                            {colorPresets.map((preset) => (
                              <button
                                key={preset.color}
                                onClick={() => setModelColor(preset.color)}
                                className={`aspect-square rounded-lg border-2 transition-all hover:scale-110 ${
                                  modelColor === preset.color
                                    ? 'border-primary ring-2 ring-primary/50'
                                    : 'border-border/30 hover:border-primary/30'
                                }`}
                                style={{ backgroundColor: preset.color }}
                                title={preset.name}
                              />
                            ))}
                          </div>
                          <p className="text-xs text-muted-foreground text-center pt-2 border-t">
                            {colorPresets.find(p => p.color === modelColor)?.name || "Custom"}
                          </p>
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

            {/* Measurement History Chart */}
            {!selectedGuidePart && mockMeasurementHistory[selectedOfficer.id] && (
              <div className="sticky top-[480px]">
                <MeasurementHistory 
                  data={mockMeasurementHistory[selectedOfficer.id]}
                  officerName={selectedOfficer.name}
                />
              </div>
            )}

            {/* Officer Profile Card */}
            {!selectedGuidePart && !mockMeasurementHistory[selectedOfficer.id] && (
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
            )}
          </div>

          {/* Right Pane - Measurement Form */}
          <div className="lg:col-span-3">
            <MeasurementForm 
              ref={measurementFormRef}
              officer={selectedOfficer} 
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
