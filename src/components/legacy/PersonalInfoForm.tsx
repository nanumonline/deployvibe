import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { User } from 'lucide-react';
import type { LegacyPoPolSizeRecord } from '@/types/legacy';

interface PersonalInfoFormProps {
  officer: LegacyPoPolSizeRecord | null;
  onFieldChange?: (field: string, value: string | boolean) => void;
}

/**
 * 인적사항 입력 폼 (레거시 스타일)
 */
export default function PersonalInfoForm({ officer, onFieldChange }: PersonalInfoFormProps) {
  if (!officer) {
    return (
      <Card className="glass-card p-4 border-2 border-border/50">
        <div className="flex items-center gap-2 mb-3">
          <User className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">인적사항</h3>
        </div>
        <p className="text-xs text-muted-foreground text-center py-4">
          왼쪽 목록에서 인원을 선택하세요
        </p>
      </Card>
    );
  }

  return (
    <Card className="glass-card p-4 border-2 border-border/50">
      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-border/30">
        <User className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground">인적사항</h3>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">성명</Label>
          <Input
            value={officer.NAME}
            onChange={(e) => onFieldChange?.('NAME', e.target.value)}
            className="h-8 text-sm"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">성별</Label>
          <Select
            value={officer.SEX}
            onValueChange={(value) => onFieldChange?.('SEX', value)}
          >
            <SelectTrigger className="h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="남">남</SelectItem>
              <SelectItem value="여">여</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">계급</Label>
          <Input
            value={officer.RANK}
            onChange={(e) => onFieldChange?.('RANK', e.target.value)}
            className="h-8 text-sm"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">번호</Label>
          <Input
            value={officer.SERNO}
            onChange={(e) => onFieldChange?.('SERNO', e.target.value)}
            className="h-8 text-sm font-mono"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">군번</Label>
          <Input
            placeholder="군번 입력"
            className="h-8 text-sm font-mono"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">기수</Label>
          <Input
            placeholder="기수 입력"
            className="h-8 text-sm"
          />
        </div>
        <div className="space-y-1 col-span-2">
          <div className="flex items-center gap-2">
            <Switch
              checked={officer.SideCar === 'Y' || officer.SideCar === '1'}
              onCheckedChange={(checked) => onFieldChange?.('SideCar', checked ? 'Y' : 'N')}
            />
            <Label className="text-xs">싸이카</Label>
          </div>
        </div>
        <div className="space-y-1 col-span-2">
          <Label className="text-xs text-muted-foreground">비고</Label>
          <Textarea
            value={officer.BIGO || ''}
            onChange={(e) => onFieldChange?.('BIGO', e.target.value)}
            className="min-h-[50px] text-sm"
            rows={2}
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">상의비고</Label>
          <Input
            value={officer.SangBigo || ''}
            onChange={(e) => onFieldChange?.('SangBigo', e.target.value)}
            className="h-8 text-sm"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">하의비고</Label>
          <Input
            value={officer.HaBigo || ''}
            onChange={(e) => onFieldChange?.('HaBigo', e.target.value)}
            className="h-8 text-sm"
          />
        </div>
        <div className="space-y-1 col-span-2">
          <Label className="text-xs text-muted-foreground">아이디 (UserID)</Label>
          <Input
            value={officer.UserID}
            readOnly
            className="h-8 text-sm font-mono bg-secondary/50"
          />
        </div>
      </div>
    </Card>
  );
}

