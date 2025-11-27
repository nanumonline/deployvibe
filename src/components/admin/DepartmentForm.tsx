import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { Users, Building2 } from 'lucide-react';

const departmentSchema = z.object({
  name: z.string().min(1, '부서명을 입력해주세요').max(100),
  code: z.string().min(1, '부서 코드를 입력해주세요').max(20),
  stationId: z.number().min(1, '경찰서를 선택해주세요'),
  description: z.string().max(200).optional(),
});

type DepartmentFormData = z.infer<typeof departmentSchema>;

interface DepartmentFormProps {
  stations: Array<{ id: number; name: string }>;
  onSuccess?: () => void;
  onCancel?: () => void;
  initialData?: Partial<DepartmentFormData>;
}

/**
 * 부서 등록/수정 폼 (레거시 스타일)
 */
export default function DepartmentForm({
  stations,
  onSuccess,
  onCancel,
  initialData,
}: DepartmentFormProps) {
  const [loading, setLoading] = useState(false);
  const [selectedStationId, setSelectedStationId] = useState<string>(
    initialData?.stationId?.toString() || ''
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<DepartmentFormData>({
    resolver: zodResolver(departmentSchema),
    defaultValues: initialData,
  });

  const onSubmit = async (data: DepartmentFormData) => {
    setLoading(true);
    try {
      // TODO: API 호출
      await new Promise((resolve) => setTimeout(resolve, 500));
      
      toast.success(`부서가 ${initialData ? '수정' : '등록'}되었습니다.`);
      onSuccess?.();
    } catch (error) {
      toast.error('부서 등록 중 오류가 발생했습니다.');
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
            <Users className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground">
              부서 {initialData ? '수정' : '등록'}
            </h3>
            <p className="text-xs text-muted-foreground">부서 정보를 입력하세요</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* 기본 정보 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-xs text-muted-foreground">
                부서명 *
              </Label>
              <Input
                id="name"
                {...register('name')}
                placeholder="예: 생활안전과"
                className="input-gold-focus"
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="code" className="text-xs text-muted-foreground">
                부서 코드 *
              </Label>
              <Input
                id="code"
                {...register('code')}
                placeholder="예: PUBLIC_SAFETY"
                className="input-gold-focus font-mono"
              />
              {errors.code && (
                <p className="text-sm text-destructive">{errors.code.message}</p>
              )}
            </div>
            <div className="space-y-2 col-span-2">
              <Label htmlFor="stationId" className="text-xs text-muted-foreground">
                소속 경찰서 *
              </Label>
              <Select
                value={selectedStationId}
                onValueChange={(value) => {
                  setSelectedStationId(value);
                  setValue('stationId', parseInt(value));
                }}
              >
                <SelectTrigger id="stationId" className="input-gold-focus">
                  <SelectValue placeholder="경찰서 선택" />
                </SelectTrigger>
                <SelectContent>
                  {stations.map((station) => (
                    <SelectItem key={station.id} value={station.id.toString()}>
                      {station.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.stationId && (
                <p className="text-sm text-destructive">{errors.stationId.message}</p>
              )}
            </div>
            <div className="space-y-2 col-span-2">
              <Label htmlFor="description" className="text-xs text-muted-foreground">
                설명
              </Label>
              <Input
                id="description"
                {...register('description')}
                placeholder="부서 설명 (선택사항)"
                className="input-gold-focus"
              />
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

