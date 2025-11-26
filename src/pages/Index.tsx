import { useState } from 'react';
import MeasurementForm from '@/components/measurement/MeasurementForm';
import { mockOfficers } from '@/services/mockData';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const Index = () => {
  const [selectedOfficer, setSelectedOfficer] = useState(mockOfficers[0]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">경찰복 체촌 시스템</h1>
              <p className="text-sm text-muted-foreground">MIDO 제조사 관리 시스템</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">관리자</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-foreground mb-4">체촌 등록</h2>
          
          {/* Officer Selection */}
          <Card className="p-4 mb-6 border-border">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-foreground">인원 선택:</span>
              <div className="flex gap-2">
                {mockOfficers.map((officer) => (
                  <Button
                    key={officer.id}
                    variant={selectedOfficer.id === officer.id ? 'default' : 'outline'}
                    onClick={() => setSelectedOfficer(officer)}
                    size="sm"
                  >
                    {officer.name} ({officer.rank})
                  </Button>
                ))}
              </div>
            </div>
          </Card>
        </div>

        {/* Measurement Form */}
        <MeasurementForm officer={selectedOfficer} />
      </main>
    </div>
  );
};

export default Index;
