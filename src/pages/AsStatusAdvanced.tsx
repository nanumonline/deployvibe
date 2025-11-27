import { useState, useMemo, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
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
import { Wrench, Plus, Printer, Download, Calendar, List, LayoutGrid, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { mockAsRequests } from '@/services/mockAsData';
import type { AsRequest } from '@/services/mockAsData';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '@/components/ui/resizable';

/**
 * AS현황2.0 고도화 페이지
 * 레거시 AS현황2.0 이미지 기반으로 개선
 */
export default function AsStatusAdvanced() {
  const [asRequests] = useState<AsRequest[]>(mockAsRequests);
  
  // 필터 상태
  const [dateFrom, setDateFrom] = useState('2025-09-01');
  const [dateTo, setDateTo] = useState('2025-09-30');
  const [categoryFilters, setCategoryFilters] = useState<Record<string, boolean>>({
    REPAIR: false,
    REWORK: false,
    EXCHANGE: false,
    UNPAID: false,
    DESIRED_PAYMENT: true,
    ADDITIONAL_PAYMENT: false,
    FREE_PAYMENT: false,
    ADVANCE_PAYMENT: false,
    REPLACEMENT: false,
    RETURN: false,
    DEPOSIT: false,
    RENTAL: false,
  });
  const [productFilter, setProductFilter] = useState('');
  const [categoryTypeFilter, setCategoryTypeFilter] = useState('');
  const [regionFilter, setRegionFilter] = useState('');
  const [stationFilter, setStationFilter] = useState('');
  const [nameFilter, setNameFilter] = useState('');
  const [salesManagerFilter, setSalesManagerFilter] = useState('');
  const [notShippedOnly, setNotShippedOnly] = useState(true);
  
  // 정렬 상태
  const [sortField, setSortField] = useState<keyof AsRequest | ''>('');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  
  // 뷰 모드 (리스트 / 분리)
  const [viewMode, setViewMode] = useState<'list' | 'split'>('list');
  const [selectedRequest, setSelectedRequest] = useState<AsRequest | null>(null);
  
  // 페이지네이션
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  // 필터링된 데이터
  const filteredRequests = useMemo(() => {
    return asRequests.filter((req) => {
      // 접수기간 필터
      if (req.requestedAt < dateFrom || req.requestedAt > dateTo) {
        return false;
      }

      // 구분 필터 (체크박스)
      const hasActiveCategoryFilter = Object.values(categoryFilters).some(v => v);
      if (hasActiveCategoryFilter) {
        const matchesType = categoryFilters[req.type] || false;
        const matchesReceiptType = req.receiptType && categoryFilters[req.receiptType];
        if (!matchesType && !matchesReceiptType) {
          return false;
        }
      }

      // 제품 필터
      if (productFilter && req.productName && !req.productName.includes(productFilter)) {
        return false;
      }

      // 구분(타입) 필터
      if (categoryTypeFilter && req.type !== categoryTypeFilter) {
        return false;
      }

      // 지역 필터
      if (regionFilter && req.region && !req.region.includes(regionFilter)) {
        return false;
      }

      // 경찰서 필터
      if (stationFilter && !req.stationName.includes(stationFilter)) {
        return false;
      }

      // 성명 필터
      if (nameFilter && !req.officerName.includes(nameFilter)) {
        return false;
      }

      // 영업담당 필터
      if (salesManagerFilter && req.salesManager && !req.salesManager.includes(salesManagerFilter)) {
        return false;
      }

      // 미출고 필터
      if (notShippedOnly && req.shippedAt) {
        return false;
      }

      return true;
    });
  }, [
    asRequests,
    dateFrom,
    dateTo,
    categoryFilters,
    productFilter,
    categoryTypeFilter,
    regionFilter,
    stationFilter,
    nameFilter,
    salesManagerFilter,
    notShippedOnly,
  ]);

  // 정렬된 데이터
  const sortedRequests = useMemo(() => {
    if (!sortField) return filteredRequests;
    
    return [...filteredRequests].sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      if (aVal === undefined || aVal === null) return 1;
      if (bVal === undefined || bVal === null) return -1;
      const comparison = aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [filteredRequests, sortField, sortDirection]);

  // 페이지네이션 계산
  const totalPages = Math.ceil(sortedRequests.length / itemsPerPage);
  const paginatedRequests = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedRequests.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedRequests, currentPage, itemsPerPage]);

  // 페이지 변경 시 선택 해제
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    setSelectedRequest(null);
  };

  // 필터 변경 시 페이지 리셋
  useEffect(() => {
    setCurrentPage(1);
  }, [dateFrom, dateTo, categoryFilters, productFilter, categoryTypeFilter, regionFilter, stationFilter, nameFilter, salesManagerFilter, notShippedOnly, sortField, sortDirection]);

  // 분리 뷰에서 첫 항목 자동 선택
  useEffect(() => {
    if (viewMode === 'split' && sortedRequests.length > 0 && !selectedRequest) {
      setSelectedRequest(sortedRequests[0]);
    }
  }, [viewMode, sortedRequests, selectedRequest]);

  const handleSort = (field: keyof AsRequest) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleCategoryFilterChange = (key: string, checked: boolean) => {
    setCategoryFilters((prev) => ({ ...prev, [key]: checked }));
  };

  const getReceiptTypeLabel = (type?: string) => {
    const labels: Record<string, string> = {
      UNPAID: '미지급',
      DESIRED_PAYMENT: '희망지급',
      ADDITIONAL_PAYMENT: '추가지급',
      FREE_PAYMENT: '무상지급',
      ADVANCE_PAYMENT: '선지급',
      REPLACEMENT: '대체',
      RETURN: '반품',
      DEPOSIT: '입금',
      RENTAL: '대여',
    };
    return labels[type || ''] || type || '—';
  };

  const formatDate = (date?: string) => {
    if (!date) return '—';
    return date.replace(/-/g, '.').substring(0, 10);
  };

  const formatAmount = (amount?: number) => {
    if (!amount) return '—';
    return amount.toLocaleString();
  };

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
                  <Wrench className="h-6 w-6 text-primary" />
                  AS 현황 2.0
                </h1>
                <p className="text-sm text-muted-foreground">경찰복 AS 현황 관리 시스템</p>
              </div>
            </Link>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 border border-border/30 rounded">
                <Button
                  variant={viewMode === 'list' ? 'default' : 'ghost'}
                  size="sm"
                  className="h-8 px-3"
                  onClick={() => {
                    setViewMode('list');
                    setSelectedRequest(null);
                  }}
                >
                  <List className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'split' ? 'default' : 'ghost'}
                  size="sm"
                  className="h-8 px-3"
                  onClick={() => {
                    setViewMode('split');
                    if (!selectedRequest && sortedRequests.length > 0) {
                      setSelectedRequest(sortedRequests[0]);
                    }
                  }}
                >
                  <LayoutGrid className="h-4 w-4" />
                </Button>
              </div>
              <Button variant="outline" size="sm">
                <Printer className="h-4 w-4 mr-1" />
                인쇄
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-1" />
                변환
              </Button>
              <Link to="/as-legacy-input">
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-gold">
                  <Plus className="h-4 w-4 mr-2" />
                  AS 등록
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <div className="space-y-6">
          {/* 필터 영역 */}
          <Card className="glass-card p-6">
            <div className="space-y-4">
              {/* 접수기간 */}
              <div className="flex items-center gap-3">
                <Label className="text-xs font-semibold w-20">접수기간</Label>
                <div className="flex items-center gap-2">
                  <Input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="h-8 text-xs font-mono w-32"
                  />
                  <span className="text-xs text-muted-foreground">~</span>
                  <Input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="h-8 text-xs font-mono w-32"
                  />
                </div>
              </div>

              {/* 구분 체크박스 */}
              <div className="flex items-center gap-3 flex-wrap">
                <Label className="text-xs font-semibold w-20">구분</Label>
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="flex items-center gap-1">
                    <Checkbox
                      id="REPAIR"
                      checked={categoryFilters.REPAIR}
                      onCheckedChange={(checked) => handleCategoryFilterChange('REPAIR', checked as boolean)}
                    />
                    <Label htmlFor="REPAIR" className="text-xs cursor-pointer">수선</Label>
                  </div>
                  <div className="flex items-center gap-1">
                    <Checkbox
                      id="REWORK"
                      checked={categoryFilters.REWORK}
                      onCheckedChange={(checked) => handleCategoryFilterChange('REWORK', checked as boolean)}
                    />
                    <Label htmlFor="REWORK" className="text-xs cursor-pointer">재작업</Label>
                  </div>
                  <div className="flex items-center gap-1">
                    <Checkbox
                      id="EXCHANGE"
                      checked={categoryFilters.EXCHANGE}
                      onCheckedChange={(checked) => handleCategoryFilterChange('EXCHANGE', checked as boolean)}
                    />
                    <Label htmlFor="EXCHANGE" className="text-xs cursor-pointer">교환</Label>
                  </div>
                  <div className="flex items-center gap-1">
                    <Checkbox
                      id="UNPAID"
                      checked={categoryFilters.UNPAID}
                      onCheckedChange={(checked) => handleCategoryFilterChange('UNPAID', checked as boolean)}
                    />
                    <Label htmlFor="UNPAID" className="text-xs cursor-pointer">미지급</Label>
                  </div>
                  <div className="flex items-center gap-1">
                    <Checkbox
                      id="DESIRED_PAYMENT"
                      checked={categoryFilters.DESIRED_PAYMENT}
                      onCheckedChange={(checked) => handleCategoryFilterChange('DESIRED_PAYMENT', checked as boolean)}
                    />
                    <Label htmlFor="DESIRED_PAYMENT" className="text-xs cursor-pointer">희망지급</Label>
                  </div>
                  <div className="flex items-center gap-1">
                    <Checkbox
                      id="ADDITIONAL_PAYMENT"
                      checked={categoryFilters.ADDITIONAL_PAYMENT}
                      onCheckedChange={(checked) => handleCategoryFilterChange('ADDITIONAL_PAYMENT', checked as boolean)}
                    />
                    <Label htmlFor="ADDITIONAL_PAYMENT" className="text-xs cursor-pointer">추가지급</Label>
                  </div>
                  <div className="flex items-center gap-1">
                    <Checkbox
                      id="FREE_PAYMENT"
                      checked={categoryFilters.FREE_PAYMENT}
                      onCheckedChange={(checked) => handleCategoryFilterChange('FREE_PAYMENT', checked as boolean)}
                    />
                    <Label htmlFor="FREE_PAYMENT" className="text-xs cursor-pointer">무상지급</Label>
                  </div>
                  <div className="flex items-center gap-1">
                    <Checkbox
                      id="ADVANCE_PAYMENT"
                      checked={categoryFilters.ADVANCE_PAYMENT}
                      onCheckedChange={(checked) => handleCategoryFilterChange('ADVANCE_PAYMENT', checked as boolean)}
                    />
                    <Label htmlFor="ADVANCE_PAYMENT" className="text-xs cursor-pointer">선지급</Label>
                  </div>
                  <div className="flex items-center gap-1">
                    <Checkbox
                      id="REPLACEMENT"
                      checked={categoryFilters.REPLACEMENT}
                      onCheckedChange={(checked) => handleCategoryFilterChange('REPLACEMENT', checked as boolean)}
                    />
                    <Label htmlFor="REPLACEMENT" className="text-xs cursor-pointer">대체</Label>
                  </div>
                  <div className="flex items-center gap-1">
                    <Checkbox
                      id="RETURN"
                      checked={categoryFilters.RETURN}
                      onCheckedChange={(checked) => handleCategoryFilterChange('RETURN', checked as boolean)}
                    />
                    <Label htmlFor="RETURN" className="text-xs cursor-pointer">반품</Label>
                  </div>
                  <div className="flex items-center gap-1">
                    <Checkbox
                      id="DEPOSIT"
                      checked={categoryFilters.DEPOSIT}
                      onCheckedChange={(checked) => handleCategoryFilterChange('DEPOSIT', checked as boolean)}
                    />
                    <Label htmlFor="DEPOSIT" className="text-xs cursor-pointer">입금</Label>
                  </div>
                  <div className="flex items-center gap-1">
                    <Checkbox
                      id="RENTAL"
                      checked={categoryFilters.RENTAL}
                      onCheckedChange={(checked) => handleCategoryFilterChange('RENTAL', checked as boolean)}
                    />
                    <Label htmlFor="RENTAL" className="text-xs cursor-pointer">대여</Label>
                  </div>
                </div>
              </div>

              {/* 입력 필드들 */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">제품</Label>
                  <Input
                    value={productFilter}
                    onChange={(e) => setProductFilter(e.target.value)}
                    placeholder="제품명"
                    className="h-8 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">구분</Label>
                  <Select value={categoryTypeFilter || undefined} onValueChange={(value) => setCategoryTypeFilter(value || '')}>
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue placeholder="전체" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="REPAIR">수선</SelectItem>
                      <SelectItem value="REWORK">재작업</SelectItem>
                      <SelectItem value="EXCHANGE">교환</SelectItem>
                      <SelectItem value="SIZE_CHANGE">사이즈 변경</SelectItem>
                      <SelectItem value="RETURN">반품</SelectItem>
                      <SelectItem value="RENTAL">대여</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">지역</Label>
                  <Input
                    value={regionFilter}
                    onChange={(e) => setRegionFilter(e.target.value)}
                    placeholder="지역"
                    className="h-8 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">경찰서</Label>
                  <Input
                    value={stationFilter}
                    onChange={(e) => setStationFilter(e.target.value)}
                    placeholder="경찰서명"
                    className="h-8 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">성명</Label>
                  <Input
                    value={nameFilter}
                    onChange={(e) => setNameFilter(e.target.value)}
                    placeholder="인원명"
                    className="h-8 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">영업담당</Label>
                  <Input
                    value={salesManagerFilter}
                    onChange={(e) => setSalesManagerFilter(e.target.value)}
                    placeholder="영업담당자"
                    className="h-8 text-xs"
                  />
                </div>
                <div className="flex items-center gap-2 pt-6">
                  <Checkbox
                    id="notShipped"
                    checked={notShippedOnly}
                    onCheckedChange={(checked) => setNotShippedOnly(checked as boolean)}
                  />
                  <Label htmlFor="notShipped" className="text-xs cursor-pointer">미출고</Label>
                </div>
              </div>
            </div>
          </Card>

          {/* 리스트 뷰 / 분리 뷰 */}
          {viewMode === 'list' ? (
            <Card className="glass-card p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                      <Wrench className="h-5 w-5 text-primary" />
                      AS 현황 목록
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      총 {filteredRequests.length}건 (페이지 {currentPage}/{totalPages || 1})
                    </p>
                  </div>
                </div>

                <div className="border border-border/30 rounded-lg overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-secondary/30">
                        <TableHead className="w-[50px] text-xs font-semibold text-center">NO</TableHead>
                        <TableHead
                          className="w-[100px] text-xs font-semibold cursor-pointer hover:bg-secondary/50"
                          onClick={() => handleSort('stationName')}
                        >
                          경찰서 {sortField === 'stationName' && (sortDirection === 'asc' ? '↑' : '↓')}
                        </TableHead>
                        <TableHead className="w-[100px] text-xs font-semibold">부서</TableHead>
                        <TableHead
                          className="w-[80px] text-xs font-semibold cursor-pointer hover:bg-secondary/50"
                          onClick={() => handleSort('officerName')}
                        >
                          성명 {sortField === 'officerName' && (sortDirection === 'asc' ? '↑' : '↓')}
                        </TableHead>
                        <TableHead className="w-[60px] text-xs font-semibold">성별</TableHead>
                        <TableHead className="w-[70px] text-xs font-semibold">계급</TableHead>
                        <TableHead className="w-[150px] text-xs font-semibold">제품명</TableHead>
                        <TableHead className="w-[100px] text-xs font-semibold">접수구분</TableHead>
                        <TableHead className="w-[120px] text-xs font-semibold">요구내용</TableHead>
                        <TableHead
                          className="w-[90px] text-xs font-semibold cursor-pointer hover:bg-secondary/50"
                          onClick={() => handleSort('requestedAt')}
                        >
                          접수 {sortField === 'requestedAt' && (sortDirection === 'asc' ? '↑' : '↓')}
                        </TableHead>
                        <TableHead className="w-[60px] text-xs font-semibold">수량</TableHead>
                        <TableHead className="w-[90px] text-xs font-semibold">납기</TableHead>
                        <TableHead className="w-[90px] text-xs font-semibold">투입</TableHead>
                        <TableHead className="w-[60px] text-xs font-semibold">수량</TableHead>
                        <TableHead className="w-[90px] text-xs font-semibold">포장</TableHead>
                        <TableHead className="w-[60px] text-xs font-semibold">수량</TableHead>
                        <TableHead className="w-[90px] text-xs font-semibold">출고</TableHead>
                        <TableHead className="w-[60px] text-xs font-semibold">수량</TableHead>
                        <TableHead className="w-[100px] text-xs font-semibold">배송구분</TableHead>
                        <TableHead className="w-[120px] text-xs font-semibold">송장번호</TableHead>
                        <TableHead className="w-[90px] text-xs font-semibold">입금일</TableHead>
                        <TableHead className="w-[100px] text-xs font-semibold">입금액</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedRequests.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={23} className="text-center py-8 text-muted-foreground">
                            AS 요청이 없습니다.
                          </TableCell>
                        </TableRow>
                      ) : (
                        paginatedRequests.map((request, idx) => {
                          const globalIdx = (currentPage - 1) * itemsPerPage + idx;
                          return (
                            <TableRow key={request.id} className="hover:bg-secondary/20">
                              <TableCell className="text-xs text-center font-mono">{globalIdx + 1}</TableCell>
                              <TableCell className="text-xs">{request.stationName}</TableCell>
                              <TableCell className="text-xs">{request.department || '—'}</TableCell>
                              <TableCell className="text-xs">{request.officerName}</TableCell>
                              <TableCell className="text-xs text-center">{request.gender === 'M' ? '남' : request.gender === 'F' ? '여' : '—'}</TableCell>
                              <TableCell className="text-xs">{request.rank || '—'}</TableCell>
                              <TableCell className="text-xs">{request.productName || '—'}</TableCell>
                              <TableCell className="text-xs">{getReceiptTypeLabel(request.receiptType)}</TableCell>
                              <TableCell className="text-xs">{request.requestDetails || '—'}</TableCell>
                              <TableCell className="text-xs font-mono">{formatDate(request.requestedAt)}</TableCell>
                              <TableCell className="text-xs text-center">{request.requestQuantity || '—'}</TableCell>
                              <TableCell className="text-xs font-mono">{formatDate(request.dueDate)}</TableCell>
                              <TableCell className="text-xs font-mono">{formatDate(request.inputDate)}</TableCell>
                              <TableCell className="text-xs text-center">{request.inputQuantity || '—'}</TableCell>
                              <TableCell className="text-xs font-mono">{formatDate(request.packedDate)}</TableCell>
                              <TableCell className="text-xs text-center">{request.packedQuantity || '—'}</TableCell>
                              <TableCell className="text-xs font-mono">{formatDate(request.shippedAt)}</TableCell>
                              <TableCell className="text-xs text-center">{request.shippedQuantity || '—'}</TableCell>
                              <TableCell className="text-xs">{request.deliveryType || '—'}</TableCell>
                              <TableCell className="text-xs font-mono">{request.invoiceNo || '—'}</TableCell>
                              <TableCell className="text-xs font-mono">{formatDate(request.paymentDate)}</TableCell>
                              <TableCell className="text-xs text-right font-mono">{formatAmount(request.paymentAmount)}</TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </div>

                {/* 페이지네이션 */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between pt-4">
                    <p className="text-xs text-muted-foreground">
                      {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, sortedRequests.length)} / {sortedRequests.length}건
                    </p>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                        className="h-8 text-xs"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                        if (
                          page === 1 ||
                          page === totalPages ||
                          (page >= currentPage - 1 && page <= currentPage + 1)
                        ) {
                          return (
                            <Button
                              key={page}
                              variant={currentPage === page ? 'default' : 'outline'}
                              size="sm"
                              onClick={() => handlePageChange(page)}
                              className="h-8 w-8 text-xs"
                            >
                              {page}
                            </Button>
                          );
                        } else if (page === currentPage - 2 || page === currentPage + 2) {
                          return <span key={page} className="text-xs text-muted-foreground">...</span>;
                        }
                        return null;
                      })}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className="h-8 text-xs"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          ) : (
            <ResizablePanelGroup direction="horizontal" className="h-[calc(100vh-400px)]">
              {/* 좌측: 항목 리스트 */}
              <ResizablePanel defaultSize={40} minSize={30} maxSize={60}>
                <Card className="glass-card p-4 h-full flex flex-col">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-foreground">AS 목록</h3>
                    <p className="text-xs text-muted-foreground">{sortedRequests.length}건</p>
                  </div>
                  <div className="flex-1 overflow-y-auto border border-border/30 rounded">
                    <Table>
                      <TableHeader className="sticky top-0 bg-secondary/50 z-10">
                        <TableRow className="bg-secondary/30">
                        <TableHead className="w-[50px] text-xs p-2 text-center">NO</TableHead>
                        <TableHead
                          className="w-[100px] text-xs p-2 cursor-pointer hover:bg-secondary/50"
                          onClick={() => handleSort('stationName')}
                        >
                          경찰서 {sortField === 'stationName' && (sortDirection === 'asc' ? '↑' : '↓')}
                        </TableHead>
                        <TableHead
                          className="w-[80px] text-xs p-2 cursor-pointer hover:bg-secondary/50"
                          onClick={() => handleSort('officerName')}
                        >
                          성명 {sortField === 'officerName' && (sortDirection === 'asc' ? '↑' : '↓')}
                        </TableHead>
                        <TableHead className="w-[120px] text-xs p-2">제품명</TableHead>
                        <TableHead
                          className="w-[90px] text-xs p-2 cursor-pointer hover:bg-secondary/50"
                          onClick={() => handleSort('requestedAt')}
                        >
                          접수일 {sortField === 'requestedAt' && (sortDirection === 'asc' ? '↑' : '↓')}
                        </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {sortedRequests.map((request, idx) => (
                          <TableRow
                            key={request.id}
                            className={`cursor-pointer hover:bg-primary/10 text-xs ${
                              selectedRequest?.id === request.id ? 'bg-primary/20 border-l-2 border-l-primary' : ''
                            }`}
                            onClick={() => setSelectedRequest(request)}
                          >
                            <TableCell className="p-2 text-center font-mono">{idx + 1}</TableCell>
                            <TableCell className="p-2">{request.stationName}</TableCell>
                            <TableCell className="p-2">{request.officerName}</TableCell>
                            <TableCell className="p-2 truncate max-w-[120px]">{request.productName || '—'}</TableCell>
                            <TableCell className="p-2 font-mono">{formatDate(request.requestedAt)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </Card>
              </ResizablePanel>

              <ResizableHandle withHandle className="hidden md:flex" />

              {/* 우측: 상세 정보 */}
              <ResizablePanel defaultSize={60} minSize={40}>
                <Card className="glass-card p-6 h-full overflow-y-auto">
                  {selectedRequest ? (
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-lg font-semibold text-foreground mb-4">AS 상세 정보</h3>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">AS번호</p>
                            <p className="font-mono font-semibold">{selectedRequest.asNo}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">인원명</p>
                            <p className="font-semibold">{selectedRequest.officerName}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">경찰서</p>
                            <p>{selectedRequest.stationName}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">부서</p>
                            <p>{selectedRequest.department || '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">성별</p>
                            <p>{selectedRequest.gender === 'M' ? '남' : selectedRequest.gender === 'F' ? '여' : '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">계급</p>
                            <p>{selectedRequest.rank || '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">제품명</p>
                            <p>{selectedRequest.productName || '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">접수구분</p>
                            <p>{getReceiptTypeLabel(selectedRequest.receiptType)}</p>
                          </div>
                          <div className="col-span-2">
                            <p className="text-xs text-muted-foreground mb-1">요구내용</p>
                            <p>{selectedRequest.requestDetails || '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">접수일</p>
                            <p className="font-mono">{formatDate(selectedRequest.requestedAt)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">접수 수량</p>
                            <p>{selectedRequest.requestQuantity || '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">납기일</p>
                            <p className="font-mono">{formatDate(selectedRequest.dueDate)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">투입일</p>
                            <p className="font-mono">{formatDate(selectedRequest.inputDate)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">투입 수량</p>
                            <p>{selectedRequest.inputQuantity || '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">포장일</p>
                            <p className="font-mono">{formatDate(selectedRequest.packedDate)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">포장 수량</p>
                            <p>{selectedRequest.packedQuantity || '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">출고일</p>
                            <p className="font-mono">{formatDate(selectedRequest.shippedAt)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">출고 수량</p>
                            <p>{selectedRequest.shippedQuantity || '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">배송구분</p>
                            <p>{selectedRequest.deliveryType || '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">송장번호</p>
                            <p className="font-mono">{selectedRequest.invoiceNo || '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">입금일</p>
                            <p className="font-mono">{formatDate(selectedRequest.paymentDate)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">입금액</p>
                            <p className="font-mono font-semibold">{formatAmount(selectedRequest.paymentAmount)}</p>
                          </div>
                          {selectedRequest.summary && (
                            <div className="col-span-2">
                              <p className="text-xs text-muted-foreground mb-1">요약</p>
                              <p>{selectedRequest.summary}</p>
                            </div>
                          )}
                          {selectedRequest.details && (
                            <div className="col-span-2">
                              <p className="text-xs text-muted-foreground mb-1">상세 내용</p>
                              <p className="whitespace-pre-wrap text-xs">{selectedRequest.details}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                      <p className="text-sm">좌측 목록에서 AS 항목을 선택하세요</p>
                    </div>
                  )}
                </Card>
              </ResizablePanel>
            </ResizablePanelGroup>
          )}
        </div>
      </main>
    </div>
  );
}

