import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Package, Plus, X, Trash2 } from 'lucide-react';
import {
  getLegacyOfficers,
  getLegacyJepumByUserId,
  legacySamples,
} from '@/services/legacyDataAdapters';
import type { LegacyPoPolJepumRecord } from '@/types/legacy';

const orderFormSchema = z.object({
  memberNo: z.string().min(1, '회원번호를 입력하거나 인원을 선택해주세요'),
  accDate: z.string().min(1, '접수일자를 입력해주세요'),
  accTime: z.string().min(1, '접수시간을 입력해주세요'),
  salesMan: z.string().optional(),
  accepter: z.string().optional(),
  juso: z.string().optional(),
});

type OrderFormData = z.infer<typeof orderFormSchema>;

interface OrderItem {
  accJepumCode: string;
  accJepumName: string;
  spec: string;
  option1: string;
  option2: string;
  option3: string;
  qty: number;
  request?: string;
  request2?: string;
}

/**
 * 발주 등록 폼 (레거시 데이터 기반)
 * poPolJepum 데이터 활용
 */
export default function OrderForm({ onSuccess, onCancel }: { onSuccess?: () => void; onCancel?: () => void }) {
  const [loading, setLoading] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [selectedJepumCode, setSelectedJepumCode] = useState<string>('');

  const legacyOfficers = getLegacyOfficers();
  const availableJepumCodes = Array.from(
    new Set(legacySamples.poPolJepum.map((j) => j.JepumCode))
  ).sort();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<OrderFormData>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: {
      accDate: new Date().toISOString().split('T')[0],
      accTime: new Date().toTimeString().slice(0, 5),
    },
  });

  const handleOfficerSelect = (userId: string) => {
    setSelectedUserId(userId);
    const officer = legacyOfficers.find((o) => o.UserID === userId);
    if (officer) {
      setValue('memberNo', `'${officer.YEARAB}${officer.SERNO.padStart(6, '0')}`);
      // 기존 발주 품목 불러오기
      const jepumRecords = getLegacyJepumByUserId(userId);
      const items: OrderItem[] = jepumRecords.map((j) => ({
        accJepumCode: j.JepumCode,
        accJepumName: getJepumName(j.JepumCode),
        spec: j.SPEC,
        option1: j.Option1,
        option2: j.Option2,
        option3: j.Option3,
        qty: parseInt(j.SujuQty) || 1,
      }));
      setOrderItems(items);
    }
  };

  const getJepumName = (code: string): string => {
    const names: Record<string, string> = {
      '2111': '파카내피(남)',
      '2128': '파카내피(남)',
      '2211': '동점퍼깃털(여)',
      '2228': '동점퍼깃털(여)',
    };
    return names[code] || `제품코드 ${code}`;
  };

  const addOrderItem = () => {
    if (!selectedJepumCode) {
      toast.error('제품 코드를 선택해주세요');
      return;
    }

    const jepumRecord = legacySamples.poPolJepum.find((j) => j.JepumCode === selectedJepumCode);
    if (jepumRecord) {
      const newItem: OrderItem = {
        accJepumCode: jepumRecord.JepumCode,
        accJepumName: getJepumName(jepumRecord.JepumCode),
        spec: jepumRecord.SPEC,
        option1: jepumRecord.Option1,
        option2: jepumRecord.Option2,
        option3: jepumRecord.Option3,
        qty: parseInt(jepumRecord.SujuQty) || 1,
      };
      setOrderItems([...orderItems, newItem]);
      setSelectedJepumCode('');
    }
  };

  const removeOrderItem = (index: number) => {
    setOrderItems(orderItems.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: OrderFormData) => {
    if (orderItems.length === 0) {
      toast.error('발주 품목을 최소 1개 이상 추가해주세요');
      return;
    }

    setLoading(true);
    try {
      // TODO: API 호출
      await new Promise((resolve) => setTimeout(resolve, 500));

      toast.success('발주가 등록되었습니다.');
      onSuccess?.();
    } catch (error) {
      toast.error('발주 등록 중 오류가 발생했습니다.');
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
            <Package className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground">발주 등록</h3>
            <p className="text-xs text-muted-foreground">제복 발주 정보를 입력하세요</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* 인원 선택 */}
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">인원 선택 (UserID)</Label>
            <Select value={selectedUserId} onValueChange={handleOfficerSelect}>
              <SelectTrigger className="input-gold-focus">
                <SelectValue placeholder="인원을 선택하세요" />
              </SelectTrigger>
              <SelectContent>
                {legacyOfficers.map((officer) => (
                  <SelectItem key={officer.UserID} value={officer.UserID}>
                    {officer.NAME} ({officer.RANK}) - {officer.KUNG} [{officer.UserID}]
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* 기본 정보 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="memberNo" className="text-xs text-muted-foreground">
                회원번호 (MemberNo) *
              </Label>
              <Input
                id="memberNo"
                {...register('memberNo')}
                placeholder="'2019A000013"
                className="input-gold-focus font-mono"
              />
              {errors.memberNo && (
                <p className="text-sm text-destructive">{errors.memberNo.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="accDate" className="text-xs text-muted-foreground">
                접수일자 *
              </Label>
              <Input
                id="accDate"
                type="date"
                {...register('accDate')}
                className="input-gold-focus font-mono"
              />
              {errors.accDate && (
                <p className="text-sm text-destructive">{errors.accDate.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="accTime" className="text-xs text-muted-foreground">
                접수시간 *
              </Label>
              <Input
                id="accTime"
                type="time"
                {...register('accTime')}
                className="input-gold-focus font-mono"
              />
              {errors.accTime && (
                <p className="text-sm text-destructive">{errors.accTime.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="salesMan" className="text-xs text-muted-foreground">
                영업담당
              </Label>
              <Input
                id="salesMan"
                {...register('salesMan')}
                placeholder="영업담당자명"
                className="input-gold-focus"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="accepter" className="text-xs text-muted-foreground">
                접수자
              </Label>
              <Input
                id="accepter"
                {...register('accepter')}
                placeholder="접수자명"
                className="input-gold-focus"
              />
            </div>
            <div className="space-y-2 col-span-2">
              <Label htmlFor="juso" className="text-xs text-muted-foreground">
                주소
              </Label>
              <Textarea
                id="juso"
                {...register('juso')}
                placeholder="배송 주소"
                className="input-gold-focus min-h-[60px]"
                rows={2}
              />
            </div>
          </div>

          {/* 발주 품목 추가 */}
          <div className="pt-2 border-t border-border/30">
            <div className="flex items-center justify-between mb-3">
              <Label className="text-sm font-semibold text-foreground">발주 품목</Label>
              <div className="flex gap-2">
                <Select value={selectedJepumCode} onValueChange={setSelectedJepumCode}>
                  <SelectTrigger className="w-[200px] input-gold-focus">
                    <SelectValue placeholder="제품 코드 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableJepumCodes.map((code) => (
                      <SelectItem key={code} value={code}>
                        {code} - {getJepumName(code)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button type="button" onClick={addOrderItem} size="sm">
                  <Plus className="h-4 w-4 mr-1" />
                  추가
                </Button>
              </div>
            </div>

            {orderItems.length === 0 ? (
              <div className="p-8 text-center border border-border/30 rounded-lg bg-secondary/20">
                <p className="text-sm text-muted-foreground">발주 품목을 추가해주세요</p>
              </div>
            ) : (
              <div className="space-y-2">
                {orderItems.map((item, index) => (
                  <div
                    key={index}
                    className="p-3 rounded-lg border border-border/30 bg-secondary/20 flex items-center justify-between"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className="font-mono text-xs">
                          {item.accJepumCode}
                        </Badge>
                        <span className="font-semibold text-sm">{item.accJepumName}</span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        SPEC: {item.spec} | Option1: {item.option1} | Option2: {item.option2}
                        {item.option3 && ` | Option3: ${item.option3}`} | 수량: {item.qty}
                      </div>
                      {item.request && (
                        <p className="text-xs text-muted-foreground mt-1">요청: {item.request}</p>
                      )}
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeOrderItem(index)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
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
              disabled={loading || orderItems.length === 0}
              className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-gold font-semibold px-8"
            >
              {loading ? '등록 중...' : '발주 등록'}
            </Button>
          </div>
        </form>
      </div>
    </Card>
  );
}

