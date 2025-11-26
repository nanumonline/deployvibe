import { useState } from 'react';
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
import { Ruler, Weight, User } from 'lucide-react';

const measurementSchema = z.object({
  measuredAt: z.string().min(1, '체촌일자를 입력해주세요'),
  measuredBy: z.string().optional(),
  height: z.number().min(100).max(220).optional(),
  weight: z.number().min(30).max(150).optional(),
  neck: z.number().min(20).max(50).optional(),
  chest: z.number().min(60).max(150).optional(),
  waist: z.number().min(50).max(150).optional(),
  hip: z.number().min(60).max(150).optional(),
  shoulder: z.number().min(30).max(70).optional(),
  armLength: z.number().min(40).max(100).optional(),
  legLength: z.number().min(60).max(120).optional(),
  notes: z.string().optional(),
});

type MeasurementFormData = z.infer<typeof measurementSchema>;


interface MeasurementFormProps {
  officer: Officer;
  onFocusChange?: (fieldName: string | null) => void;
}

export default function MeasurementForm({ officer, onFocusChange }: MeasurementFormProps) {
  const [loading, setLoading] = useState(false);
  const [bodyMeasurements, setBodyMeasurements] = useState<BodyMeasurements>({});
  const [uniformSizes, setUniformSizes] = useState<UniformSizes>({});

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<MeasurementFormData>({
    resolver: zodResolver(measurementSchema),
    defaultValues: {
      measuredAt: new Date().toISOString().split('T')[0],
      measuredBy: '관리자',
    },
  });

  // 신체 치수 변경 감지
  const watchedHeight = watch('height');
  const watchedWeight = watch('weight');
  const watchedChest = watch('chest');
  const watchedWaist = watch('waist');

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
                  키 (cm) *
                </Label>
                <Input
                  id="height"
                  type="number"
                  step="0.1"
                  {...register('height', { valueAsNumber: true })}
                  className="input-gold-focus measurement-value"
                  placeholder="175.0"
                  onFocus={() => onFocusChange?.('height')}
                  onBlur={() => onFocusChange?.(null)}
                />
                {errors.height && (
                  <p className="text-sm text-destructive">{errors.height.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="weight" className="text-muted-foreground text-xs uppercase tracking-wide">
                  몸무게 (kg) *
                </Label>
                <Input
                  id="weight"
                  type="number"
                  step="0.1"
                  {...register('weight', { valueAsNumber: true })}
                  className="input-gold-focus measurement-value"
                  placeholder="72.0"
                  onFocus={() => onFocusChange?.('weight')}
                  onBlur={() => onFocusChange?.(null)}
                />
                {errors.weight && (
                  <p className="text-sm text-destructive">{errors.weight.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="chest" className="text-muted-foreground text-xs uppercase tracking-wide">
                  가슴둘레 (cm) *
                </Label>
                <Input
                  id="chest"
                  type="number"
                  step="0.1"
                  {...register('chest', { valueAsNumber: true })}
                  className="input-gold-focus measurement-value"
                  placeholder="100.0"
                  onFocus={() => onFocusChange?.('chest')}
                  onBlur={() => onFocusChange?.(null)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="waist" className="text-muted-foreground text-xs uppercase tracking-wide">
                  허리둘레 (cm) *
                </Label>
                <Input
                  id="waist"
                  type="number"
                  step="0.1"
                  {...register('waist', { valueAsNumber: true })}
                  className="input-gold-focus measurement-value"
                  placeholder="85.0"
                  onFocus={() => onFocusChange?.('waist')}
                  onBlur={() => onFocusChange?.(null)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="hip" className="text-muted-foreground text-xs uppercase tracking-wide">
                  엉덩이둘레 (cm)
                </Label>
                <Input
                  id="hip"
                  type="number"
                  step="0.1"
                  {...register('hip', { valueAsNumber: true })}
                  className="input-gold-focus measurement-value"
                  placeholder="98.0"
                  onFocus={() => onFocusChange?.('hip')}
                  onBlur={() => onFocusChange?.(null)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="shoulder" className="text-muted-foreground text-xs uppercase tracking-wide">
                  어깨너비 (cm)
                </Label>
                <Input
                  id="shoulder"
                  type="number"
                  step="0.1"
                  {...register('shoulder', { valueAsNumber: true })}
                  className="input-gold-focus measurement-value"
                  placeholder="48.0"
                  onFocus={() => onFocusChange?.('shoulder')}
                  onBlur={() => onFocusChange?.(null)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="armLength" className="text-muted-foreground text-xs uppercase tracking-wide">
                  팔길이 (cm)
                </Label>
                <Input
                  id="armLength"
                  type="number"
                  step="0.1"
                  {...register('armLength', { valueAsNumber: true })}
                  className="input-gold-focus measurement-value"
                  placeholder="60.0"
                  onFocus={() => onFocusChange?.('armLength')}
                  onBlur={() => onFocusChange?.(null)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="legLength" className="text-muted-foreground text-xs uppercase tracking-wide">
                  다리길이 (cm)
                </Label>
                <Input
                  id="legLength"
                  type="number"
                  step="0.1"
                  {...register('legLength', { valueAsNumber: true })}
                  className="input-gold-focus measurement-value"
                  placeholder="100.0"
                  onFocus={() => onFocusChange?.('legLength')}
                  onBlur={() => onFocusChange?.(null)}
                />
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
                return (
                  <div key={item.id} className="space-y-2">
                    <Label htmlFor={`size-${item.code}`} className="text-muted-foreground text-xs uppercase tracking-wide flex items-center justify-between">
                      <span>{item.name}</span>
                      {recommendation && (
                        <span className="text-xs text-primary font-medium px-2 py-1 bg-primary/10 rounded border border-primary/20">
                          추천: {recommendation.size}
                        </span>
                      )}
                    </Label>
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
                            {recommendation?.size === size && ' ⭐ 추천'}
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
}
