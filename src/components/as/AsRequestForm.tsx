// @ts-nocheck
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
import { Wrench, Calendar, User, Building2 } from 'lucide-react';
import type { Officer } from '@/types';

const asRequestSchema = z.object({
  type: z.enum(['REPAIR', 'DEFECT', 'SIZE_CHANGE', 'OTHER'], {
    required_error: 'AS 유형을 선택해주세요',
  }),
  requestedAt: z.string().min(1, '요청일자를 입력해주세요'),
  dueDate: z.string().optional(),
  channel: z.enum(['PHONE', 'VISIT', 'ONLINE']).optional(),
  summary: z.string().min(1, '요약을 입력해주세요').max(300),
  details: z.string().max(1000).optional(),
  callLog: z.string().max(500).optional(),
});

type AsRequestFormData = z.infer<typeof asRequestSchema>;

interface AsRequestFormProps {
  officer: Officer;
  onSuccess?: () => void;
  onCancel?: () => void;
}

/**
 * AS 등록 폼 (레거시 AS등록.jpg 스타일)
 */
export default function AsRequestForm({ officer, onSuccess, onCancel }: AsRequestFormProps) {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<AsRequestFormData>({
    resolver: zodResolver(asRequestSchema),
    defaultValues: {
      requestedAt: new Date().toISOString().split('T')[0],
      channel: 'PHONE',
    },
  });

  const onSubmit = async (data: AsRequestFormData) => {
    setLoading(true);
    try {
      // TODO: API 호출
      await new Promise((resolve) => setTimeout(resolve, 500));
      
      toast.success(`AS 요청이 접수되었습니다. (${officer.name})`);
      onSuccess?.(data);
    } catch (error) {
      toast.error('AS 접수 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="glass-card p-6 max-w-2xl mx-auto">
      <div className="space-y-6">
        {/* 헤더 */}
        <div className="flex items-center gap-3 pb-4 border-b border-border/30">
          <div className="p-2 rounded-lg bg-primary/10 border border-primary/30">
            <Wrench className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground">AS 요청 등록</h3>
            <p className="text-xs text-muted-foreground">경찰복 수선/교체/불량 처리</p>
          </div>
        </div>

        {/* 인원 정보 */}
        <div className="grid grid-cols-2 gap-4 p-4 rounded-lg bg-secondary/20 border border-border/30">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">인원명</p>
              <p className="text-sm font-semibold text-foreground">{officer.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">경찰서</p>
              <p className="text-sm font-semibold text-foreground">{officer.stationName}</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* AS 유형 */}
          <div className="space-y-2">
            <Label htmlFor="type" className="text-muted-foreground text-xs uppercase tracking-wide">
              AS 유형 *
            </Label>
            <Select
              onValueChange={(value) => setValue('type', value as AsRequestFormData['type'])}
            >
              <SelectTrigger id="type" className="input-gold-focus">
                <SelectValue placeholder="AS 유형 선택" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="REPAIR">수선 (REPAIR)</SelectItem>
                <SelectItem value="DEFECT">불량 (DEFECT)</SelectItem>
                <SelectItem value="SIZE_CHANGE">사이즈 변경 (SIZE_CHANGE)</SelectItem>
                <SelectItem value="OTHER">기타 (OTHER)</SelectItem>
              </SelectContent>
            </Select>
            {errors.type && (
              <p className="text-sm text-destructive">{errors.type.message}</p>
            )}
          </div>

          {/* 요청일자 / 납기일 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="requestedAt" className="text-muted-foreground text-xs uppercase tracking-wide">
                요청일자 *
              </Label>
              <Input
                id="requestedAt"
                type="date"
                {...register('requestedAt')}
                className="input-gold-focus font-mono"
              />
              {errors.requestedAt && (
                <p className="text-sm text-destructive">{errors.requestedAt.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="dueDate" className="text-muted-foreground text-xs uppercase tracking-wide">
                납기일
              </Label>
              <Input
                id="dueDate"
                type="date"
                {...register('dueDate')}
                className="input-gold-focus font-mono"
              />
            </div>
          </div>

          {/* 접수 경로 */}
          <div className="space-y-2">
            <Label htmlFor="channel" className="text-muted-foreground text-xs uppercase tracking-wide">
              접수 경로
            </Label>
            <Select
              onValueChange={(value) => setValue('channel', value as AsRequestFormData['channel'])}
              defaultValue="PHONE"
            >
              <SelectTrigger id="channel" className="input-gold-focus">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PHONE">전화</SelectItem>
                <SelectItem value="VISIT">방문</SelectItem>
                <SelectItem value="ONLINE">온라인</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 요약 */}
          <div className="space-y-2">
            <Label htmlFor="summary" className="text-muted-foreground text-xs uppercase tracking-wide">
              요약 *
            </Label>
            <Input
              id="summary"
              {...register('summary')}
              placeholder="예: 동계 상의 소매 수선"
              className="input-gold-focus"
            />
            {errors.summary && (
              <p className="text-sm text-destructive">{errors.summary.message}</p>
            )}
          </div>

          {/* 상세 내용 */}
          <div className="space-y-2">
            <Label htmlFor="details" className="text-muted-foreground text-xs uppercase tracking-wide">
              상세 내용
            </Label>
            <Textarea
              id="details"
              {...register('details')}
              placeholder="AS 요청 상세 내용을 입력하세요..."
              className="input-gold-focus min-h-[100px]"
              rows={4}
            />
          </div>

          {/* 통화 기록 */}
          <div className="space-y-2">
            <Label htmlFor="callLog" className="text-muted-foreground text-xs uppercase tracking-wide">
              통화 기록
            </Label>
            <Textarea
              id="callLog"
              {...register('callLog')}
              placeholder="전화 통화 내용을 기록하세요..."
              className="input-gold-focus min-h-[80px]"
              rows={3}
            />
          </div>

          {/* 액션 버튼 */}
          <div className="flex justify-end gap-3 pt-4 border-t border-border/30">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              className="border-border/50 hover:border-muted-foreground/50"
            >
              취소
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-gold font-semibold px-8"
            >
              {loading ? '접수 중...' : '접수'}
            </Button>
          </div>
        </form>
      </div>
    </Card>
  );
}

