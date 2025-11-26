import { ApiResponse, Measurement, CreateMeasurementDto, PaginatedResponse } from '@/types';

// Mock service - 실제 NestJS 백엔드로 교체 가능
export const measurementService = {
  async getMeasurementHistory(
    officerId: number,
    page = 1,
    pageSize = 20
  ): Promise<ApiResponse<PaginatedResponse<Measurement>>> {
    // 실제 API 호출 시:
    // const response = await fetch(`${API_BASE_URL}/measurements?officerId=${officerId}&page=${page}&pageSize=${pageSize}`);
    // return response.json();
    
    // Mock 데이터
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return {
      success: true,
      data: {
        items: [],
        total: 0,
        page,
        pageSize,
      },
      error: null,
    };
  },

  async createMeasurement(dto: CreateMeasurementDto): Promise<ApiResponse<Measurement>> {
    // 실제 API 호출 시:
    // const response = await fetch(`${API_BASE_URL}/measurements`, {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(dto),
    // });
    // return response.json();
    
    // Mock 데이터
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const mockMeasurement: Measurement = {
      id: Math.floor(Math.random() * 10000),
      ...dto,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    return {
      success: true,
      data: mockMeasurement,
      error: null,
    };
  },

  async updateMeasurement(id: number, dto: Partial<CreateMeasurementDto>): Promise<ApiResponse<Measurement>> {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return {
      success: true,
      data: null,
      error: null,
    };
  },
};
