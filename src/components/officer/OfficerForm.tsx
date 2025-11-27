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
import { User, Building2, Phone, Calendar, Hash } from 'lucide-react';

const officerSchema = z.object({
  name: z.string().min(1, '이름을 입력해주세요').max(50),
  rank: z.string().min(1, '계급을 선택해주세요'),
  gender: z.enum(['M', 'F'], { required_error: '성별을 선택해주세요' }),
  stationId: z.number().min(1, '경찰서를 선택해주세요'),
  department: z.string().max(100).optional(),
  phone: z.string().max(20).optional(),
  birthDate: z.string().optional(),
  externalKey: z.string().max(50).optional(),
});

type OfficerFormData = z.infer<typeof officerSchema>;

interface OfficerFormProps {
  stations: Array<{ id: number; name: string }>;
  ranks: Array<{ code: string; name: string }>;
  onSuccess?: () => void;
  onCancel?: () => void;
  initialData?: Partial<OfficerFormData>;
}

/**
 * 경찰 등록/수정 폼 (레거시 스타일)
 */
export default function OfficerForm({
  stations,
  ranks,
  onSuccess,
  onCancel,
  initialData,
}: OfficerFormProps) {
  const [loading, setLoading] = useState(false);
  const [selectedStationId, setSelectedStationId] = useState<string>(
    initialData?.stationId?.toString() || ''
  );
  const [selectedRank, setSelectedRank] = useState<string>(initialData?.rank || '');
  const [selectedGender, setSelectedGender] = useState<string>(initialData?.gender || '');

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<OfficerFormData>({
    resolver: zodResolver(officerSchema),
    defaultValues: initialData,
  });

  const onSubmit = async (data: OfficerFormData) => {
    setLoading(true);
    try {
      // TODO: API 호출
      await new Promise((resolve) => setTimeout(resolve, 500));
      
      toast.success(`경찰 인원이 ${initialData ? '수정' : '등록'}되었습니다.`);
      onSuccess?.();
    } catch (error) {
      toast.error('경찰 등록 중 오류가 발생했습니다.');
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
            <User className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground">
              경찰 인원 {initialData ? '수정' : '등록'}
            </h3>
            <p className="text-xs text-muted-foreground">경찰 인원 정보를 입력하세요</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* 기본 정보 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-xs text-muted-foreground">
                이름 *
              </Label>
              <Input
                id="name"
                {...register('name')}
                placeholder="이름 입력"
                className="input-gold-focus"
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="rank" className="text-xs text-muted-foreground">
                계급 *
              </Label>
              <Select
                value={selectedRank}
                onValueChange={(value) => {
                  setSelectedRank(value);
                  setValue('rank', value);
                }}
              >
                <SelectTrigger id="rank" className="input-gold-focus">
                  <SelectValue placeholder="계급 선택" />
                </SelectTrigger>
                <SelectContent>
                  {ranks.map((rank) => (
                    <SelectItem key={rank.code} value={rank.code}>
                      {rank.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.rank && (
                <p className="text-sm text-destructive">{errors.rank.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="gender" className="text-xs text-muted-foreground">
                성별 *
              </Label>
              <Select
                value={selectedGender}
                onValueChange={(value) => {
                  setSelectedGender(value);
                  setValue('gender', value as 'M' | 'F');
                }}
              >
                <SelectTrigger id="gender" className="input-gold-focus">
                  <SelectValue placeholder="성별 선택" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="M">남</SelectItem>
                  <SelectItem value="F">여</SelectItem>
                </SelectContent>
              </Select>
              {errors.gender && (
                <p className="text-sm text-destructive">{errors.gender.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="birthDate" className="text-xs text-muted-foreground">
                생년월일
              </Label>
              <Input
                id="birthDate"
                type="date"
                {...register('birthDate')}
                className="input-gold-focus font-mono"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="stationId" className="text-xs text-muted-foreground">
                경찰서 *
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
            <div className="space-y-2">
              <Label htmlFor="department" className="text-xs text-muted-foreground">
                부서
              </Label>
              <Input
                id="department"
                {...register('department')}
                placeholder="예: 생활안전과"
                className="input-gold-focus"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-xs text-muted-foreground">
                연락처
              </Label>
              <Input
                id="phone"
                {...register('phone')}
                placeholder="010-1234-5678"
                className="input-gold-focus"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="externalKey" className="text-xs text-muted-foreground">
                외부 키 (MemberNo)
              </Label>
              <Input
                id="externalKey"
                {...register('externalKey')}
                placeholder="레거시 시스템 키"
                className="input-gold-focus font-mono"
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

