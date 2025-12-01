// @ts-nocheck
import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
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
import { Search, Package, Plus, FileText, Calendar, Ruler } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import OrderForm from '@/components/order/OrderForm';
import {
  legacySamples,
  getLegacyTopOrderDetails,
  findLegacyOrderDetailsByMember,
  getLegacyOfficerByUserId,
} from '@/services/legacyDataAdapters';
import { inchToCm } from '@/utils/unitConverter';
import type { LegacyOrderMasterRecord, LegacyOrderDetailRecord } from '@/types/legacy';

/**
 * 발주 관리 페이지 (레거시 데이터 기반)
 * smJepumOrderMaster, smJepumOrderDetail 데이터 활용
 */
export default function OrderManagement() {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<LegacyOrderMasterRecord | null>(null);
  const [orderDetails, setOrderDetails] = useState<LegacyOrderDetailRecord[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [orders, setOrders] = useState(legacySamples.smJepumOrderMaster);

  const handleOrderFormSuccess = () => {
    setIsFormOpen(false);
    // TODO: 목록 갱신 (API 호출 후)
    toast.success('발주가 등록되었습니다.');
  };

  const handleOrderClick = (order: LegacyOrderMasterRecord) => {
    setSelectedOrder(order);
    const details = findLegacyOrderDetailsByMember(order.MemberNo);
    setOrderDetails(details);
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.MemberNo.includes(searchKeyword) ||
      order.Name.includes(searchKeyword) ||
      order.Kung.includes(searchKeyword) ||
      order.Base.includes(searchKeyword);
    return matchesSearch;
  });

  const topOrderItems = getLegacyTopOrderDetails(5);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/30 bg-card/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="hover:opacity-80 transition-opacity flex items-center gap-3">
              <img src="/logo.svg" alt="로고" className="h-10 w-10" />
              <div>
                <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                  <Package className="h-6 w-6 text-primary" />
                  발주 관리
                </h1>
                <p className="text-sm text-muted-foreground">제복 발주 현황 및 관리</p>
              </div>
            </Link>
            <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-gold">
                  <Plus className="h-4 w-4 mr-2" />
                  발주 등록
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>발주 등록</DialogTitle>
                </DialogHeader>
                <OrderForm
                  onSuccess={handleOrderFormSuccess}
                  onCancel={() => setIsFormOpen(false)}
                />
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 발주 목록 */}
          <div className="lg:col-span-2 space-y-4">
            <Card className="glass-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-foreground">발주 목록</h3>
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="인원명, 경찰서, MemberNo 검색..."
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    className="pl-9 input-gold-focus"
                  />
                </div>
              </div>

              <div className="border border-border/30 rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-secondary/30">
                      <TableHead className="w-[80px] text-xs">발주번호</TableHead>
                      <TableHead className="w-[100px] text-xs">인원명</TableHead>
                      <TableHead className="w-[120px] text-xs">경찰서</TableHead>
                      <TableHead className="w-[100px] text-xs">부서</TableHead>
                      <TableHead className="w-[80px] text-xs">계급</TableHead>
                      <TableHead className="w-[100px] text-xs">접수일</TableHead>
                      <TableHead className="text-xs">주소</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredOrders.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                          발주 내역이 없습니다.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredOrders.slice(0, 20).map((order, idx) => (
                        <TableRow
                          key={idx}
                          className="hover:bg-secondary/20 cursor-pointer"
                          onClick={() => handleOrderClick(order)}
                        >
                          <TableCell className="font-mono text-xs">
                            {order.BillYear}-{order.BillSerNo}
                          </TableCell>
                          <TableCell className="text-sm font-medium">{order.Name}</TableCell>
                          <TableCell className="text-xs">{order.Kung}</TableCell>
                          <TableCell className="text-xs">{order.Base}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs">
                              {order.Rank}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-mono text-xs">
                            {order.AccDate}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground truncate max-w-[200px]">
                            {order.Juso || '—'}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </Card>
          </div>

          {/* 우측 패널: 상세 정보 및 통계 */}
          <div className="space-y-4">
            {/* 선택된 발주 상세 */}
            {selectedOrder && (
              <Card className="glass-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    발주 상세
                  </h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedOrder(null)}
                  >
                    닫기
                  </Button>
                </div>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">발주번호</p>
                    <p className="font-mono font-semibold">
                      {selectedOrder.BillYear}-{selectedOrder.BillSerNo}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">인원명</p>
                    <p className="font-semibold">{selectedOrder.Name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">MemberNo</p>
                    <p className="font-mono text-xs">{selectedOrder.MemberNo}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">경찰서</p>
                    <p>{selectedOrder.Kung}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">부서</p>
                    <p>{selectedOrder.Base}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">계급</p>
                    <p>{selectedOrder.Rank}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">접수일</p>
                    <p className="font-mono">{selectedOrder.AccDate}</p>
                  </div>
                  
                  {/* 체촌 치수 정보 (발주 마스터에 직접 포함된 경우) */}
                  {(selectedOrder.WonMok || selectedOrder.GaSeum || selectedOrder.EoKae || selectedOrder.HeoRi || selectedOrder.Hip) && (
                    <div className="pt-3 border-t border-border/30">
                      <div className="flex items-center gap-2 mb-3">
                        <Ruler className="h-4 w-4 text-primary" />
                        <p className="text-sm font-semibold text-foreground">체촌 치수 (발주 마스터)</p>
                      </div>
                      <div className="grid grid-cols-3 gap-3 text-sm">
                        {selectedOrder.WonMok && (
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">목둘레</p>
                            <p className="font-semibold">
                              {inchToCm(selectedOrder.WonMok)?.toFixed(1)} cm
                              <span className="text-xs text-muted-foreground ml-1">
                                ({selectedOrder.WonMok} 인치)
                              </span>
                            </p>
                          </div>
                        )}
                        {selectedOrder.GaSeum && (
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">가슴둘레</p>
                            <p className="font-semibold">
                              {inchToCm(selectedOrder.GaSeum)?.toFixed(1)} cm
                              <span className="text-xs text-muted-foreground ml-1">
                                ({selectedOrder.GaSeum} 인치)
                              </span>
                            </p>
                          </div>
                        )}
                        {selectedOrder.EoKae && (
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">어깨너비</p>
                            <p className="font-semibold">
                              {inchToCm(selectedOrder.EoKae)?.toFixed(1)} cm
                              <span className="text-xs text-muted-foreground ml-1">
                                ({selectedOrder.EoKae} 인치)
                              </span>
                            </p>
                          </div>
                        )}
                        {selectedOrder.SoMae && (
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">소매길이</p>
                            <p className="font-semibold">
                              {inchToCm(selectedOrder.SoMae)?.toFixed(1)} cm
                              <span className="text-xs text-muted-foreground ml-1">
                                ({selectedOrder.SoMae} 인치)
                              </span>
                            </p>
                          </div>
                        )}
                        {selectedOrder.HeoRi && (
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">허리둘레</p>
                            <p className="font-semibold">
                              {inchToCm(selectedOrder.HeoRi)?.toFixed(1)} cm
                              <span className="text-xs text-muted-foreground ml-1">
                                ({selectedOrder.HeoRi} 인치)
                              </span>
                            </p>
                          </div>
                        )}
                        {selectedOrder.Hip && (
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">엉덩이둘레</p>
                            <p className="font-semibold">
                              {inchToCm(selectedOrder.Hip)?.toFixed(1)} cm
                              <span className="text-xs text-muted-foreground ml-1">
                                ({selectedOrder.Hip} 인치)
                              </span>
                            </p>
                          </div>
                        )}
                        {selectedOrder.GiJang && (
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">기장</p>
                            <p className="font-semibold">
                              {inchToCm(selectedOrder.GiJang)?.toFixed(1)} cm
                              <span className="text-xs text-muted-foreground ml-1">
                                ({selectedOrder.GiJang} 인치)
                              </span>
                            </p>
                          </div>
                        )}
                        {selectedOrder.ChongJang && (
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">총장</p>
                            <p className="font-semibold">
                              {inchToCm(selectedOrder.ChongJang)?.toFixed(1)} cm
                              <span className="text-xs text-muted-foreground ml-1">
                                ({selectedOrder.ChongJang} 인치)
                              </span>
                            </p>
                          </div>
                        )}
                        {selectedOrder.SeongHaMok && (
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">성하목</p>
                            <p className="font-semibold">
                              {inchToCm(selectedOrder.SeongHaMok)?.toFixed(1)} cm
                              <span className="text-xs text-muted-foreground ml-1">
                                ({selectedOrder.SeongHaMok} 인치)
                              </span>
                            </p>
                          </div>
                        )}
                        {selectedOrder.ChiMa && (
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">치마</p>
                            <p className="font-semibold">
                              {inchToCm(selectedOrder.ChiMa)?.toFixed(1)} cm
                              <span className="text-xs text-muted-foreground ml-1">
                                ({selectedOrder.ChiMa} 인치)
                              </span>
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {/* 체촌 치수 정보 (poPolSize에서 검색) */}
                  {!selectedOrder.WonMok && !selectedOrder.GaSeum && selectedOrder.MemberNo && (
                    <div className="pt-3 border-t border-border/30">
                      <div className="flex items-center gap-2 mb-3">
                        <Ruler className="h-4 w-4 text-primary" />
                        <p className="text-sm font-semibold text-foreground">체촌 치수</p>
                      </div>
                      {(() => {
                        // MemberNo에서 UserID 추출 시도
                        const memberNo = selectedOrder.MemberNo.replace(/'/g, '');
                        const possibleUserIds = legacySamples.poPolSize.filter(
                          (s) => s.YEARAB && s.SERNO && `${s.YEARAB}${s.SERNO.padStart(6, '0')}` === memberNo
                        );
                        
                        if (possibleUserIds.length > 0) {
                          const sizeRecord = possibleUserIds[0];
                          return (
                            <div className="grid grid-cols-3 gap-3 text-sm">
                              {sizeRecord.WonMOK && (
                                <div>
                                  <p className="text-xs text-muted-foreground mb-1">목둘레</p>
                                  <p className="font-semibold">
                                    {inchToCm(sizeRecord.WonMOK)?.toFixed(1)} cm
                                    <span className="text-xs text-muted-foreground ml-1">
                                      ({sizeRecord.WonMOK} 인치)
                                    </span>
                                  </p>
                                </div>
                              )}
                              {sizeRecord.GaSeum && (
                                <div>
                                  <p className="text-xs text-muted-foreground mb-1">가슴둘레</p>
                                  <p className="font-semibold">
                                    {inchToCm(sizeRecord.GaSeum)?.toFixed(1)} cm
                                    <span className="text-xs text-muted-foreground ml-1">
                                      ({sizeRecord.GaSeum} 인치)
                                    </span>
                                  </p>
                                </div>
                              )}
                              {sizeRecord.EoKae && (
                                <div>
                                  <p className="text-xs text-muted-foreground mb-1">어깨너비</p>
                                  <p className="font-semibold">
                                    {inchToCm(sizeRecord.EoKae)?.toFixed(1)} cm
                                    <span className="text-xs text-muted-foreground ml-1">
                                      ({sizeRecord.EoKae} 인치)
                                    </span>
                                  </p>
                                </div>
                              )}
                              {sizeRecord.SoMae && (
                                <div>
                                  <p className="text-xs text-muted-foreground mb-1">소매길이</p>
                                  <p className="font-semibold">
                                    {inchToCm(sizeRecord.SoMae)?.toFixed(1)} cm
                                    <span className="text-xs text-muted-foreground ml-1">
                                      ({sizeRecord.SoMae} 인치)
                                    </span>
                                  </p>
                                </div>
                              )}
                              {sizeRecord.HeoRi && (
                                <div>
                                  <p className="text-xs text-muted-foreground mb-1">허리둘레</p>
                                  <p className="font-semibold">
                                    {inchToCm(sizeRecord.HeoRi)?.toFixed(1)} cm
                                    <span className="text-xs text-muted-foreground ml-1">
                                      ({sizeRecord.HeoRi} 인치)
                                    </span>
                                  </p>
                                </div>
                              )}
                              {sizeRecord.HIP && (
                                <div>
                                  <p className="text-xs text-muted-foreground mb-1">엉덩이둘레</p>
                                  <p className="font-semibold">
                                    {inchToCm(sizeRecord.HIP)?.toFixed(1)} cm
                                    <span className="text-xs text-muted-foreground ml-1">
                                      ({sizeRecord.HIP} 인치)
                                    </span>
                                  </p>
                                </div>
                              )}
                              {sizeRecord.GiJang && (
                                <div>
                                  <p className="text-xs text-muted-foreground mb-1">기장</p>
                                  <p className="font-semibold">
                                    {inchToCm(sizeRecord.GiJang)?.toFixed(1)} cm
                                    <span className="text-xs text-muted-foreground ml-1">
                                      ({sizeRecord.GiJang} 인치)
                                    </span>
                                  </p>
                                </div>
                              )}
                              {sizeRecord.ChongJang && (
                                <div>
                                  <p className="text-xs text-muted-foreground mb-1">총장</p>
                                  <p className="font-semibold">
                                    {inchToCm(sizeRecord.ChongJang)?.toFixed(1)} cm
                                    <span className="text-xs text-muted-foreground ml-1">
                                      ({sizeRecord.ChongJang} 인치)
                                    </span>
                                  </p>
                                </div>
                              )}
                            </div>
                          );
                        }
                        
                        // MemberNo로 직접 검색
                        const byMemberNo = legacySamples.poPolSize.find(
                          (s) => s.UserID === selectedOrder.MemberNo || 
                                 s.UserID?.includes(selectedOrder.MemberNo.replace(/'/g, ''))
                        );
                        
                        if (byMemberNo) {
                          return (
                            <div className="grid grid-cols-3 gap-3 text-sm">
                              {byMemberNo.WonMOK && (
                                <div>
                                  <p className="text-xs text-muted-foreground mb-1">목둘레</p>
                                  <p className="font-semibold">
                                    {inchToCm(byMemberNo.WonMOK)?.toFixed(1)} cm
                                    <span className="text-xs text-muted-foreground ml-1">
                                      ({byMemberNo.WonMOK} 인치)
                                    </span>
                                  </p>
                                </div>
                              )}
                              {byMemberNo.GaSeum && (
                                <div>
                                  <p className="text-xs text-muted-foreground mb-1">가슴둘레</p>
                                  <p className="font-semibold">
                                    {inchToCm(byMemberNo.GaSeum)?.toFixed(1)} cm
                                    <span className="text-xs text-muted-foreground ml-1">
                                      ({byMemberNo.GaSeum} 인치)
                                    </span>
                                  </p>
                                </div>
                              )}
                              {byMemberNo.EoKae && (
                                <div>
                                  <p className="text-xs text-muted-foreground mb-1">어깨너비</p>
                                  <p className="font-semibold">
                                    {inchToCm(byMemberNo.EoKae)?.toFixed(1)} cm
                                    <span className="text-xs text-muted-foreground ml-1">
                                      ({byMemberNo.EoKae} 인치)
                                    </span>
                                  </p>
                                </div>
                              )}
                              {byMemberNo.SoMae && (
                                <div>
                                  <p className="text-xs text-muted-foreground mb-1">소매길이</p>
                                  <p className="font-semibold">
                                    {inchToCm(byMemberNo.SoMae)?.toFixed(1)} cm
                                    <span className="text-xs text-muted-foreground ml-1">
                                      ({byMemberNo.SoMae} 인치)
                                    </span>
                                  </p>
                                </div>
                              )}
                              {byMemberNo.HeoRi && (
                                <div>
                                  <p className="text-xs text-muted-foreground mb-1">허리둘레</p>
                                  <p className="font-semibold">
                                    {inchToCm(byMemberNo.HeoRi)?.toFixed(1)} cm
                                    <span className="text-xs text-muted-foreground ml-1">
                                      ({byMemberNo.HeoRi} 인치)
                                    </span>
                                  </p>
                                </div>
                              )}
                              {byMemberNo.HIP && (
                                <div>
                                  <p className="text-xs text-muted-foreground mb-1">엉덩이둘레</p>
                                  <p className="font-semibold">
                                    {inchToCm(byMemberNo.HIP)?.toFixed(1)} cm
                                    <span className="text-xs text-muted-foreground ml-1">
                                      ({byMemberNo.HIP} 인치)
                                    </span>
                                  </p>
                                </div>
                              )}
                            </div>
                          );
                        }
                        
                        return (
                          <p className="text-sm text-muted-foreground">
                            체촌 치수 정보를 찾을 수 없습니다.
                          </p>
                        );
                      })()}
                    </div>
                  )}
                  
                  {orderDetails.length > 0 && (
                    <div className="pt-3 border-t border-border/30">
                      <p className="text-xs text-muted-foreground mb-2">발주 품목 ({orderDetails.length}건)</p>
                      <div className="space-y-1 max-h-[200px] overflow-y-auto">
                        {orderDetails.map((detail, idx) => (
                          <div key={idx} className="p-2 rounded bg-secondary/20 text-xs">
                            <p className="font-medium">{detail.AccJepumName}</p>
                            <p className="text-muted-foreground">
                              {detail.SPEC} · 수량: {detail.Qty}
                            </p>
                            {detail.Request && (
                              <p className="text-muted-foreground text-[10px] mt-1">
                                요청: {detail.Request}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* 상위 발주 품목 통계 */}
            <Card className="glass-card p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                <Package className="h-5 w-5 text-primary" />
                인기 발주 품목
              </h3>
              <div className="space-y-2">
                {topOrderItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2 rounded bg-secondary/20"
                  >
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">{item.item}</p>
                      <p className="text-xs text-muted-foreground font-mono">{item.spec}</p>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {item.count}건
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

