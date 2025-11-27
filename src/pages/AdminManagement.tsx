import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import StationForm from '@/components/admin/StationForm';
import DepartmentForm from '@/components/admin/DepartmentForm';
import { mockStations } from '@/services/mockData';
import { Building2, Users, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AdminManagement() {
  const [isStationFormOpen, setIsStationFormOpen] = useState(false);
  const [isDepartmentFormOpen, setIsDepartmentFormOpen] = useState(false);
  const [editingStation, setEditingStation] = useState<typeof mockStations[0] | null>(null);
  const [editingDepartment, setEditingDepartment] = useState<{ id: string; name: string; code: string; stationId: number } | null>(null);
  const [stations, setStations] = useState(mockStations);
  const [departments] = useState([
    { id: '1', name: '생활안전과', code: 'PUBLIC_SAFETY', stationId: 1 },
    { id: '2', name: '형사과', code: 'CRIMINAL', stationId: 1 },
    { id: '3', name: '교통과', code: 'TRAFFIC', stationId: 1 },
  ]);

  const handleStationEdit = (station: typeof mockStations[0]) => {
    setEditingStation(station);
    setIsStationFormOpen(true);
  };

  const handleDepartmentEdit = (dept: typeof departments[0]) => {
    setEditingDepartment(dept);
    setIsDepartmentFormOpen(true);
  };

  const handleStationSuccess = () => {
    setIsStationFormOpen(false);
    setEditingStation(null);
    // TODO: 목록 갱신
  };

  const handleDepartmentSuccess = () => {
    setIsDepartmentFormOpen(false);
    setEditingDepartment(null);
    // TODO: 목록 갱신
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
                  <Building2 className="h-6 w-6 text-primary" />
                  기준 정보 관리
                </h1>
                <p className="text-sm text-muted-foreground">경찰서 및 부서 등록/관리</p>
              </div>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 경찰서 관리 */}
          <Card className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10 border border-primary/30">
                  <Building2 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">경찰서 관리</h3>
                  <p className="text-xs text-muted-foreground">경찰서 등록 및 수정</p>
                </div>
              </div>
              <Dialog open={isStationFormOpen} onOpenChange={(open) => {
                setIsStationFormOpen(open);
                if (!open) setEditingStation(null);
              }}>
                <DialogTrigger asChild>
                  <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
                    <Plus className="h-4 w-4 mr-2" />
                    등록
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{editingStation ? '경찰서 수정' : '경찰서 등록'}</DialogTitle>
                  </DialogHeader>
                  <StationForm
                    initialData={editingStation ? {
                      name: editingStation.name,
                      code: editingStation.code,
                      region: editingStation.region,
                    } : undefined}
                    onSuccess={handleStationSuccess}
                    onCancel={() => {
                      setIsStationFormOpen(false);
                      setEditingStation(null);
                    }}
                  />
                </DialogContent>
              </Dialog>
            </div>
            <div className="space-y-2">
              {stations.map((station) => (
                <div
                  key={station.id}
                  className="p-3 rounded-lg border border-border/30 bg-secondary/20 hover:bg-secondary/40 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-foreground">{station.name}</p>
                      <p className="text-xs text-muted-foreground font-mono">{station.code}</p>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleStationEdit(station)}
                    >
                      수정
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* 부서 관리 */}
          <Card className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10 border border-primary/30">
                  <Users className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">부서 관리</h3>
                  <p className="text-xs text-muted-foreground">부서 등록 및 수정</p>
                </div>
              </div>
              <Dialog open={isDepartmentFormOpen} onOpenChange={(open) => {
                setIsDepartmentFormOpen(open);
                if (!open) setEditingDepartment(null);
              }}>
                <DialogTrigger asChild>
                  <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
                    <Plus className="h-4 w-4 mr-2" />
                    등록
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{editingDepartment ? '부서 수정' : '부서 등록'}</DialogTitle>
                  </DialogHeader>
                  <DepartmentForm
                    stations={stations}
                    initialData={editingDepartment ? {
                      name: editingDepartment.name,
                      code: editingDepartment.code,
                      stationId: editingDepartment.stationId,
                    } : undefined}
                    onSuccess={handleDepartmentSuccess}
                    onCancel={() => {
                      setIsDepartmentFormOpen(false);
                      setEditingDepartment(null);
                    }}
                  />
                </DialogContent>
              </Dialog>
            </div>
            <div className="space-y-2">
              {departments.map((dept) => (
                <div
                  key={dept.id}
                  className="p-3 rounded-lg border border-border/30 bg-secondary/20 hover:bg-secondary/40 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-foreground">{dept.name}</p>
                      <p className="text-xs text-muted-foreground font-mono">{dept.code}</p>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleDepartmentEdit(dept)}
                    >
                      수정
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}

