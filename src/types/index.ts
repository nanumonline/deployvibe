// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: ApiError | null;
}

export interface ApiError {
  code: string;
  message: string;
  details?: any;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

// Station Types
export interface Station {
  id: number;
  name: string;
  code: string;
  region?: string;
  contactName?: string;
  contactPhone?: string;
  address?: string;
  createdAt: string;
  updatedAt: string;
}

// Officer Types
export interface Officer {
  id: number;
  name: string;
  rank?: string;
  gender?: 'M' | 'F';
  stationId: number;
  stationName?: string;
  department?: string;
  phone?: string;
  birthDate?: string;
  externalKey?: string;
  lastMeasurementAt?: string;
  lastOrderAt?: string;
  createdAt: string;
  updatedAt: string;
}

// Measurement Types
export interface BodyMeasurements {
  height?: number;
  weight?: number;
  neck?: number;
  // Legacy fields (인치 단위 원본 데이터 보존용)
  neckInch?: number; // WonMOK
  seongHaMok?: number; // 성하목 (여성용)
  chest?: number;
  waist?: number;
  hip?: number;
  shoulder?: number;
  armLength?: number;
  legLength?: number;
  chongJang?: number; // 총장 (Legacy)
  chiMa?: number; // 치마 (여성용, Legacy)
  // Legacy additional fields
  sideCar?: boolean; // 사이드카 여부
  sangBigo?: string; // 상비고
  haBigo?: string; // 하비고
  notes?: string; // 비고 (BIGO)
}

export interface UniformSizes {
  jacket?: string;
  coat?: string;
  shirtSummer?: string;
  shirtWinter?: string;
  pants?: string;
  skirt?: string;
}

export interface Measurement {
  id: number;
  officerId: number;
  measuredAt: string;
  measuredBy?: string;
  body: BodyMeasurements;
  uniformSizes: UniformSizes;
  notes?: string;
  // Legacy fields
  bigo?: string; // 비고 (Legacy)
  createdAt: string;
  updatedAt: string;
}

export interface CreateMeasurementDto {
  officerId: number;
  measuredAt: string;
  measuredBy?: string;
  body: BodyMeasurements;
  uniformSizes: UniformSizes;
  notes?: string;
}

// Uniform Item Types
export interface UniformItem {
  id: number;
  code: string;
  name: string;
  category?: string;
  defaultSpec?: string;
  optionsJson?: any;
  basePrice?: number;
  active: boolean;
  availableSizes?: string[];
}

// Code Master Types
export interface CodeMaster {
  id: number;
  type: string;
  code: string;
  name: string;
  sortOrder: number;
  active: boolean;
}
