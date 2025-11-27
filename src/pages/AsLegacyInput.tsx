import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '@/components/ui/resizable';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { toast } from 'sonner';
import { Save, X, RotateCcw, Wrench, Search, User, Building2, Phone, ArrowLeft, Download, Ruler, Plus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { mockAsRequests } from '@/services/mockAsData';
import { mockOfficers } from '@/services/mockData';
import { getLegacyOfficerByUserId } from '@/services/legacyDataAdapters';
import MeasurementAnalysis from '@/components/ai/MeasurementAnalysis';
import MeasurementSizeForm from '@/components/legacy/MeasurementSizeForm';
import type { AsRequest } from '@/services/mockAsData';
import type { LegacyPoPolSizeRecord } from '@/types/legacy';

const asLegacySchema = z.object({
  requestedAt: z.string().min(1, '접수일자를 입력해주세요'),
  type: z.enum(['REPAIR', 'DEFECT', 'SIZE_CHANGE', 'OTHER']),
  summary: z.string().min(1, '요약을 입력해주세요'),
  details: z.string().optional(),
  callLog: z.string().optional(),
});

type AsLegacyFormData = z.infer<typeof asLegacySchema>;

export default function AsLegacyInput() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState<AsRequest[]>(mockAsRequests);
  const [selectedRequest, setSelectedRequest] = useState<AsRequest | null>(mockAsRequests[0] ?? null);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [showMeasurementForm, setShowMeasurementForm] = useState(false);
  const [unitPreference, setUnitPreference] = useState<'inch' | 'cm'>('inch');
  const [showBothUnits, setShowBothUnits] = useState(false); // 기본값: 선택한 단위만 표시
  const [sortField, setSortField] = useState<keyof AsRequest | ''>('');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  
  // 상세내용 및 통화기록을 배열로 관리 (30분 단위 그룹화)
  interface LogEntry {
    timestamp: string; // YYYY-MM-DD HH:mm 형식
    content: string;
  }
  const [detailsEntries, setDetailsEntries] = useState<LogEntry[]>([]);
  const [callLogEntries, setCallLogEntries] = useState<LogEntry[]>([]);
  const [newDetailInput, setNewDetailInput] = useState('');
  const [newCallLogInput, setNewCallLogInput] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<AsLegacyFormData>({
    resolver: zodResolver(asLegacySchema),
    defaultValues: {
      requestedAt: new Date().toISOString().split('T')[0],
      type: 'REPAIR',
    },
  });

  useEffect(() => {
    if (selectedRequest) {
      setValue('requestedAt', selectedRequest.requestedAt);
      setValue('summary', selectedRequest.summary);
      setValue('details', selectedRequest.details ?? '');
      setValue('callLog', selectedRequest.callLog ?? '');
      setHasChanges(false);
      
      // 기존 데이터를 배열 형식으로 변환 (초기 로드 시)
      if (selectedRequest.details) {
        const detailsLines = selectedRequest.details.split('\n').filter(l => l.trim());
        const parsedDetails: LogEntry[] = [];
        let currentEntry: LogEntry | null = null;
        
        detailsLines.forEach(line => {
          const timestampMatch = line.match(/^\[(\d{4}-\d{2}-\d{2} \d{2}:\d{2})\]\s*(.*)$/);
          if (timestampMatch) {
            if (currentEntry) parsedDetails.push(currentEntry);
            currentEntry = { timestamp: timestampMatch[1], content: timestampMatch[2] };
          } else if (currentEntry) {
            currentEntry.content += '\n' + line;
          }
        });
        if (currentEntry) parsedDetails.push(currentEntry);
        setDetailsEntries(parsedDetails);
      } else {
        setDetailsEntries([]);
      }
      
      if (selectedRequest.callLog) {
        const callLogLines = selectedRequest.callLog.split('\n').filter(l => l.trim());
        const parsedCallLog: LogEntry[] = [];
        let currentEntry: LogEntry | null = null;
        
        callLogLines.forEach(line => {
          const timestampMatch = line.match(/^(\d{4}-\d{2}-\d{2} \d{2}:\d{2})\s+(.*)$/);
          if (timestampMatch) {
            if (currentEntry) parsedCallLog.push(currentEntry);
            currentEntry = { timestamp: timestampMatch[1], content: timestampMatch[2] };
          } else if (currentEntry) {
            currentEntry.content += '\n' + line;
          }
        });
        if (currentEntry) parsedCallLog.push(currentEntry);
        setCallLogEntries(parsedCallLog);
      } else {
        setCallLogEntries([]);
      }
      
      setNewDetailInput('');
      setNewCallLogInput('');
    }
  }, [selectedRequest, setValue]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F1') {
        e.preventDefault();
        handleSubmit(onSubmit)();
      }
      if (e.key === 'F2') {
        e.preventDefault();
        handleCancel();
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        navigate('/as');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedRequest, hasChanges]);

  const filteredRequests = requests.filter((req) => {
    const keyword = searchKeyword.trim();
    if (!keyword) return true;
    return (
      req.officerName.includes(keyword) ||
      req.stationName.includes(keyword) ||
      req.asNo.includes(keyword)
    );
  });
  
  // requests state가 변경되면 sortedRequests도 업데이트되도록 함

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

  const handleLoadMeasurement = () => {
    if (!legacyOfficer) {
      toast.warning('기존 체촌 데이터가 없습니다.');
      return;
    }
    setShowMeasurementForm(true);
    toast.success('기존 체촌 데이터를 불러왔습니다.');
  };

  // 타임스탬프 포맷팅 함수
  const formatTimestamp = (): string => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  };

  // 두 타임스탬프가 30분 이내인지 확인
  const isWithin30Minutes = (timestamp1: string, timestamp2: string): boolean => {
    const date1 = new Date(timestamp1.replace(' ', 'T'));
    const date2 = new Date(timestamp2.replace(' ', 'T'));
    const diffMs = Math.abs(date2.getTime() - date1.getTime());
    return diffMs <= 30 * 60 * 1000; // 30분 = 30 * 60 * 1000ms
  };

  // 상세 내용 추가
  const handleAddDetail = () => {
    if (!newDetailInput.trim()) {
      toast.warning('내용을 입력해주세요.');
      return;
    }
    
    const now = formatTimestamp();
    setDetailsEntries((prev) => {
      if (prev.length > 0) {
        const lastEntry = prev[prev.length - 1];
        if (isWithin30Minutes(lastEntry.timestamp, now)) {
          // 30분 이내면 마지막 항목에 추가
          return prev.map((entry, idx) =>
            idx === prev.length - 1
              ? { ...entry, content: entry.content + '\n' + newDetailInput.trim() }
              : entry
          );
        }
      }
      // 30분 이후면 새 항목 추가
      return [...prev, { timestamp: now, content: newDetailInput.trim() }];
    });
    setNewDetailInput('');
    setHasChanges(true);
  };

  // 통화 기록 추가
  const handleAddCallLog = () => {
    if (!newCallLogInput.trim()) {
      toast.warning('내용을 입력해주세요.');
      return;
    }
    
    const now = formatTimestamp();
    setCallLogEntries((prev) => {
      if (prev.length > 0) {
        const lastEntry = prev[prev.length - 1];
        if (isWithin30Minutes(lastEntry.timestamp, now)) {
          // 30분 이내면 마지막 항목에 추가
          return prev.map((entry, idx) =>
            idx === prev.length - 1
              ? { ...entry, content: entry.content + '\n' + newCallLogInput.trim() }
              : entry
          );
        }
      }
      // 30분 이후면 새 항목 추가
      return [...prev, { timestamp: now, content: newCallLogInput.trim() }];
    });
    setNewCallLogInput('');
    setHasChanges(true);
  };

  const onSubmit = async (data: AsLegacyFormData) => {
    if (!selectedRequest) {
      toast.error('좌측에서 AS 대상을 선택해주세요.');
      return;
    }
    setLoading(true);
    try {
      // 배열 데이터를 문자열로 변환하여 저장
      const detailsText = detailsEntries
        .map((entry) => `[${entry.timestamp}] ${entry.content}`)
        .join('\n');
      const callLogText = callLogEntries
        .map((entry) => `${entry.timestamp} ${entry.content}`)
        .join('\n');
      
      setValue('details', detailsText);
      setValue('callLog', callLogText);
      
      // requests state 업데이트 (실제 DB 저장 대신)
      const updatedRequest: AsRequest = {
        ...selectedRequest,
        requestedAt: data.requestedAt,
        type: data.type,
        summary: data.summary,
        details: detailsText,
        callLog: callLogText,
        updatedAt: new Date().toISOString(),
      };
      
      setRequests((prev) =>
        prev.map((req) => (req.id === selectedRequest.id ? updatedRequest : req))
      );
      setSelectedRequest(updatedRequest);
      
      await new Promise((resolve) => setTimeout(resolve, 500));
      toast.success('AS 요청이 저장되었습니다.');
      setHasChanges(false);
    } catch {
      toast.error('저장 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (hasChanges && !window.confirm('변경사항이 저장되지 않았습니다. 취소하시겠습니까?')) {
      return;
    }
    navigate('/as');
  };

  const handleReset = () => {
    if (!window.confirm('입력 내용을 초기화하시겠습니까?')) return;
    if (selectedRequest) {
      setValue('requestedAt', selectedRequest.requestedAt);
      setValue('summary', selectedRequest.summary);
      setValue('details', selectedRequest.details ?? '');
      setValue('callLog', selectedRequest.callLog ?? '');
    }
    setHasChanges(false);
  };

  const currentOfficer =
    mockOfficers.find((o) => o.id === selectedRequest?.officerId) ?? mockOfficers[0];

  const legacyOfficer: LegacyPoPolSizeRecord | null =
    currentOfficer?.externalKey ? getLegacyOfficerByUserId(currentOfficer.externalKey) ?? null : null;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/30 bg-card/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <Link to="/" className="hover:opacity-80 transition-opacity flex items-center gap-3">
              <img src="/logo.svg" alt="로고" className="h-8 w-8" />
              <div>
                <h1 className="text-xl font-bold text-foreground">AS 등록 (레거시)</h1>
                <p className="text-xs text-muted-foreground">AS Registration System</p>
              </div>
            </Link>
            <Link to="/as">
              <Button variant="outline" className="h-8 text-xs">
                <ArrowLeft className="h-3 w-3 mr-1" />
                AS 현황으로
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Top Menu Bar */}
      <div className="border-b border-border/30 bg-card/30">
        <div className="container mx-auto px-6 py-2">
          <div className="flex items-center gap-2">
            <Button
              onClick={handleSubmit(onSubmit)}
              disabled={loading}
              className="h-8 text-xs bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Save className="h-3 w-3 mr-1" />
              저장 [F1]
            </Button>
            <Button onClick={handleCancel} variant="outline" className="h-8 text-xs">
              <X className="h-3 w-3 mr-1" />
              취소 [F2]
            </Button>
            <Button onClick={handleReset} variant="outline" className="h-8 text-xs">
              <RotateCcw className="h-3 w-3 mr-1" />
              초기화
            </Button>
            <div className="flex-1" />
            {legacyOfficer && (
              <>
                {showMeasurementForm && (
                  <div className="flex items-center gap-2 border border-border/30 rounded px-2 py-1">
                    <Ruler className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">단위:</span>
                    <Button
                      variant={unitPreference === 'inch' ? 'default' : 'ghost'}
                      size="sm"
                      className="h-6 text-xs px-2"
                      onClick={() => setUnitPreference('inch')}
                    >
                      인치
                    </Button>
                    <Button
                      variant={unitPreference === 'cm' ? 'default' : 'ghost'}
                      size="sm"
                      className="h-6 text-xs px-2"
                      onClick={() => setUnitPreference('cm')}
                    >
                      cm
                    </Button>
                  </div>
                )}
                <Button
                  onClick={handleLoadMeasurement}
                  variant="outline"
                  className="h-8 text-xs"
                  disabled={showMeasurementForm}
                >
                  <Download className="h-3 w-3 mr-1" />
                  체촌 데이터 불러오기
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="container mx-auto px-3 md:px-4 lg:px-6 py-4">
        <ResizablePanelGroup
          direction="horizontal"
          className="h-[calc(100vh-220px)] rounded-lg border border-border/30 bg-card/10"
        >
          {/* Left: AS 접수 목록 */}
          <ResizablePanel defaultSize={35} minSize={20} maxSize={45} className="min-w-[260px]">
            <Card className="glass-card p-4 border-0 h-full flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-semibold text-foreground">AS 접수 목록</h3>
                </div>
                <Badge variant="outline" className="text-xs">
                  {filteredRequests.length}건
                </Badge>
              </div>
              <div className="relative mb-3">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  placeholder="인원명, 경찰서, AS번호 검색..."
                  className="pl-8 h-8 text-xs input-gold-focus"
                />
              </div>
              <div className="flex-1 overflow-auto border border-border/30 rounded">
                <Table>
                  <TableHeader className="sticky top-0 bg-secondary/50 z-10">
                    <TableRow className="bg-secondary/30">
                      <TableHead className="w-[40px] text-xs p-2">No</TableHead>
                      <TableHead
                        className="w-[90px] text-xs p-2 cursor-pointer hover:bg-secondary/50"
                        onClick={() => handleSort('requestedAt')}
                      >
                        접수일자 {sortField === 'requestedAt' && (sortDirection === 'asc' ? '↑' : '↓')}
                      </TableHead>
                      <TableHead
                        className="w-[90px] text-xs p-2 cursor-pointer hover:bg-secondary/50"
                        onClick={() => handleSort('asNo')}
                      >
                        AS번호 {sortField === 'asNo' && (sortDirection === 'asc' ? '↑' : '↓')}
                      </TableHead>
                      <TableHead
                        className="w-[80px] text-xs p-2 cursor-pointer hover:bg-secondary/50"
                        onClick={() => handleSort('officerName')}
                      >
                        인원명 {sortField === 'officerName' && (sortDirection === 'asc' ? '↑' : '↓')}
                      </TableHead>
                      <TableHead
                        className="w-[110px] text-xs p-2 cursor-pointer hover:bg-secondary/50"
                        onClick={() => handleSort('stationName')}
                      >
                        경찰서 {sortField === 'stationName' && (sortDirection === 'asc' ? '↑' : '↓')}
                      </TableHead>
                      <TableHead className="text-xs p-2">요약</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedRequests.map((req, idx) => {
                      // requests state에서 최신 데이터 가져오기
                      const latestRequest = requests.find(r => r.id === req.id) || req;
                      return (
                        <TableRow
                          key={latestRequest.id}
                          className={`cursor-pointer hover:bg-primary/10 text-xs ${
                            selectedRequest?.id === latestRequest.id ? 'bg-primary/20 border-l-2 border-l-primary' : ''
                          }`}
                          onClick={() => setSelectedRequest(latestRequest)}
                        >
                          <TableCell className="p-2 font-mono">{idx + 1}</TableCell>
                          <TableCell className="p-2 font-mono">{latestRequest.requestedAt}</TableCell>
                          <TableCell className="p-2 font-mono">{latestRequest.asNo}</TableCell>
                          <TableCell className="p-2">{latestRequest.officerName}</TableCell>
                          <TableCell className="p-2">{latestRequest.stationName}</TableCell>
                          <TableCell className="p-2 text-muted-foreground truncate max-w-[180px]">
                            {latestRequest.summary}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </Card>
          </ResizablePanel>

          <ResizableHandle withHandle className="hidden md:flex" />

          {/* Right: 상세 입력 영역 + AI 분석 */}
          <ResizablePanel defaultSize={65} minSize={45} className="flex flex-col">
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="h-full space-y-4 overflow-y-auto px-1 md:px-2 lg:px-3 py-1"
            >
              {/* AI 체촌 분석/비교 패널 */}
              <MeasurementAnalysis officer={legacyOfficer} />

              {/* 기존 체촌 데이터 (수동 불러오기) */}
              {showMeasurementForm && legacyOfficer && (
                <MeasurementSizeForm
                  officer={legacyOfficer}
                  unitPreference={unitPreference}
                  showBothUnits={showBothUnits}
                />
              )}

              {/* 인적사항 */} 
              <Card className="glass-card p-4 border-2 border-border/50">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">성명</Label>
                    <Input value={currentOfficer.name} readOnly className="h-8 text-sm bg-secondary/40" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">경찰서</Label>
                    <Input
                      value={currentOfficer.stationName}
                      readOnly
                      className="h-8 text-sm bg-secondary/40"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">연락처</Label>
                    <Input
                      value={currentOfficer.phone ?? ''}
                      readOnly
                      className="h-8 text-sm bg-secondary/40"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">비고</Label>
                    <Input placeholder="상세 주소/특이사항" className="h-8 text-sm" />
                  </div>
                </div>
              </Card>

              {/* AS 내용 */} 
              <Card className="glass-card p-4 border-2 border-border/50">
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">접수일자 *</Label>
                    <Input
                      type="date"
                      {...register('requestedAt')}
                      className="h-8 text-sm font-mono input-gold-focus"
                      onChange={() => setHasChanges(true)}
                    />
                    {errors.requestedAt && (
                      <p className="text-[10px] text-destructive">{errors.requestedAt.message}</p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">AS 유형 *</Label>
                    <select
                      {...register('type')}
                      className="h-8 w-full rounded border border-border/30 bg-background text-xs px-2"
                      onChange={() => setHasChanges(true)}
                    >
                      <option value="REPAIR">수선 (REPAIR)</option>
                      <option value="DEFECT">불량 (DEFECT)</option>
                      <option value="SIZE_CHANGE">사이즈 변경 (SIZE_CHANGE)</option>
                      <option value="OTHER">기타 (OTHER)</option>
                    </select>
                    {errors.type && (
                      <p className="text-[10px] text-destructive">{errors.type.message}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">요약 *</Label>
                  <Input
                    {...register('summary')}
                    className="h-8 text-sm input-gold-focus"
                    placeholder="예: 동계 상의 소매 수선"
                    onChange={() => setHasChanges(true)}
                  />
                  {errors.summary && (
                    <p className="text-[10px] text-destructive">{errors.summary.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4 mt-3">
                  {/* 상세 내용 */}
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">상세 내용</Label>
                    <div className="border border-border/30 rounded-lg overflow-hidden">
                      <div className="max-h-[200px] overflow-y-auto">
                        <Table>
                          <TableHeader className="sticky top-0 bg-secondary/50 z-10">
                            <TableRow className="bg-secondary/30">
                              <TableHead className="w-[140px] text-xs p-2">날짜/시간</TableHead>
                              <TableHead className="text-xs p-2">내용</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {detailsEntries.length === 0 ? (
                              <TableRow>
                                <TableCell colSpan={2} className="text-center py-4 text-xs text-muted-foreground">
                                  등록된 내용이 없습니다.
                                </TableCell>
                              </TableRow>
                            ) : (
                              detailsEntries.map((entry, idx) => (
                                <TableRow key={idx} className="hover:bg-secondary/20">
                                  <TableCell className="p-2 font-mono text-xs text-muted-foreground">
                                    {entry.timestamp}
                                  </TableCell>
                                  <TableCell className="p-2 text-xs whitespace-pre-wrap">
                                    {entry.content}
                                  </TableCell>
                                </TableRow>
                              ))
                            )}
                          </TableBody>
                        </Table>
                      </div>
                      <div className="border-t border-border/30 p-2 flex gap-2">
                        <Input
                          value={newDetailInput}
                          onChange={(e) => setNewDetailInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                              e.preventDefault();
                              handleAddDetail();
                            }
                          }}
                          placeholder="내용 입력 후 Ctrl+Enter 또는 추가 버튼 클릭"
                          className="h-8 text-xs flex-1"
                        />
                        <Button
                          type="button"
                          size="sm"
                          onClick={handleAddDetail}
                          className="h-8 text-xs"
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          추가
                        </Button>
                      </div>
                    </div>
                    <p className="text-[10px] text-muted-foreground">
                      30분 이내 작성은 같은 항목으로, 이후 작성은 새 항목으로 기록됩니다.
                    </p>
                  </div>

                  {/* 통화 기록 */}
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">통화 기록</Label>
                    <div className="border border-border/30 rounded-lg overflow-hidden">
                      <div className="max-h-[200px] overflow-y-auto">
                        <Table>
                          <TableHeader className="sticky top-0 bg-secondary/50 z-10">
                            <TableRow className="bg-secondary/30">
                              <TableHead className="w-[140px] text-xs p-2">날짜/시간</TableHead>
                              <TableHead className="text-xs p-2">내용</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {callLogEntries.length === 0 ? (
                              <TableRow>
                                <TableCell colSpan={2} className="text-center py-4 text-xs text-muted-foreground">
                                  등록된 내용이 없습니다.
                                </TableCell>
                              </TableRow>
                            ) : (
                              callLogEntries.map((entry, idx) => (
                                <TableRow key={idx} className="hover:bg-secondary/20">
                                  <TableCell className="p-2 font-mono text-xs text-muted-foreground">
                                    {entry.timestamp}
                                  </TableCell>
                                  <TableCell className="p-2 text-xs whitespace-pre-wrap">
                                    {entry.content}
                                  </TableCell>
                                </TableRow>
                              ))
                            )}
                          </TableBody>
                        </Table>
                      </div>
                      <div className="border-t border-border/30 p-2 flex gap-2">
                        <Input
                          value={newCallLogInput}
                          onChange={(e) => setNewCallLogInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                              e.preventDefault();
                              handleAddCallLog();
                            }
                          }}
                          placeholder="내용 입력 후 Ctrl+Enter 또는 추가 버튼 클릭"
                          className="h-8 text-xs flex-1"
                        />
                        <Button
                          type="button"
                          size="sm"
                          onClick={handleAddCallLog}
                          className="h-8 text-xs"
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          추가
                        </Button>
                      </div>
                    </div>
                    <p className="text-[10px] text-muted-foreground">
                      30분 이내 작성은 같은 항목으로, 이후 작성은 새 항목으로 기록됩니다.
                    </p>
                  </div>
                </div>
              </Card>

              {/* 하단 버튼 */}
              <div className="flex justify-end gap-3 pb-4">
                <Button type="button" variant="outline" className="h-8 text-xs" onClick={handleCancel}>
                  취소 [F2]
                </Button>
                <Button
                  type="submit"
                  disabled={loading}
                  className="h-8 text-xs bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {loading ? '저장 중...' : '저장 [F1]'}
                </Button>
              </div>
            </form>
          </ResizablePanel>
        </ResizablePanelGroup>
      </main>
    </div>
  );
}


