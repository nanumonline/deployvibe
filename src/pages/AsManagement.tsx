// @ts-nocheck
import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import AsRequestTable from '@/components/as/AsRequestTable';
import { mockAsRequests } from '@/services/mockAsData';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Wrench, Plus, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { AsRequest } from '@/services/mockAsData';
import { toast } from 'sonner';

export default function AsManagement() {
  const [asRequests, setAsRequests] = useState<AsRequest[]>(mockAsRequests);
  const [selectedRequest, setSelectedRequest] = useState<AsRequest | null>(null);
  const [draftSummary, setDraftSummary] = useState('');
  const [draftDetails, setDraftDetails] = useState('');
  const [draftStatus, setDraftStatus] = useState<AsRequest['status'] | ''>('');

  const handleRequestClick = (request: AsRequest) => {
    setSelectedRequest(request);
  };

  const handleStatusChange = (id: number, status: AsRequest['status']) => {
    setAsRequests((prev) => {
      const updated = prev.map((req) => (req.id === id ? { ...req, status, updatedAt: new Date().toISOString() } : req));
      
      // 선택된 상세 카드의 상태도 동기화
      if (selectedRequest && selectedRequest.id === id) {
        setDraftStatus(status);
        const updatedRequest = updated.find(req => req.id === id);
        if (updatedRequest) {
          setSelectedRequest(updatedRequest);
        }
      }
      
      return updated;
    });
  };

  useEffect(() => {
    if (selectedRequest) {
      setDraftSummary(selectedRequest.summary);
      setDraftDetails(selectedRequest.details ?? '');
      setDraftStatus(selectedRequest.status);
    } else {
      setDraftSummary('');
      setDraftDetails('');
      setDraftStatus('');
    }
  }, [selectedRequest]);

  const handleDetailSave = () => {
    if (!selectedRequest || !draftStatus) return;
    setAsRequests((prev) =>
      prev.map((req) =>
        req.id === selectedRequest.id
          ? {
              ...req,
              summary: draftSummary,
              details: draftDetails,
              status: draftStatus,
              updatedAt: new Date().toISOString(),
            }
          : req
      )
    );
    setSelectedRequest((prev) =>
      prev
        ? {
            ...prev,
            summary: draftSummary,
            details: draftDetails,
            status: draftStatus,
          }
        : prev
    );
    toast.success('AS 상세 정보가 수정되었습니다.');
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
                  AS 관리
                </h1>
                <p className="text-sm text-muted-foreground">경찰복 수선·교체·불량 처리 시스템</p>
              </div>
            </Link>
            <Link to="/as-legacy-input">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-gold">
                <Plus className="h-4 w-4 mr-2" />
                AS 등록 (레거시)
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <div className="space-y-6">
          {/* AS 현황 테이블 */}
          <AsRequestTable
            requests={asRequests}
            onRequestClick={handleRequestClick}
            onStatusChange={handleStatusChange}
          />

          {/* 선택된 AS 상세 정보 */}
          {selectedRequest && (
            <Card className="glass-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  AS 상세 정보
                </h3>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedRequest(null)}
                  >
                    닫기
                  </Button>
                  <Button
                    size="sm"
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                    onClick={handleDetailSave}
                  >
                    수정 내용 저장
                  </Button>
                </div>
              </div>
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
                  <p className="text-xs text-muted-foreground mb-1">상태</p>
                  <select
                    className="h-8 w-full rounded border border-border/30 bg-background text-xs px-2"
                    value={draftStatus}
                    onChange={(e) =>
                      setDraftStatus(e.target.value as AsRequest['status'])
                    }
                  >
                    <option value="RECEIVED">접수</option>
                    <option value="IN_PROGRESS">진행중</option>
                    <option value="PACKED">포장완료</option>
                    <option value="SHIPPED">출고</option>
                    <option value="COMPLETED">완료</option>
                    <option value="ON_HOLD">보류</option>
                  </select>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">요약</p>
                  <Input
                    value={draftSummary}
                    onChange={(e) => setDraftSummary(e.target.value)}
                    className="h-8 text-sm input-gold-focus"
                  />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">상세 내용</p>
                  <Textarea
                    value={draftDetails}
                    onChange={(e) => setDraftDetails(e.target.value)}
                    rows={3}
                    className="text-sm input-gold-focus"
                  />
                </div>
              </div>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}

