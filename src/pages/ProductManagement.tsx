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
import { Search, Package, TrendingUp, Users, BarChart3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { legacySamples } from '@/services/legacyDataAdapters';
import type { LegacyPoPolJepumRecord } from '@/types/legacy';

/**
 * 제품 품목 관리 페이지 (poPolJepum 데이터 기반)
 */
export default function ProductManagement() {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedJepumCode, setSelectedJepumCode] = useState<string>('ALL');
  const [selectedStation, setSelectedStation] = useState<string>('ALL');
  const [selectedRank, setSelectedRank] = useState<string>('ALL');

  // 제품 코드별 통계
  const jepumCodeStats = legacySamples.poPolJepum.reduce((acc, record) => {
    const code = record.JepumCode;
    if (!acc[code]) {
      acc[code] = {
        code,
        name: getJepumName(code),
        totalCount: 0,
        stations: new Set<string>(),
        ranks: new Set<string>(),
        specs: new Map<string, number>(),
        totalQty: 0,
      };
    }
    acc[code].totalCount += 1;
    acc[code].stations.add(record.KUNG);
    acc[code].ranks.add(record.RANK);
    const specKey = record.SPEC;
    acc[code].specs.set(specKey, (acc[code].specs.get(specKey) || 0) + 1);
    acc[code].totalQty += parseInt(record.SujuQty) || 0;
    return acc;
  }, {} as Record<string, {
    code: string;
    name: string;
    totalCount: number;
    stations: Set<string>;
    ranks: Set<string>;
    specs: Map<string, number>;
    totalQty: number;
  }>);

  const jepumCodeList = Object.values(jepumCodeStats)
    .sort((a, b) => b.totalCount - a.totalCount);

  // 제품명 매핑
  function getJepumName(code: string): string {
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
  }

  // 필터링된 발주 데이터
  const filteredRecords = legacySamples.poPolJepum.filter((record) => {
    const matchesSearch =
      record.JepumCode.includes(searchKeyword) ||
      record.NAME.includes(searchKeyword) ||
      record.KUNG.includes(searchKeyword) ||
      record.BASE.includes(searchKeyword) ||
      getJepumName(record.JepumCode).includes(searchKeyword);
    const matchesCode = selectedJepumCode === 'ALL' || record.JepumCode === selectedJepumCode;
    const matchesStation = selectedStation === 'ALL' || record.KUNG === selectedStation;
    const matchesRank = selectedRank === 'ALL' || record.RANK === selectedRank;
    return matchesSearch && matchesCode && matchesStation && matchesRank;
  });

  const uniqueStations = Array.from(new Set(legacySamples.poPolJepum.map((r) => r.KUNG))).sort();
  const uniqueRanks = Array.from(new Set(legacySamples.poPolJepum.map((r) => r.RANK))).sort();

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
                  제품 품목 관리
                </h1>
                <p className="text-sm text-muted-foreground">제복 품목 현황 및 통계 (poPolJepum 데이터 기반)</p>
              </div>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <div className="space-y-6">
          {/* 통계 카드 */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="glass-card p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10 border border-primary/30">
                  <Package className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">총 제품 코드</p>
                  <p className="text-lg font-semibold text-foreground">{jepumCodeList.length}개</p>
                </div>
              </div>
            </Card>
            <Card className="glass-card p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10 border border-primary/30">
                  <TrendingUp className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">총 발주 건수</p>
                  <p className="text-lg font-semibold text-foreground">{legacySamples.poPolJepum.length}건</p>
                </div>
              </div>
            </Card>
            <Card className="glass-card p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10 border border-primary/30">
                  <Users className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">총 인원 수</p>
                  <p className="text-lg font-semibold text-foreground">
                    {new Set(legacySamples.poPolJepum.map((r) => r.USERID)).size}명
                  </p>
                </div>
              </div>
            </Card>
            <Card className="glass-card p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10 border border-primary/30">
                  <BarChart3 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">총 수주 수량</p>
                  <p className="text-lg font-semibold text-foreground">
                    {legacySamples.poPolJepum.reduce((sum, r) => sum + (parseInt(r.SujuQty) || 0), 0)}개
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* 제품 코드별 통계 */}
          <Card className="glass-card p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              제품 코드별 통계
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {jepumCodeList.map((stat) => (
                <Card key={stat.code} className="p-4 border border-border/30 bg-secondary/20">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="font-mono text-xs">
                        {stat.code}
                      </Badge>
                      <span className="text-xs text-muted-foreground">{stat.totalCount}건</span>
                    </div>
                    <p className="font-semibold text-sm text-foreground">{stat.name}</p>
                    <div className="text-xs text-muted-foreground space-y-1">
                      <p>경찰서: {stat.stations.size}개</p>
                      <p>계급: {stat.ranks.size}종류</p>
                      <p>사양: {stat.specs.size}종류</p>
                      <p className="font-semibold text-foreground">총 수량: {stat.totalQty}개</p>
                    </div>
                    <div className="pt-2 border-t border-border/30">
                      <p className="text-[10px] text-muted-foreground mb-1">인기 사양 (상위 3개)</p>
                      <div className="space-y-1">
                        {Array.from(stat.specs.entries())
                          .sort((a, b) => b[1] - a[1])
                          .slice(0, 3)
                          .map(([spec, count]) => (
                            <div key={spec} className="flex justify-between text-xs">
                              <span className="font-mono">{spec}</span>
                              <span className="text-muted-foreground">{count}건</span>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </Card>

          {/* 발주 목록 */}
          <Card className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">발주 목록</h3>
              <div className="flex gap-2">
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="제품코드, 인원명, 경찰서 검색..."
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    className="pl-9 input-gold-focus"
                  />
                </div>
                <Select value={selectedJepumCode} onValueChange={setSelectedJepumCode}>
                  <SelectTrigger className="w-[150px] input-gold-focus">
                    <SelectValue placeholder="제품코드" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">전체 제품</SelectItem>
                    {jepumCodeList.map((stat) => (
                      <SelectItem key={stat.code} value={stat.code}>
                        {stat.code} - {stat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={selectedStation} onValueChange={setSelectedStation}>
                  <SelectTrigger className="w-[150px] input-gold-focus">
                    <SelectValue placeholder="경찰서" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">전체 경찰서</SelectItem>
                    {uniqueStations.map((station) => (
                      <SelectItem key={station} value={station}>
                        {station}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={selectedRank} onValueChange={setSelectedRank}>
                  <SelectTrigger className="w-[120px] input-gold-focus">
                    <SelectValue placeholder="계급" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">전체 계급</SelectItem>
                    {uniqueRanks.map((rank) => (
                      <SelectItem key={rank} value={rank}>
                        {rank}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="border border-border/30 rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-secondary/30">
                    <TableHead className="w-[80px] text-xs">제품코드</TableHead>
                    <TableHead className="w-[150px] text-xs">제품명</TableHead>
                    <TableHead className="w-[100px] text-xs">인원명</TableHead>
                    <TableHead className="w-[120px] text-xs">경찰서</TableHead>
                    <TableHead className="w-[100px] text-xs">부서</TableHead>
                    <TableHead className="w-[80px] text-xs">계급</TableHead>
                    <TableHead className="w-[100px] text-xs">사양(SPEC)</TableHead>
                    <TableHead className="w-[80px] text-xs">옵션</TableHead>
                    <TableHead className="w-[60px] text-xs">수량</TableHead>
                    <TableHead className="w-[100px] text-xs">UserID</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRecords.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} className="text-center py-8 text-muted-foreground">
                        발주 내역이 없습니다.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredRecords.slice(0, 50).map((record, idx) => (
                      <TableRow key={idx} className="hover:bg-secondary/20">
                        <TableCell>
                          <Badge variant="outline" className="font-mono text-xs">
                            {record.JepumCode}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm font-medium">
                          {getJepumName(record.JepumCode)}
                        </TableCell>
                        <TableCell className="text-sm">{record.NAME}</TableCell>
                        <TableCell className="text-xs">{record.KUNG}</TableCell>
                        <TableCell className="text-xs">{record.BASE}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs">
                            {record.RANK}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-mono text-xs">{record.SPEC}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {[record.Option1, record.Option2, record.Option3]
                            .filter(Boolean)
                            .join(', ')}
                        </TableCell>
                        <TableCell className="text-sm font-semibold">{record.SujuQty}</TableCell>
                        <TableCell className="font-mono text-xs">{record.USERID}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}

