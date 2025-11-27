import { Station, Officer, UniformItem, CodeMaster } from '@/types';
import { getLegacyMeasurementSeries, getLegacyOfficerSnapshot } from '@/services/legacyDataAdapters';

export const mockStations: Station[] = [
  {
    id: 1,
    name: '서울중부경찰서',
    code: 'SJB001',
    region: '서울',
    contactName: '홍길동',
    contactPhone: '02-123-4567',
    address: '서울시 중구',
    createdAt: '2025-01-01T10:00:00Z',
    updatedAt: '2025-02-01T11:00:00Z',
  },
  {
    id: 2,
    name: '서울강남경찰서',
    code: 'SGN001',
    region: '서울',
    contactName: '김영희',
    contactPhone: '02-234-5678',
    address: '서울시 강남구',
    createdAt: '2025-01-01T10:00:00Z',
    updatedAt: '2025-02-01T11:00:00Z',
  },
  {
    id: 3,
    name: '부산사상경찰서',
    code: 'BSS001',
    region: '부산',
    contactName: '장비관리계',
    contactPhone: '051-600-1234',
    address: '부산 사상구 체촌로 12',
    createdAt: '2025-01-15T10:00:00Z',
    updatedAt: '2025-03-10T10:00:00Z',
  },
];

const baseMockOfficers: Officer[] = [
  {
    id: 1001,
    name: '김경찰',
    rank: '경위',
    gender: 'M',
    stationId: 1,
    stationName: '서울중부경찰서',
    department: '생활안전과',
    phone: '010-1234-5678',
    // 레거시 USERID와 연결 (데모용 매핑)
    externalKey: 'police1373',
    lastMeasurementAt: '2025-03-01',
    lastOrderAt: '2025-03-10',
    createdAt: '2025-01-01T10:00:00Z',
    updatedAt: '2025-03-01T10:00:00Z',
  },
  {
    id: 1002,
    name: '박형사',
    rank: '경사',
    gender: 'M',
    stationId: 1,
    stationName: '서울중부경찰서',
    department: '형사과',
    phone: '010-2345-6789',
    createdAt: '2025-01-01T10:00:00Z',
    updatedAt: '2025-03-01T10:00:00Z',
  },
];

const legacySnapshot = getLegacyOfficerSnapshot('police1373');

export const mockOfficers: Officer[] = [...baseMockOfficers];

if (legacySnapshot) {
  mockOfficers.push({
    id: 201913,
    name: legacySnapshot.name,
    rank: legacySnapshot.rank,
    gender: legacySnapshot.sex,
    stationId: 3,
    stationName: legacySnapshot.station,
    department: legacySnapshot.base,
    phone: '010-9876-5432',
    externalKey: legacySnapshot.userId,
    lastMeasurementAt: '2019-04-01',
    lastOrderAt: '2019-04-15',
    createdAt: '2019-03-01T10:00:00Z',
    updatedAt: '2019-04-01T10:00:00Z',
  });
}

// Mock measurement history data for chart visualization
export const mockMeasurementHistory: Record<
  number,
  {
    date: string;
    height?: number;
    weight?: number;
    chest?: number;
    waist?: number;
    hip?: number;
  }[]
> = {
  1001: [ // 김경찰 officer
    {
      date: '2024-09',
      height: 175,
      weight: 75,
      chest: 98,
      waist: 86,
      hip: 96,
    },
    {
      date: '2024-11',
      height: 175,
      weight: 73,
      chest: 97,
      waist: 84,
      hip: 95,
    },
    {
      date: '2025-01',
      height: 175,
      weight: 71,
      chest: 96,
      waist: 82,
      hip: 94,
    },
    {
      date: '2025-03',
      height: 175,
      weight: 72,
      chest: 97,
      waist: 83,
      hip: 95,
    },
  ],
  1002: [ // 박형사 officer
    {
      date: '2024-09',
      height: 178,
      weight: 80,
      chest: 102,
      waist: 88,
      hip: 98,
    },
    {
      date: '2024-11',
      height: 178,
      weight: 82,
      chest: 103,
      waist: 90,
      hip: 99,
    },
    {
      date: '2025-01',
      height: 178,
      weight: 81,
      chest: 102,
      waist: 89,
      hip: 98,
    },
  ],
};

if (legacySnapshot) {
  mockMeasurementHistory[201913] = getLegacyMeasurementSeries(legacySnapshot.userId);
}

export const mockUniformItems: UniformItem[] = [
  {
    id: 1,
    code: 'JACKET_W',
    name: '동계 점퍼',
    category: '상의',
    basePrice: 150000,
    active: true,
    availableSizes: ['90', '95', '100', '105', '110', '115'],
  },
  {
    id: 2,
    code: 'JACKET_S',
    name: '하계 점퍼',
    category: '상의',
    basePrice: 120000,
    active: true,
    availableSizes: ['90', '95', '100', '105', '110', '115'],
  },
  {
    id: 3,
    code: 'PANTS',
    name: '바지',
    category: '하의',
    basePrice: 80000,
    active: true,
    availableSizes: ['28', '30', '32', '34', '36', '38'],
  },
  {
    id: 4,
    code: 'SHIRT_S',
    name: '하계 셔츠',
    category: '셔츠',
    basePrice: 60000,
    active: true,
    availableSizes: ['95', '100', '105', '110'],
  },
  {
    id: 5,
    code: 'SHIRT_W',
    name: '동계 셔츠',
    category: '셔츠',
    basePrice: 70000,
    active: true,
    availableSizes: ['95', '100', '105', '110'],
  },
];

export const mockRanks: CodeMaster[] = [
  { id: 1, type: 'RANK', code: 'COMMISSIONER', name: '총경', sortOrder: 1, active: true },
  { id: 2, type: 'RANK', code: 'SUPERINTENDENT', name: '경정', sortOrder: 2, active: true },
  { id: 3, type: 'RANK', code: 'INSPECTOR', name: '경감', sortOrder: 3, active: true },
  { id: 4, type: 'RANK', code: 'LIEUTENANT', name: '경위', sortOrder: 4, active: true },
  { id: 5, type: 'RANK', code: 'SERGEANT', name: '경사', sortOrder: 5, active: true },
  { id: 6, type: 'RANK', code: 'CORPORAL', name: '경장', sortOrder: 6, active: true },
];

export const mockDepartments: CodeMaster[] = [
  { id: 11, type: 'DEPARTMENT', code: 'PUBLIC_SAFETY', name: '생활안전과', sortOrder: 1, active: true },
  { id: 12, type: 'DEPARTMENT', code: 'CRIMINAL', name: '형사과', sortOrder: 2, active: true },
  { id: 13, type: 'DEPARTMENT', code: 'TRAFFIC', name: '교통과', sortOrder: 3, active: true },
  { id: 14, type: 'DEPARTMENT', code: 'INTELLIGENCE', name: '정보과', sortOrder: 4, active: true },
];
