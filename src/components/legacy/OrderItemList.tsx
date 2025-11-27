import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Package, Plus, Trash2 } from 'lucide-react';
import { getLegacyJepumByUserId, legacySamples } from '@/services/legacyDataAdapters';
import { toast } from 'sonner';
import type { LegacyPoPolJepumRecord } from '@/types/legacy';

export interface OrderItem {
  id: number;
  jepumCode: string;
  jepumName: string;
  qty: number;
  option1: string;
  option2: string;
  option3: string;
}

interface OrderItemListProps {
  userId?: string;
  items: OrderItem[];
  onItemsChange: (items: OrderItem[]) => void;
}

/**
 * 신청품목 리스트 컴포넌트 (레거시 스타일)
 */
export default function OrderItemList({ userId, items, onItemsChange }: OrderItemListProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedJepumCode, setSelectedJepumCode] = useState('');
  const [qty, setQty] = useState('1');
  const [option1, setOption1] = useState('');
  const [option2, setOption2] = useState('');
  const [option3, setOption3] = useState('');

  const availableJepumCodes = Array.from(
    new Set(legacySamples.poPolJepum.map((j) => j.JepumCode))
  ).sort();

  const getJepumName = (code: string): string => {
    const names: Record<string, string> = {
      '2111': '파카내피(남)',
      '2128': '파카내피(남)',
      '2211': '동점퍼깃털(여)',
      '2228': '동점퍼깃털(여)',
      '2131': '동정복 상의(남)',
      '2231': '동정복 상의(여)',
      '2141': '하의(남)',
      '2241': '하의(여)',
    };
    return names[code] || `제품코드 ${code}`;
  };

  // 레거시 데이터에서 기존 발주 품목 불러오기
  const loadLegacyItems = () => {
    if (userId) {
      const jepumRecords = getLegacyJepumByUserId(userId);
      const loadedItems: OrderItem[] = jepumRecords.map((j, idx) => ({
        id: idx + 1,
        jepumCode: j.JepumCode,
        jepumName: getJepumName(j.JepumCode),
        qty: parseInt(j.SujuQty) || 1,
        option1: j.Option1,
        option2: j.Option2,
        option3: j.Option3,
      }));
      onItemsChange(loadedItems);
      toast.success(`${loadedItems.length}개 품목을 불러왔습니다.`);
    }
  };

  const handleAddItem = () => {
    if (!selectedJepumCode) {
      toast.error('제품 코드를 선택해주세요');
      return;
    }

    const newItem: OrderItem = {
      id: items.length > 0 ? Math.max(...items.map((i) => i.id)) + 1 : 1,
      jepumCode: selectedJepumCode,
      jepumName: getJepumName(selectedJepumCode),
      qty: parseInt(qty) || 1,
      option1,
      option2,
      option3,
    };

    onItemsChange([...items, newItem]);
    setIsAddDialogOpen(false);
    setSelectedJepumCode('');
    setQty('1');
    setOption1('');
    setOption2('');
    setOption3('');
    toast.success('품목이 추가되었습니다.');
  };

  const handleRemoveItem = (id: number) => {
    onItemsChange(items.filter((item) => item.id !== id));
    toast.success('품목이 삭제되었습니다.');
  };

  return (
    <Card className="glass-card p-4 border-2 border-border/50">
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-border/30">
        <div className="flex items-center gap-2">
          <Package className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">신청품목</h3>
        </div>
        <div className="flex gap-2">
          {userId && (
            <Button
              variant="outline"
              size="sm"
              onClick={loadLegacyItems}
              className="h-7 text-xs"
            >
              기존 불러오기
            </Button>
          )}
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="h-7 text-xs bg-primary text-primary-foreground">
                <Plus className="h-3 w-3 mr-1" />
                추가
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle className="text-sm">품목 추가</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <div className="space-y-1">
                  <Label className="text-xs">제품 코드</Label>
                  <Select value={selectedJepumCode} onValueChange={setSelectedJepumCode}>
                    <SelectTrigger className="h-8 text-sm">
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
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">수량</Label>
                  <Input
                    type="number"
                    value={qty}
                    onChange={(e) => setQty(e.target.value)}
                    className="h-8 text-sm"
                    min="1"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <Label className="text-xs">옵션1</Label>
                    <Input
                      value={option1}
                      onChange={(e) => setOption1(e.target.value)}
                      className="h-8 text-sm"
                      placeholder="옵션1"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">옵션2</Label>
                    <Input
                      value={option2}
                      onChange={(e) => setOption2(e.target.value)}
                      className="h-8 text-sm"
                      placeholder="옵션2"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">옵션3</Label>
                    <Input
                      value={option3}
                      onChange={(e) => setOption3(e.target.value)}
                      className="h-8 text-sm"
                      placeholder="옵션3"
                    />
                  </div>
                </div>
                <Button onClick={handleAddItem} className="w-full">
                  추가
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* 품목 테이블 */}
      <div className="border border-border/30 rounded overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-secondary/30">
              <TableHead className="w-[40px] text-xs font-semibold p-2">No</TableHead>
              <TableHead className="text-xs font-semibold p-2">품명</TableHead>
              <TableHead className="w-[60px] text-xs font-semibold p-2">수량</TableHead>
              <TableHead className="w-[70px] text-xs font-semibold p-2">옵션1</TableHead>
              <TableHead className="w-[70px] text-xs font-semibold p-2">옵션2</TableHead>
              <TableHead className="w-[70px] text-xs font-semibold p-2">옵션3</TableHead>
              <TableHead className="w-[50px] text-xs font-semibold p-2">액션</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-4 text-xs text-muted-foreground">
                  신청 품목이 없습니다. 추가 버튼을 클릭하여 품목을 추가하세요.
                </TableCell>
              </TableRow>
            ) : (
              items.map((item, idx) => (
                <TableRow key={item.id}>
                  <TableCell className="text-xs p-2 font-mono">{idx + 1}</TableCell>
                  <TableCell className="text-xs p-2">
                    <div>
                      <p className="font-semibold">{item.jepumName}</p>
                      <p className="text-muted-foreground font-mono text-[10px]">{item.jepumCode}</p>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs p-2 font-mono">{item.qty}</TableCell>
                  <TableCell className="text-xs p-2">{item.option1 || '—'}</TableCell>
                  <TableCell className="text-xs p-2">{item.option2 || '—'}</TableCell>
                  <TableCell className="text-xs p-2">{item.option3 || '—'}</TableCell>
                  <TableCell className="p-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveItem(item.id)}
                      className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}

