import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Building2, MapPin, Phone, User } from 'lucide-react';

const stationSchema = z.object({
  name: z.string().min(1, '경찰서명을 입력해주세요').max(100),
  code: z.string().min(1, '경찰서 코드를 입력해주세요').max(20),
  region: z.string().max(50).optional(),
  contactName: z.string().max(50).optional(),
  contactPhone: z.string().max(20).optional(),
  address: z.string().max(200).optional(),
});

type StationFormData = z.infer<typeof stationSchema>;

interface StationFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
  initialData?: Partial<StationFormData>;
}

/**
 * 경찰서 등록/수정 폼 (레거시 스타일)
 */
export default function StationForm({ onSuccess, onCancel, initialData }: StationFormProps) {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<StationFormData>({
    resolver: zodResolver(stationSchema),
    defaultValues: initialData,
  });

  const onSubmit = async (data: StationFormData) => {
    setLoading(true);
    try {
      // TODO: API 호출
      await new Promise((resolve) => setTimeout(resolve, 500));
      
      toast.success(`경찰서가 ${initialData ? '수정' : '등록'}되었습니다.`);
      onSuccess?.();
    } catch (error) {
      toast.error('경찰서 등록 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="glass-card p-6 border-2 border-border/50">
      <div className="space-y-6">
        {/* 헤더 */}
        <div className="flex items-center gap-3 pb-4 border-b border-border/30">
          <div className="p-2 rounded-lg bg-primary/10 border border-primary/30">
            <Building2 className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground">
              경찰서 {initialData ? '수정' : '등록'}
            </h3>
            <p className="text-xs text-muted-foreground">경찰서 정보를 입력하세요</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* 기본 정보 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-xs text-muted-foreground">
                경찰서명 *
              </Label>
              <Input
                id="name"
                {...register('name')}
                placeholder="예: 서울중부경찰서"
                className="input-gold-focus"
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="code" className="text-xs text-muted-foreground">
                경찰서 코드 *
              </Label>
              <Input
                id="code"
                {...register('code')}
                placeholder="예: SJB001"
                className="input-gold-focus font-mono"
              />
              {errors.code && (
                <p className="text-sm text-destructive">{errors.code.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="region" className="text-xs text-muted-foreground">
                지역
              </Label>
              <Input
                id="region"
                {...register('region')}
                placeholder="예: 서울"
                className="input-gold-focus"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address" className="text-xs text-muted-foreground">
                주소
              </Label>
              <Input
                id="address"
                {...register('address')}
                placeholder="경찰서 주소"
                className="input-gold-focus"
              />
            </div>
          </div>

          {/* 담당자 정보 */}
          <div className="pt-2 border-t border-border/30">
            <div className="flex items-center gap-2 mb-3">
              <User className="h-4 w-4 text-muted-foreground" />
              <Label className="text-sm font-semibold text-foreground">담당자 정보</Label>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="contactName" className="text-xs text-muted-foreground">
                  담당자명
                </Label>
                <Input
                  id="contactName"
                  {...register('contactName')}
                  placeholder="담당자 이름"
                  className="input-gold-focus"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactPhone" className="text-xs text-muted-foreground">
                  연락처
                </Label>
                <Input
                  id="contactPhone"
                  {...register('contactPhone')}
                  placeholder="02-123-4567"
                  className="input-gold-focus"
                />
              </div>
            </div>
          </div>

          {/* 액션 버튼 */}
          <div className="flex justify-end gap-3 pt-4 border-t border-border/30">
            {onCancel && (
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                className="border-border/50 hover:border-muted-foreground/50"
              >
                취소
              </Button>
            )}
            <Button
              type="submit"
              disabled={loading}
              className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-gold font-semibold px-8"
            >
              {loading ? '저장 중...' : initialData ? '수정' : '등록'}
            </Button>
          </div>
        </form>
      </div>
    </Card>
  );
}

