import { ApiResponse, Measurement, CreateMeasurementDto, PaginatedResponse } from '@/types';
import { supabase } from '@/integrations/supabase/client';

export const measurementService = {
  async getMeasurementHistory(
    officerId: number,
    page = 1,
    pageSize = 20
  ): Promise<ApiResponse<PaginatedResponse<Measurement>>> {
    try {
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;

      const { data, error, count } = await supabase
        .from('measurements')
        .select('*', { count: 'exact' })
        .eq('officer_id', officerId)
        .order('measurement_date', { ascending: false })
        .range(from, to);

      if (error) {
        return {
          success: false,
          data: null,
          error: { code: 'DB_ERROR', message: error.message },
        };
      }

      return {
        success: true,
        data: {
          items: data.map(item => ({
            id: item.id,
            officerId: item.officer_id,
            measuredAt: item.measurement_date,
            measuredBy: item.measured_by || undefined,
            body: {
              height: item.height || undefined,
              weight: item.weight || undefined,
              neck: item.neck || undefined,
              chest: item.chest || undefined,
              waist: item.waist || undefined,
              hip: item.hip || undefined,
              shoulder: item.shoulder_width || undefined,
              armLength: item.arm_length || undefined,
              legLength: item.leg_length || undefined,
            },
            uniformSizes: {},
            notes: item.notes || undefined,
            createdAt: item.created_at,
            updatedAt: item.updated_at,
          })),
          total: count || 0,
          page,
          pageSize,
        },
        error: null,
      };
    } catch (err) {
      return {
        success: false,
        data: null,
        error: { code: 'UNKNOWN_ERROR', message: err instanceof Error ? err.message : 'Unknown error' },
      };
    }
  },

  async createMeasurement(dto: CreateMeasurementDto): Promise<ApiResponse<Measurement>> {
    try {
      const { data, error } = await supabase
        .from('measurements')
        .insert({
          officer_id: dto.officerId,
          measured_by: dto.measuredBy || null,
          measurement_date: dto.measuredAt,
          height: dto.body.height || null,
          weight: dto.body.weight || null,
          chest: dto.body.chest || null,
          waist: dto.body.waist || null,
          hip: dto.body.hip || null,
          shoulder_width: dto.body.shoulder || null,
          arm_length: dto.body.armLength || null,
          leg_length: dto.body.legLength || null,
          neck: dto.body.neck || null,
          notes: dto.notes || null,
        })
        .select()
        .single();

      if (error) {
        return {
          success: false,
          data: null,
          error: { code: 'DB_ERROR', message: error.message },
        };
      }

      return {
        success: true,
        data: {
          id: data.id,
          officerId: data.officer_id,
          measuredAt: data.measurement_date,
          measuredBy: data.measured_by || undefined,
          body: {
            height: data.height || undefined,
            weight: data.weight || undefined,
            neck: data.neck || undefined,
            chest: data.chest || undefined,
            waist: data.waist || undefined,
            hip: data.hip || undefined,
            shoulder: data.shoulder_width || undefined,
            armLength: data.arm_length || undefined,
            legLength: data.leg_length || undefined,
          },
          uniformSizes: dto.uniformSizes,
          notes: data.notes || undefined,
          createdAt: data.created_at,
          updatedAt: data.updated_at,
        },
        error: null,
      };
    } catch (err) {
      return {
        success: false,
        data: null,
        error: { code: 'UNKNOWN_ERROR', message: err instanceof Error ? err.message : 'Unknown error' },
      };
    }
  },

  async updateMeasurement(id: number, dto: Partial<CreateMeasurementDto>): Promise<ApiResponse<Measurement>> {
    try {
      const updateData: any = {};
      if (dto.measuredBy !== undefined) updateData.measured_by = dto.measuredBy;
      if (dto.measuredAt !== undefined) updateData.measurement_date = dto.measuredAt;
      if (dto.body) {
        if (dto.body.height !== undefined) updateData.height = dto.body.height;
        if (dto.body.weight !== undefined) updateData.weight = dto.body.weight;
        if (dto.body.chest !== undefined) updateData.chest = dto.body.chest;
        if (dto.body.waist !== undefined) updateData.waist = dto.body.waist;
        if (dto.body.hip !== undefined) updateData.hip = dto.body.hip;
        if (dto.body.shoulder !== undefined) updateData.shoulder_width = dto.body.shoulder;
        if (dto.body.armLength !== undefined) updateData.arm_length = dto.body.armLength;
        if (dto.body.legLength !== undefined) updateData.leg_length = dto.body.legLength;
        if (dto.body.neck !== undefined) updateData.neck = dto.body.neck;
      }
      if (dto.notes !== undefined) updateData.notes = dto.notes;

      const { data, error } = await supabase
        .from('measurements')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        return {
          success: false,
          data: null,
          error: { code: 'DB_ERROR', message: error.message },
        };
      }

      return {
        success: true,
        data: {
          id: data.id,
          officerId: data.officer_id,
          measuredAt: data.measurement_date,
          measuredBy: data.measured_by || undefined,
          body: {
            height: data.height || undefined,
            weight: data.weight || undefined,
            neck: data.neck || undefined,
            chest: data.chest || undefined,
            waist: data.waist || undefined,
            hip: data.hip || undefined,
            shoulder: data.shoulder_width || undefined,
            armLength: data.arm_length || undefined,
            legLength: data.leg_length || undefined,
          },
          uniformSizes: dto.uniformSizes || {},
          notes: data.notes || undefined,
          createdAt: data.created_at,
          updatedAt: data.updated_at,
        },
        error: null,
      };
    } catch (err) {
      return {
        success: false,
        data: null,
        error: { code: 'UNKNOWN_ERROR', message: err instanceof Error ? err.message : 'Unknown error' },
      };
    }
  },
};
