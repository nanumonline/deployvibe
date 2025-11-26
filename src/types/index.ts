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
  chest?: number;
  waist?: number;
  hip?: number;
  shoulder?: number;
  armLength?: number;
  legLength?: number;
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
