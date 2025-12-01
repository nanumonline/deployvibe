// @ts-nocheck
import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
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
import { Search, Filter, Wrench, Calendar, Package, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

interface AsRequest {
  id: number;
  asNo: string;
  officerName: string;
  stationName: string;
  type: 'REPAIR' | 'DEFECT' | 'SIZE_CHANGE' | 'OTHER';
  status: 'RECEIVED' | 'IN_PROGRESS' | 'PACKED' | 'SHIPPED' | 'COMPLETED' | 'ON_HOLD';
  requestedAt: string;
  dueDate?: string;
  summary: string;
  invoiceNo?: string;
  paymentDate?: string;
}

interface AsRequestTableProps {
  requests: AsRequest[];
  onRequestClick?: (request: AsRequest) => void;
  onStatusChange?: (id: number, status: AsRequest['status']) => void;
}

/**
 * AS 현황 테이블 (레거시 AS현황.jpg 스타일)
 */
export default function AsRequestTable({
  requests,
  onRequestClick,
  onStatusChange,
}: AsRequestTableProps) {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [sortField, setSortField] = useState<keyof AsRequest | ''>('');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const getStatusBadge = (status: AsRequest['status']) => {
    const variants = {
      RECEIVED: { label: '접수', variant: 'default' as const, icon: Clock },
      IN_PROGRESS: { label: '진행중', variant: 'secondary' as const, icon: Wrench },
      PACKED: { label: '포장완료', variant: 'outline' as const, icon: Package },
      SHIPPED: { label: '출고', variant: 'outline' as const, icon: Package },
      COMPLETED: { label: '완료', variant: 'default' as const, icon: CheckCircle2 },
      ON_HOLD: { label: '보류', variant: 'destructive' as const, icon: AlertCircle },
    };
    const config = variants[status];
    const Icon = config.icon;
    return (
      <Badge variant={config.variant} className="flex items-center gap-1 text-xs">
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  const getTypeLabel = (type: AsRequest['type']) => {
    const labels = {
      REPAIR: '수선',
      DEFECT: '불량',
      SIZE_CHANGE: '사이즈 변경',
      OTHER: '기타',
    };
    return labels[type];
  };

  const filteredRequests = requests.filter((req) => {
    const matchesSearch =
      req.asNo.includes(searchKeyword) ||
      req.officerName.includes(searchKeyword) ||
      req.stationName.includes(searchKeyword) ||
      req.summary.includes(searchKeyword);
    const matchesStatus = statusFilter === 'ALL' || req.status === statusFilter;
    const matchesType = typeFilter === 'ALL' || req.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  // 정렬된 리스트
  const sortedRequests = [...filteredRequests].sort((a, b) => {
    if (!sortField) return 0;
    const aVal = a[sortField];
    const bVal = b[sortField];
    if (aVal === undefined || aVal === null) return 1;
    if (bVal === undefined || bVal === null) return -1;
    const comparison = aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
    return sortDirection === 'asc' ? comparison : -comparison;
  });

  const handleSort = (field: keyof AsRequest) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  return (
    <Card className="glass-card p-6">
      <div className="space-y-4">
        {/* 헤더 및 필터 */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Wrench className="h-5 w-5 text-primary" />
              AS 현황
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              총 {filteredRequests.length}건
            </p>
          </div>
        </div>

        {/* 필터 영역 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="AS번호, 인원명, 경찰서 검색..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="pl-9 input-gold-focus"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="input-gold-focus">
              <SelectValue placeholder="상태 필터" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">전체 상태</SelectItem>
              <SelectItem value="RECEIVED">접수</SelectItem>
              <SelectItem value="IN_PROGRESS">진행중</SelectItem>
              <SelectItem value="PACKED">포장완료</SelectItem>
              <SelectItem value="SHIPPED">출고</SelectItem>
              <SelectItem value="COMPLETED">완료</SelectItem>
              <SelectItem value="ON_HOLD">보류</SelectItem>
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="input-gold-focus">
              <SelectValue placeholder="유형 필터" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">전체 유형</SelectItem>
              <SelectItem value="REPAIR">수선</SelectItem>
              <SelectItem value="DEFECT">불량</SelectItem>
              <SelectItem value="SIZE_CHANGE">사이즈 변경</SelectItem>
              <SelectItem value="OTHER">기타</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* 테이블 */}
        <div className="border border-border/30 rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-secondary/30">
                <TableHead
                  className="w-[100px] text-xs font-semibold cursor-pointer hover:bg-secondary/50"
                  onClick={() => handleSort('asNo')}
                >
                  AS번호 {sortField === 'asNo' && (sortDirection === 'asc' ? '↑' : '↓')}
                </TableHead>
                <TableHead
                  className="w-[120px] text-xs font-semibold cursor-pointer hover:bg-secondary/50"
                  onClick={() => handleSort('officerName')}
                >
                  인원명 {sortField === 'officerName' && (sortDirection === 'asc' ? '↑' : '↓')}
                </TableHead>
                <TableHead
                  className="w-[150px] text-xs font-semibold cursor-pointer hover:bg-secondary/50"
                  onClick={() => handleSort('stationName')}
                >
                  경찰서 {sortField === 'stationName' && (sortDirection === 'asc' ? '↑' : '↓')}
                </TableHead>
                <TableHead
                  className="w-[100px] text-xs font-semibold cursor-pointer hover:bg-secondary/50"
                  onClick={() => handleSort('type')}
                >
                  유형 {sortField === 'type' && (sortDirection === 'asc' ? '↑' : '↓')}
                </TableHead>
                <TableHead
                  className="w-[100px] text-xs font-semibold cursor-pointer hover:bg-secondary/50"
                  onClick={() => handleSort('status')}
                >
                  상태 {sortField === 'status' && (sortDirection === 'asc' ? '↑' : '↓')}
                </TableHead>
                <TableHead
                  className="w-[100px] text-xs font-semibold cursor-pointer hover:bg-secondary/50"
                  onClick={() => handleSort('requestedAt')}
                >
                  요청일 {sortField === 'requestedAt' && (sortDirection === 'asc' ? '↑' : '↓')}
                </TableHead>
                <TableHead
                  className="w-[100px] text-xs font-semibold cursor-pointer hover:bg-secondary/50"
                  onClick={() => handleSort('dueDate')}
                >
                  납기일 {sortField === 'dueDate' && (sortDirection === 'asc' ? '↑' : '↓')}
                </TableHead>
                <TableHead className="text-xs font-semibold">요약</TableHead>
                <TableHead className="w-[120px] text-xs font-semibold">액션</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedRequests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                    AS 요청이 없습니다.
                  </TableCell>
                </TableRow>
              ) : (
                sortedRequests.map((request) => (
                  <TableRow
                    key={request.id}
                    className="hover:bg-secondary/20 cursor-pointer"
                    onClick={() => onRequestClick?.(request)}
                  >
                    <TableCell className="font-mono text-xs">{request.asNo}</TableCell>
                    <TableCell className="text-sm font-medium">{request.officerName}</TableCell>
                    <TableCell className="text-xs">{request.stationName}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {getTypeLabel(request.type)}
                      </Badge>
                    </TableCell>
                    <TableCell>{getStatusBadge(request.status)}</TableCell>
                    <TableCell className="font-mono text-xs">{request.requestedAt}</TableCell>
                    <TableCell className="font-mono text-xs">
                      {request.dueDate || '—'}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground truncate max-w-[200px]">
                      {request.summary}
                    </TableCell>
                    <TableCell>
                      <Select
                        value={request.status}
                        onValueChange={(value) =>
                          onStatusChange?.(request.id, value as AsRequest['status'])
                        }
                        onClick={(e) => e.stopPropagation()}
                      >
                        <SelectTrigger className="h-7 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="RECEIVED">접수</SelectItem>
                          <SelectItem value="IN_PROGRESS">진행중</SelectItem>
                          <SelectItem value="PACKED">포장완료</SelectItem>
                          <SelectItem value="SHIPPED">출고</SelectItem>
                          <SelectItem value="COMPLETED">완료</SelectItem>
                          <SelectItem value="ON_HOLD">보류</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </Card>
  );
}

