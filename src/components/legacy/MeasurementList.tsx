import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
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
import { Search, User } from 'lucide-react';
import { getLegacyOfficers } from '@/services/legacyDataAdapters';
import type { LegacyPoPolSizeRecord } from '@/types/legacy';

interface MeasurementListProps {
  selectedUserId?: string;
  onSelectOfficer: (officer: LegacyPoPolSizeRecord) => void;
}

type SortField = 'YEARAB' | 'KUNG' | 'BASE' | 'NAME' | 'RANK' | 'SEX';
type SortDirection = 'asc' | 'desc';

/**
 * 체촌명단 리스트 컴포넌트 (레거시 스타일)
 * 왼쪽 패널에 표시되는 체촌 대상 인원 목록
 */
export default function MeasurementList({ selectedUserId, onSelectOfficer }: MeasurementListProps) {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [sortField, setSortField] = useState<SortField>('YEARAB');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const legacyOfficers = getLegacyOfficers();

  const filteredOfficers = useMemo(() => {
    const keyword = searchKeyword.trim();
    const filtered = legacyOfficers.filter((officer) => {
      if (!keyword) return true;
      const matchesSearch =
        officer.NAME.includes(keyword) ||
        officer.KUNG.includes(keyword) ||
        officer.BASE.includes(keyword) ||
        officer.RANK.includes(keyword) ||
        officer.SEX.includes(keyword) ||
        officer.UserID.includes(keyword) ||
        officer.YEARAB.includes(keyword);
      return matchesSearch;
    });

    const sorted = [...filtered].sort((a, b) => {
      const aVal = a[sortField] ?? '';
      const bVal = b[sortField] ?? '';
      if (aVal === bVal) return 0;
      if (sortDirection === 'asc') {
        return String(aVal).localeCompare(String(bVal));
      }
      return String(bVal).localeCompare(String(aVal));
    });

    return sorted;
  }, [legacyOfficers, searchKeyword, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    setSortField((prevField) => {
      if (prevField === field) {
        setSortDirection((prevDir) => (prevDir === 'asc' ? 'desc' : 'asc'));
        return prevField;
      }
      setSortDirection('asc');
      return field;
    });
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ? '▲' : '▼';
  };

  return (
    <Card className="glass-card p-4 border-2 border-border/50 h-full flex flex-col">
      <div className="space-y-3 flex-1 flex flex-col">
        {/* 헤더 */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">체촌명단</h3>
          </div>
          <Badge variant="outline" className="text-xs">
            {filteredOfficers.length}명
          </Badge>
        </div>

        {/* 검색 / 정렬 */}
        <div className="relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="성명, 경찰서, 부서 검색..."
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            className="pl-8 h-8 text-xs input-gold-focus"
          />
        </div>

        {/* 리스트 테이블 */}
        <div className="flex-1 overflow-auto border border-border/30 rounded">
          <Table>
            <TableHeader className="sticky top-0 bg-secondary/50 z-10">
              <TableRow className="bg-secondary/30">
                <TableHead className="w-[40px] text-xs font-semibold p-2">No</TableHead>
                <TableHead
                  className="w-[60px] text-xs font-semibold p-2 cursor-pointer select-none"
                  onClick={() => handleSort('YEARAB')}
                >
                  년도AB <span className="ml-1 text-[9px]">{renderSortIcon('YEARAB')}</span>
                </TableHead>
                <TableHead
                  className="w-[80px] text-xs font-semibold p-2 cursor-pointer select-none"
                  onClick={() => handleSort('KUNG')}
                >
                  경찰서 <span className="ml-1 text-[9px]">{renderSortIcon('KUNG')}</span>
                </TableHead>
                <TableHead
                  className="w-[80px] text-xs font-semibold p-2 cursor-pointer select-none"
                  onClick={() => handleSort('BASE')}
                >
                  부서 <span className="ml-1 text-[9px]">{renderSortIcon('BASE')}</span>
                </TableHead>
                <TableHead
                  className="w-[70px] text-xs font-semibold p-2 cursor-pointer select-none"
                  onClick={() => handleSort('NAME')}
                >
                  성명 <span className="ml-1 text-[9px]">{renderSortIcon('NAME')}</span>
                </TableHead>
                <TableHead
                  className="w-[50px] text-xs font-semibold p-2 cursor-pointer select-none"
                  onClick={() => handleSort('RANK')}
                >
                  계급 <span className="ml-1 text-[9px]">{renderSortIcon('RANK')}</span>
                </TableHead>
                <TableHead
                  className="w-[40px] text-xs font-semibold p-2 cursor-pointer select-none"
                  onClick={() => handleSort('SEX')}
                >
                  성별 <span className="ml-1 text-[9px]">{renderSortIcon('SEX')}</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOfficers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-4 text-xs text-muted-foreground">
                    검색 결과가 없습니다.
                  </TableCell>
                </TableRow>
              ) : (
                filteredOfficers.map((officer, idx) => (
                  <TableRow
                    key={officer.UserID}
                    className={`cursor-pointer hover:bg-primary/10 transition-colors ${
                      selectedUserId === officer.UserID ? 'bg-primary/20 border-l-2 border-l-primary' : ''
                    }`}
                    onClick={() => onSelectOfficer(officer)}
                  >
                    <TableCell className="text-xs p-2 font-mono">{idx + 1}</TableCell>
                    <TableCell className="text-xs p-2 font-mono">{officer.YEARAB}</TableCell>
                    <TableCell className="text-xs p-2">{officer.KUNG}</TableCell>
                    <TableCell className="text-xs p-2">{officer.BASE}</TableCell>
                    <TableCell className="text-xs p-2 font-semibold">{officer.NAME}</TableCell>
                    <TableCell className="text-xs p-2">
                      <Badge variant="outline" className="text-[10px]">
                        {officer.RANK}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs p-2">{officer.SEX}</TableCell>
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

