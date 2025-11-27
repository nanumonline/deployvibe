import { useMemo, useRef, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import OfficerForm from '@/components/officer/OfficerForm';
import { mockOfficers, mockStations, mockRanks } from '@/services/mockData';
import { User, Plus, Building2, Upload, Download, List, Grid3X3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export default function OfficerManagement() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingOfficer, setEditingOfficer] = useState<typeof mockOfficers[0] | null>(null);
  const [officers, setOfficers] = useState(mockOfficers);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [sortField, setSortField] = useState<keyof typeof mockOfficers[0] | ''>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const handleFormSuccess = () => {
    setIsFormOpen(false);
    setEditingOfficer(null);
    // TODO: 목록 갱신 (API 호출)
  };

  const handleEditClick = (officer: typeof mockOfficers[0]) => {
    setEditingOfficer(officer);
    setIsFormOpen(true);
  };

  const handleDownloadTemplate = () => {
    const headers = ['name', 'rank', 'gender', 'station', 'department', 'phone', 'birthDate', 'externalKey'];
    const example = [
      '김경찰',
      '경위',
      'M',
      '서울중부경찰서',
      '생활안전과',
      '010-1234-5678',
      '1980-01-01',
      'police0001',
    ];
    const csv = [headers.join(','), example.join(',')].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'officer_import_template.csv';
    link.click();
    URL.revokeObjectURL(url);
    toast.success('경찰 인원 등록용 CSV 양식을 다운로드했습니다.');
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = (e.target?.result as string) || '';
      if (!text.trim()) {
        toast.error('파일 내용이 비어 있습니다.');
        return;
      }

      const lines = text.split(/\r?\n/).filter((line) => line.trim().length > 0);
      if (lines.length < 2) {
        toast.error('유효한 데이터 행이 없습니다.');
        return;
      }

      const headerLine = lines[0];
      const headers = headerLine.split(',').map((h) => h.trim());
      const indexOf = (key: string) => headers.indexOf(key);

      const idxName = indexOf('name');
      const idxRank = indexOf('rank');
      const idxGender = indexOf('gender');
      const idxStation = indexOf('station');
      const idxDept = indexOf('department');
      const idxPhone = indexOf('phone');
      const idxBirth = indexOf('birthDate');
      const idxExternal = indexOf('externalKey');

      if (idxName === -1 || idxRank === -1 || idxGender === -1 || idxStation === -1) {
        toast.error('필수 컬럼(name, rank, gender, station)이 누락되었습니다.');
        return;
      }

      setOfficers((prev) => {
        const baseId = prev.reduce((max, o) => (o.id > max ? o.id : max), 0);
        const nowIso = new Date().toISOString();

        const newRecords = lines.slice(1).map((line, lineIndex) => {
          const cols = line.split(',').map((c) => c.trim());
          const stationName = cols[idxStation] || '';
          const station = mockStations.find((s) => s.name === stationName);
          const rawRank = cols[idxRank] || '';
          const rankDef = mockRanks.find((r) => r.code === rawRank || r.name === rawRank);

          return {
            id: baseId + lineIndex + 1,
            name: cols[idxName] || '',
            rank: rankDef ? rankDef.code : rawRank,
            gender: (cols[idxGender] as 'M' | 'F') || 'M',
            stationId: station?.id ?? (prev[0]?.stationId || 1),
            stationName: station?.name ?? stationName,
            department: idxDept !== -1 ? cols[idxDept] || undefined : undefined,
            phone: idxPhone !== -1 ? cols[idxPhone] || undefined : undefined,
            birthDate: idxBirth !== -1 ? cols[idxBirth] || undefined : undefined,
            externalKey: idxExternal !== -1 ? cols[idxExternal] || undefined : undefined,
            createdAt: nowIso,
            updatedAt: nowIso,
          };
        });

        toast.success(`${newRecords.length}명의 경찰 인원 정보를 업로드했습니다.`);
        return [...prev, ...newRecords];
      });
    };

    reader.readAsText(file, 'utf-8');
    event.target.value = '';
  };

  const sortedOfficers = useMemo(() => {
    const list = [...officers];
    if (!sortField) return list;
    return list.sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      const comp = aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
      return sortDirection === 'asc' ? comp : -comp;
    });
  }, [officers, sortField, sortDirection]);

  const handleSort = (field: keyof typeof mockOfficers[0]) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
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
                  <User className="h-6 w-6 text-primary" />
                  경찰 인원 관리
                </h1>
                <p className="text-sm text-muted-foreground">경찰 인원 등록 및 관리</p>
              </div>
            </Link>
            <div className="flex items-center gap-3">
              {/* 뷰 모드 전환 버튼 */}
              <div className="flex items-center gap-1 mr-2">
                <Button
                  variant={viewMode === 'list' ? 'default' : 'outline'}
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setViewMode('list')}
                  aria-label="리스트 보기"
                >
                  <List className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'outline'}
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setViewMode('grid')}
                  aria-label="카드 보기"
                >
                  <Grid3X3 className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <Button variant="outline" size="sm" onClick={handleDownloadTemplate}>
                  <Download className="h-4 w-4 mr-1" />
                  양식 다운로드
                </Button>
                <Button variant="outline" size="sm" onClick={handleUploadClick}>
                  <Upload className="h-4 w-4 mr-1" />
                  CSV 업로드
                </Button>
              </div>
              <Dialog open={isFormOpen} onOpenChange={(open) => {
                setIsFormOpen(open);
                if (!open) setEditingOfficer(null);
              }}>
                <DialogTrigger asChild>
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-gold">
                    <Plus className="h-4 w-4 mr-2" />
                    경찰 등록
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{editingOfficer ? '경찰 인원 수정' : '경찰 인원 등록'}</DialogTitle>
                  </DialogHeader>
                  <OfficerForm
                    stations={mockStations}
                    ranks={mockRanks}
                    initialData={editingOfficer ? {
                      name: editingOfficer.name,
                      rank: editingOfficer.rank,
                      gender: editingOfficer.gender,
                      stationId: editingOfficer.stationId,
                      department: editingOfficer.department,
                      phone: editingOfficer.phone,
                    } : undefined}
                    onSuccess={handleFormSuccess}
                    onCancel={() => {
                      setIsFormOpen(false);
                      setEditingOfficer(null);
                    }}
                  />
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        {viewMode === 'list' ? (
          <Card className="glass-card p-4 border-border/50">
            <Table>
              <TableHeader>
                <TableRow className="bg-secondary/30">
                  <TableHead
                    className="w-[120px] text-xs font-semibold cursor-pointer hover:bg-secondary/50"
                    onClick={() => handleSort('name')}
                  >
                    이름 {sortField === 'name' && (sortDirection === 'asc' ? '↑' : '↓')}
                  </TableHead>
                  <TableHead
                    className="w-[80px] text-xs font-semibold cursor-pointer hover:bg-secondary/50"
                    onClick={() => handleSort('rank')}
                  >
                    계급 {sortField === 'rank' && (sortDirection === 'asc' ? '↑' : '↓')}
                  </TableHead>
                  <TableHead
                    className="w-[80px] text-xs font-semibold cursor-pointer hover:bg-secondary/50"
                    onClick={() => handleSort('gender')}
                  >
                    성별 {sortField === 'gender' && (sortDirection === 'asc' ? '↑' : '↓')}
                  </TableHead>
                  <TableHead
                    className="w-[180px] text-xs font-semibold cursor-pointer hover:bg-secondary/50"
                    onClick={() => handleSort('stationName')}
                  >
                    경찰서 {sortField === 'stationName' && (sortDirection === 'asc' ? '↑' : '↓')}
                  </TableHead>
                  <TableHead className="text-xs font-semibold">부서</TableHead>
                  <TableHead className="w-[140px] text-xs font-semibold">연락처</TableHead>
                  <TableHead className="w-[160px] text-xs font-semibold">외부키(MemberNo)</TableHead>
                  <TableHead className="w-[140px] text-xs font-semibold">액션</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedOfficers.map((officer) => (
                  <TableRow key={officer.id} className="hover:bg-secondary/10">
                    <TableCell className="text-sm font-medium">{officer.name}</TableCell>
                    <TableCell className="text-xs">{officer.rank}</TableCell>
                    <TableCell className="text-xs">
                      {officer.gender === 'M' ? '남' : officer.gender === 'F' ? '여' : ''}
                    </TableCell>
                    <TableCell className="text-xs">{officer.stationName}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {officer.department || '—'}
                    </TableCell>
                    <TableCell className="text-xs font-mono">
                      {officer.phone || '—'}
                    </TableCell>
                    <TableCell className="text-xs font-mono">
                      {officer.externalKey || '—'}
                    </TableCell>
                    <TableCell className="text-xs">
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 px-2"
                          onClick={() => handleEditClick(officer)}
                        >
                          수정
                        </Button>
                        <Link to="/legacy-measurement-input" state={{ officerId: officer.id }}>
                          <Button variant="outline" size="sm" className="h-7 px-2">
                            체촌
                          </Button>
                        </Link>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sortedOfficers.map((officer) => (
              <Card
                key={officer.id}
                className="glass-card p-6 hover:border-primary/50 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-foreground">{officer.name}</h3>
                    <span className="text-xs px-2 py-1 bg-primary/20 text-primary rounded-full">
                      {officer.rank}
                    </span>
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Building2 className="h-4 w-4" />
                      <span>{officer.stationName}</span>
                    </div>
                    {officer.department && (
                      <p className="text-muted-foreground">부서: {officer.department}</p>
                    )}
                    {officer.phone && (
                      <p className="text-muted-foreground">연락처: {officer.phone}</p>
                    )}
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleEditClick(officer)}
                    >
                      수정
                    </Button>
                    <Link to="/legacy-measurement-input" state={{ officerId: officer.id }}>
                      <Button variant="outline" size="sm" className="flex-1">
                        체촌
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

