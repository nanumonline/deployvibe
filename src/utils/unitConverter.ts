/**
 * 단위 변환 유틸리티
 * 레거시 시스템(인치)과 신규 시스템(cm) 간 변환 지원
 */

// 인치 → 센티미터 변환
export const inchToCm = (inch: number | undefined | null): number | undefined => {
  if (inch === undefined || inch === null || isNaN(inch)) return undefined;
  return Math.round(inch * 2.54 * 10) / 10;
};

// 센티미터 → 인치 변환
export const cmToInch = (cm: number | undefined | null): number | undefined => {
  if (cm === undefined || cm === null || isNaN(cm)) return undefined;
  return Math.round((cm / 2.54) * 10) / 10;
};

// 단위 포맷팅
export const formatMeasurement = (
  value: number | undefined | null,
  unit: 'cm' | 'inch',
  precision: number = 1
): string => {
  if (value === undefined || value === null || isNaN(value)) return '—';
  return `${value.toFixed(precision)} ${unit === 'cm' ? 'cm' : '"'}`;
};

// 단위 변환 옵션 타입
export type UnitPreference = 'cm' | 'inch' | 'both';

// 단위 표시 옵션
export interface UnitDisplayOptions {
  primary: 'cm' | 'inch';
  showBoth: boolean;
}

