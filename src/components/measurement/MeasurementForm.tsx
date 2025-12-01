// @ts-nocheck
import { useState, forwardRef, useImperativeHandle, useRef } from 'react';
import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { Officer, BodyMeasurements, UniformSizes, UniformItem } from '@/types';
import { mockUniformItems } from '@/services/mockData';
import { calculateRecommendedSize } from '@/utils/sizeRecommendation';
import { measurementService } from '@/services/measurementService';
import { Ruler, Weight, User, TrendingUp, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

const measurementSchema = z.object({
  measuredAt: z.string().min(1, '체촌일자를 입력해주세요'),
  measuredBy: z.string().optional(),
  height: z.number({ invalid_type_error: '숫자를 입력해주세요' })
    .min(140, '키는 최소 140cm 이상이어야 합니다')
    .max(220, '키는 최대 220cm 이하여야 합니다')
    .optional(),
  weight: z.number({ invalid_type_error: '숫자를 입력해주세요' })
    .min(40, '몸무게는 최소 40kg 이상이어야 합니다')
    .max(150, '몸무게는 최대 150kg 이하여야 합니다')
    .optional(),
  neck: z.number({ invalid_type_error: '숫자를 입력해주세요' })
    .min(25, '목둘레는 최소 25cm 이상이어야 합니다')
    .max(50, '목둘레는 최대 50cm 이하여야 합니다')
    .optional(),
  chest: z.number({ invalid_type_error: '숫자를 입력해주세요' })
    .min(70, '가슴둘레는 최소 70cm 이상이어야 합니다')
    .max(150, '가슴둘레는 최대 150cm 이하여야 합니다')
    .optional(),
  waist: z.number({ invalid_type_error: '숫자를 입력해주세요' })
    .min(55, '허리둘레는 최소 55cm 이상이어야 합니다')
    .max(150, '허리둘레는 최대 150cm 이하여야 합니다')
    .optional(),
  hip: z.number({ invalid_type_error: '숫자를 입력해주세요' })
    .min(70, '엉덩이둘레는 최소 70cm 이상이어야 합니다')
    .max(150, '엉덩이둘레는 최대 150cm 이하여야 합니다')
    .optional(),
  shoulder: z.number({ invalid_type_error: '숫자를 입력해주세요' })
    .min(35, '어깨너비는 최소 35cm 이상이어야 합니다')
    .max(65, '어깨너비는 최대 65cm 이하여야 합니다')
    .optional(),
  armLength: z.number({ invalid_type_error: '숫자를 입력해주세요' })
    .min(50, '팔길이는 최소 50cm 이상이어야 합니다')
    .max(95, '팔길이는 최대 95cm 이하여야 합니다')
    .optional(),
  legLength: z.number({ invalid_type_error: '숫자를 입력해주세요' })
    .min(65, '다리길이는 최소 65cm 이상이어야 합니다')
    .max(120, '다리길이는 최대 120cm 이하여야 합니다')
    .optional(),
  notes: z.string().max(500, '메모는 최대 500자까지 입력 가능합니다').optional(),
});

type MeasurementFormData = z.infer<typeof measurementSchema>;


interface MeasurementFormProps {
  officer: Officer;
  initialMeasurements?: {
    height?: number;
    weight?: number;
    chest?: number;
    waist?: number;
    hip?: number;
    shoulder?: number;
    armLength?: number;
    legLength?: number;
  };
  onFocusChange?: (fieldName: string | null) => void;
  onErrorChange?: (fieldName: string | null) => void;
  onMeasurementChange?: (measurements: {
    height?: number;
    weight?: number;
    chest?: number;
    waist?: number;
    hip?: number;
    shoulder?: number;
    armLength?: number;
    legLength?: number;
  }) => void;
}

export interface MeasurementFormRef {
  focusField: (fieldName: string) => void;
}

const MeasurementForm = forwardRef<MeasurementFormRef, MeasurementFormProps>(
  ({ officer, initialMeasurements, onFocusChange, onErrorChange, onMeasurementChange }, ref) => {
  const [loading, setLoading] = useState(false);
  const [bodyMeasurements, setBodyMeasurements] = useState<BodyMeasurements>({});
  const [uniformSizes, setUniformSizes] = useState<UniformSizes>({});
  const [errorField, setErrorField] = useState<string | null>(null);

  // Refs for input fields
  const inputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});

  // Expose focusField method to parent
  useImperativeHandle(ref, () => ({
    focusField: (fieldName: string) => {
      const inputElement = document.getElementById(fieldName) as HTMLInputElement;
      if (inputElement) {
        inputElement.focus();
        inputElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        onFocusChange?.(fieldName);
        
        // Add a brief highlight effect
        inputElement.classList.add('ring-2', 'ring-primary');
        setTimeout(() => {
          inputElement.classList.remove('ring-2', 'ring-primary');
        }, 2000);
      }
    }
  }));

  // 초기값에서 유효한 숫자만 추출하는 헬퍼 함수
  const getCleanInitialValues = () => {
    const base = {
      measuredAt: new Date().toISOString().split('T')[0],
      measuredBy: '관리자',
    };
    
    if (!initialMeasurements) return base;
    
    const clean: Partial<MeasurementFormData> = { ...base };
    Object.keys(initialMeasurements).forEach((key) => {
      const value = initialMeasurements[key as keyof typeof initialMeasurements];
      if (value !== undefined && value !== null && !isNaN(value) && value > 0) {
        clean[key as keyof MeasurementFormData] = value;
      }
    });
    
    return clean;
  };

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    trigger,
    getValues,
    clearErrors,
    reset,
  } = useForm<MeasurementFormData>({
    resolver: zodResolver(measurementSchema),
    mode: 'onBlur', // Change to onBlur to avoid constant validation
    defaultValues: getCleanInitialValues(),
  });

  // 초기값이 변경되면 폼을 업데이트하고 에러를 지움
  React.useEffect(() => {
    if (initialMeasurements) {
      // undefined나 NaN 값을 제거한 깨끗한 객체 생성
      const cleanMeasurements: Partial<MeasurementFormData> = {
        measuredAt: new Date().toISOString().split('T')[0],
        measuredBy: '관리자',
      };
      
      // 유효한 숫자 값만 추가
      Object.keys(initialMeasurements).forEach((key) => {
        const value = initialMeasurements[key as keyof typeof initialMeasurements];
        if (value !== undefined && value !== null && !isNaN(value) && value > 0) {
          cleanMeasurements[key as keyof MeasurementFormData] = value;
        }
      });
      
      reset(cleanMeasurements);
      
      // 모든 필드의 에러를 지움
      Object.keys(initialMeasurements).forEach((key) => {
        clearErrors(key as keyof MeasurementFormData);
      });
    }
  }, [initialMeasurements, reset, clearErrors]);

  // Handle error flash effect
  const handleFieldError = (fieldName: string) => {
    setErrorField(fieldName);
    onErrorChange?.(fieldName);
    
    // Flash effect duration
    setTimeout(() => {
      setErrorField(null);
      onErrorChange?.(null);
    }, 1500);
  };

  // Real-time validation on blur
  const handleBlurWithValidation = async (fieldName: keyof MeasurementFormData) => {
    const fieldValue = getValues(fieldName);
    
    // 값이 있고 유효한 숫자인 경우 validation을 건너뛰고 에러를 지움
    if (fieldValue !== undefined && fieldValue !== null && fieldValue !== '') {
      const numValue = typeof fieldValue === 'number' ? fieldValue : Number(fieldValue);
      if (!isNaN(numValue) && numValue > 0) {
        // 유효한 값이 있으면 에러를 지움
        clearErrors(fieldName);
        onFocusChange?.(null);
        return;
      }
    }
    
    // 값이 없거나 유효하지 않은 경우에만 validation 실행
    const isValid = await trigger(fieldName);
    
    if (!isValid && errors[fieldName]) {
      handleFieldError(fieldName);
      // toast는 제거 (너무 자주 표시됨)
    } else {
      // 유효한 경우 에러 지움
      clearErrors(fieldName);
    }
    
    onFocusChange?.(null);
  };

  // 신체 치수 변경 감지
  const watchedHeight = watch('height');
  const watchedWeight = watch('weight');
  const watchedChest = watch('chest');
  const watchedWaist = watch('waist');
  const watchedHip = watch('hip');
  const watchedShoulder = watch('shoulder');
  const watchedArmLength = watch('armLength');
  const watchedLegLength = watch('legLength');

  // 측정값이 변경될 때마다 3D 모델 업데이트
  React.useEffect(() => {
    onMeasurementChange?.({
      height: watchedHeight,
      weight: watchedWeight,
      chest: watchedChest,
      waist: watchedWaist,
      hip: watchedHip,
      shoulder: watchedShoulder,
      armLength: watchedArmLength,
      legLength: watchedLegLength,
    });
  }, [
    watchedHeight,
    watchedWeight,
    watchedChest,
    watchedWaist,
    watchedHip,
    watchedShoulder,
    watchedArmLength,
    watchedLegLength,
    onMeasurementChange,
  ]);

  // 신체 치수가 변경되면 자동으로 사이즈 추천
  const getRecommendedSize = (uniformItem: UniformItem) => {
    const measurements: BodyMeasurements = {
      height: watchedHeight,
      weight: watchedWeight,
      chest: watchedChest,
      waist: watchedWaist,
    };
    return calculateRecommendedSize(uniformItem, measurements);
  };

  const onSubmit = async (data: MeasurementFormData) => {
    setLoading(true);
    try {
      const body: BodyMeasurements = {
        height: data.height,
        weight: data.weight,
        neck: data.neck,
        chest: data.chest,
        waist: data.waist,
        hip: data.hip,
        shoulder: data.shoulder,
        armLength: data.armLength,
        legLength: data.legLength,
      };

      const result = await measurementService.createMeasurement({
        officerId: officer.id,
        measuredAt: data.measuredAt,
        measuredBy: data.measuredBy,
        body,
        uniformSizes,
        notes: data.notes,
      });

      if (result.success) {
        toast.success(`체촌 정보가 저장되었습니다. (${officer.name} / ${data.measuredAt})`);
      } else {
        toast.error(result.error?.message || '저장에 실패했습니다.');
      }
    } catch (error) {
      toast.error('저장 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* 체촌 기본 정보 */}
        <Card className="glass-card p-6 glass-card-hover">
          <h3 className="text-lg font-semibold mb-4 text-foreground flex items-center gap-2">
            <div className="w-1 h-5 bg-primary rounded-full"></div>
            체촌 기본 정보
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="measuredAt" className="text-muted-foreground text-xs uppercase tracking-wide">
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
              <Label htmlFor="measuredBy" className="text-muted-foreground text-xs uppercase tracking-wide">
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

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* 신체 치수 입력 */}
          <Card className="glass-card p-6 glass-card-hover">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-primary/10 border border-primary/30">
                <Ruler className="h-5 w-5 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground">신체 치수</h3>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="height" className="text-muted-foreground text-xs uppercase tracking-wide">
                  키 (cm) * <span className="text-xs text-muted-foreground/60">(140-220)</span>
                </Label>
                <Input
                  id="height"
                  type="number"
                  step="0.1"
                  {...register('height', {
                    valueAsNumber: true,
                    setValueAs: (v) => (v === '' || v === null || isNaN(Number(v)) ? undefined : Number(v)),
                  })}
                  className={`input-gold-focus measurement-value transition-all duration-300 ${
                    errors.height ? 'border-destructive ring-2 ring-destructive/50 animate-pulse' : ''
                  }`}
                  placeholder="175.0"
                  onFocus={() => onFocusChange?.('height')}
                  onBlur={() => handleBlurWithValidation('height')}
                />
                {errors.height && (
                  <p className="text-sm text-destructive animate-fade-in flex items-center gap-1">
                    <span className="text-lg">⚠️</span>
                    {errors.height.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="weight" className="text-muted-foreground text-xs uppercase tracking-wide">
                  몸무게 (kg) * <span className="text-xs text-muted-foreground/60">(40-150)</span>
                </Label>
                <Input
                  id="weight"
                  type="number"
                  step="0.1"
                  {...register('weight', {
                    valueAsNumber: true,
                    setValueAs: (v) => (v === '' || v === null || isNaN(Number(v)) ? undefined : Number(v)),
                  })}
                  className={`input-gold-focus measurement-value transition-all duration-300 ${
                    errors.weight ? 'border-destructive ring-2 ring-destructive/50 animate-pulse' : ''
                  }`}
                  placeholder="72.0"
                  onFocus={() => onFocusChange?.('weight')}
                  onBlur={() => handleBlurWithValidation('weight')}
                />
                {errors.weight && (
                  <p className="text-sm text-destructive animate-fade-in flex items-center gap-1">
                    <span className="text-lg">⚠️</span>
                    {errors.weight.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="chest" className="text-muted-foreground text-xs uppercase tracking-wide">
                  가슴둘레 (cm) * <span className="text-xs text-muted-foreground/60">(70-150)</span>
                </Label>
                <Input
                  id="chest"
                  type="number"
                  step="0.1"
                  {...register('chest', {
                    valueAsNumber: true,
                    setValueAs: (v) => (v === '' || v === null || isNaN(Number(v)) ? undefined : Number(v)),
                  })}
                  className={`input-gold-focus measurement-value transition-all duration-300 ${
                    errors.chest ? 'border-destructive ring-2 ring-destructive/50 animate-pulse' : ''
                  }`}
                  placeholder="100.0"
                  onFocus={() => onFocusChange?.('chest')}
                  onBlur={() => handleBlurWithValidation('chest')}
                />
                {errors.chest && (
                  <p className="text-sm text-destructive animate-fade-in flex items-center gap-1">
                    <span className="text-lg">⚠️</span>
                    {errors.chest.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="waist" className="text-muted-foreground text-xs uppercase tracking-wide">
                  허리둘레 (cm) * <span className="text-xs text-muted-foreground/60">(55-150)</span>
                </Label>
                <Input
                  id="waist"
                  type="number"
                  step="0.1"
                  {...register('waist', {
                    valueAsNumber: true,
                    setValueAs: (v) => (v === '' || v === null || isNaN(Number(v)) ? undefined : Number(v)),
                  })}
                  className={`input-gold-focus measurement-value transition-all duration-300 ${
                    errors.waist ? 'border-destructive ring-2 ring-destructive/50 animate-pulse' : ''
                  }`}
                  placeholder="85.0"
                  onFocus={() => onFocusChange?.('waist')}
                  onBlur={() => handleBlurWithValidation('waist')}
                />
                {errors.waist && (
                  <p className="text-sm text-destructive animate-fade-in flex items-center gap-1">
                    <span className="text-lg">⚠️</span>
                    {errors.waist.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="hip" className="text-muted-foreground text-xs uppercase tracking-wide">
                  엉덩이둘레 (cm) <span className="text-xs text-muted-foreground/60">(70-150)</span>
                </Label>
                <Input
                  id="hip"
                  type="number"
                  step="0.1"
                  {...register('hip', {
                    valueAsNumber: true,
                    setValueAs: (v) => (v === '' || v === null || isNaN(Number(v)) ? undefined : Number(v)),
                  })}
                  className={`input-gold-focus measurement-value transition-all duration-300 ${
                    errors.hip ? 'border-destructive ring-2 ring-destructive/50 animate-pulse' : ''
                  }`}
                  placeholder="98.0"
                  onFocus={() => onFocusChange?.('hip')}
                  onBlur={() => handleBlurWithValidation('hip')}
                />
                {errors.hip && (
                  <p className="text-sm text-destructive animate-fade-in flex items-center gap-1">
                    <span className="text-lg">⚠️</span>
                    {errors.hip.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="shoulder" className="text-muted-foreground text-xs uppercase tracking-wide">
                  어깨너비 (cm) <span className="text-xs text-muted-foreground/60">(35-65)</span>
                </Label>
                <Input
                  id="shoulder"
                  type="number"
                  step="0.1"
                  {...register('shoulder', {
                    valueAsNumber: true,
                    setValueAs: (v) => (v === '' || v === null || isNaN(Number(v)) ? undefined : Number(v)),
                  })}
                  className={`input-gold-focus measurement-value transition-all duration-300 ${
                    errors.shoulder ? 'border-destructive ring-2 ring-destructive/50 animate-pulse' : ''
                  }`}
                  placeholder="48.0"
                  onFocus={() => onFocusChange?.('shoulder')}
                  onBlur={() => handleBlurWithValidation('shoulder')}
                />
                {errors.shoulder && (
                  <p className="text-sm text-destructive animate-fade-in flex items-center gap-1">
                    <span className="text-lg">⚠️</span>
                    {errors.shoulder.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="armLength" className="text-muted-foreground text-xs uppercase tracking-wide">
                  팔길이 (cm) <span className="text-xs text-muted-foreground/60">(50-95)</span>
                </Label>
                <Input
                  id="armLength"
                  type="number"
                  step="0.1"
                  {...register('armLength', {
                    valueAsNumber: true,
                    setValueAs: (v) => (v === '' || v === null || isNaN(Number(v)) ? undefined : Number(v)),
                  })}
                  className={`input-gold-focus measurement-value transition-all duration-300 ${
                    errors.armLength ? 'border-destructive ring-2 ring-destructive/50 animate-pulse' : ''
                  }`}
                  placeholder="60.0"
                  onFocus={() => onFocusChange?.('armLength')}
                  onBlur={() => handleBlurWithValidation('armLength')}
                />
                {errors.armLength && (
                  <p className="text-sm text-destructive animate-fade-in flex items-center gap-1">
                    <span className="text-lg">⚠️</span>
                    {errors.armLength.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="legLength" className="text-muted-foreground text-xs uppercase tracking-wide">
                  다리길이 (cm) <span className="text-xs text-muted-foreground/60">(65-120)</span>
                </Label>
                <Input
                  id="legLength"
                  type="number"
                  step="0.1"
                  {...register('legLength', {
                    valueAsNumber: true,
                    setValueAs: (v) => (v === '' || v === null || isNaN(Number(v)) ? undefined : Number(v)),
                  })}
                  className={`input-gold-focus measurement-value transition-all duration-300 ${
                    errors.legLength ? 'border-destructive ring-2 ring-destructive/50 animate-pulse' : ''
                  }`}
                  placeholder="100.0"
                  onFocus={() => onFocusChange?.('legLength')}
                  onBlur={() => handleBlurWithValidation('legLength')}
                />
                {errors.legLength && (
                  <p className="text-sm text-destructive animate-fade-in flex items-center gap-1">
                    <span className="text-lg">⚠️</span>
                    {errors.legLength.message}
                  </p>
                )}
              </div>
            </div>
          </Card>

          {/* 제복 사이즈 선택 */}
          <Card className="glass-card p-6 glass-card-hover">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-accent/10 border border-accent/30">
                <Weight className="h-5 w-5 text-accent" />
              </div>
              <h3 className="text-lg font-semibold text-foreground">제복 사이즈</h3>
            </div>
            <div className="space-y-4">
              {mockUniformItems.map((item) => {
                const recommendation = getRecommendedSize(item);
                
                // 신뢰도를 숫자로 변환 (Progress bar용)
                const confidenceValue = recommendation?.confidence === 'high' ? 90 : 
                                       recommendation?.confidence === 'medium' ? 60 : 30;
                
                return (
                  <div key={item.id} className="space-y-3 p-4 rounded-lg border border-border/30 bg-secondary/20">
                    <div className="flex items-center justify-between">
                      <Label htmlFor={`size-${item.code}`} className="text-sm font-semibold text-foreground">
                        {item.name}
                      </Label>
                      {recommendation && (
                        <Badge 
                          variant={recommendation.confidence === 'high' ? 'default' : 
                                  recommendation.confidence === 'medium' ? 'secondary' : 'outline'}
                          className={
                            recommendation.confidence === 'high' 
                              ? 'bg-primary/90 text-primary-foreground' 
                              : recommendation.confidence === 'medium'
                              ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400'
                              : 'bg-destructive/20 text-destructive border-destructive/50'
                          }
                        >
                          {recommendation.confidence === 'high' && <CheckCircle2 className="h-3 w-3 mr-1" />}
                          {recommendation.confidence === 'medium' && <TrendingUp className="h-3 w-3 mr-1" />}
                          {recommendation.confidence === 'low' && <AlertCircle className="h-3 w-3 mr-1" />}
                          {recommendation.confidence === 'high' ? '높은 신뢰도' : 
                           recommendation.confidence === 'medium' ? '보통 신뢰도' : '낮은 신뢰도'}
                        </Badge>
                      )}
                    </div>
                    
                    {recommendation && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">AI 추천 사이즈:</span>
                          <span className="font-mono font-bold text-primary text-base">{recommendation.size}</span>
                        </div>
                        <Progress 
                          value={confidenceValue} 
                          className="h-2"
                        />
                        <p className="text-xs text-muted-foreground italic">
                          {recommendation.reason}
                        </p>
                      </div>
                    )}
                    
                    <Select
                      value={uniformSizes[item.code.toLowerCase()] || ''}
                      onValueChange={(value) =>
                        setUniformSizes((prev) => ({
                          ...prev,
                          [item.code.toLowerCase()]: value,
                        }))
                      }
                    >
                      <SelectTrigger id={`size-${item.code}`} className="input-gold-focus font-mono font-bold">
                        <SelectValue placeholder="사이즈 선택" />
                      </SelectTrigger>
                      <SelectContent>
                        {item.availableSizes?.map((size) => (
                          <SelectItem key={size} value={size} className="font-mono">
                            {size}
                            {recommendation?.size === size && ' ⭐ AI 추천'}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* 메모 */}
        <Card className="glass-card p-6 glass-card-hover">
          <Label htmlFor="notes" className="text-muted-foreground text-xs uppercase tracking-wide">
            메모
          </Label>
          <Textarea
            id="notes"
            {...register('notes')}
            placeholder="특이사항이나 요청사항을 입력하세요..."
            className="mt-2 input-gold-focus min-h-[100px]"
            rows={3}
          />
        </Card>

        {/* 액션 버튼 */}
        <div className="flex justify-end gap-3 pt-4">
          <Button 
            type="button" 
            variant="outline"
            className="border-border/50 hover:border-muted-foreground/50 hover:bg-secondary/50"
          >
            임시 저장
          </Button>
          <Button 
            type="submit" 
            disabled={loading}
            className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-gold font-semibold px-8"
          >
            {loading ? '저장 중...' : '저장 & 완료'}
          </Button>
        </div>
      </form>
    </div>
  );
});

MeasurementForm.displayName = 'MeasurementForm';

export default MeasurementForm;
