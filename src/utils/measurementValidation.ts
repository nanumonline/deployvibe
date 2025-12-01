// @ts-nocheck
import { inchToCm } from './unitConverter';

export interface ValidationRule {
  field: string;
  min?: number;
  max?: number;
  unit: 'inch' | 'cm';
  message: string;
}

export const measurementValidationRules: ValidationRule[] = [
  {
    field: 'WonMOK',
    min: 12,
    max: 22,
    unit: 'inch',
    message: '목둘레는 12~22 인치 범위가 일반적입니다.',
  },
  {
    field: 'GaSeum',
    min: 30,
    max: 50,
    unit: 'inch',
    message: '가슴둘레는 30~50 인치 범위가 일반적입니다.',
  },
  {
    field: 'EoKae',
    min: 15,
    max: 25,
    unit: 'inch',
    message: '어깨너비는 15~25 인치 범위가 일반적입니다.',
  },
  {
    field: 'SoMae',
    min: 24,
    max: 36,
    unit: 'inch',
    message: '소매길이는 24~36 인치 범위가 일반적입니다.',
  },
  {
    field: 'HeoRi',
    min: 24,
    max: 42,
    unit: 'inch',
    message: '허리둘레는 24~42 인치 범위가 일반적입니다.',
  },
  {
    field: 'HIP',
    min: 32,
    max: 48,
    unit: 'inch',
    message: '엉덩이둘레는 32~48 인치 범위가 일반적입니다.',
  },
];

export const validateMeasurement = (
  field: string,
  value: string | undefined
): { valid: boolean; message?: string } => {
  if (!value) return { valid: true };

  const rule = measurementValidationRules.find((r) => r.field === field);
  if (!rule) return { valid: true };

  const numValue = parseFloat(value);
  if (isNaN(numValue)) {
    return { valid: false, message: '숫자를 입력해주세요.' };
  }

  if (rule.min !== undefined && numValue < rule.min) {
    return {
      valid: false,
      message: `${rule.message} (현재: ${numValue} ${rule.unit})`,
    };
  }

  if (rule.max !== undefined && numValue > rule.max) {
    return {
      valid: false,
      message: `${rule.message} (현재: ${numValue} ${rule.unit})`,
    };
  }

  return { valid: true };
};

export const suggestSize = (
  chestInch?: string,
  waistInch?: string,
  hipInch?: string
): {
  topSize?: string;
  bottomSize?: string;
  reason: string;
} => {
  const chestCm = chestInch ? inchToCm(chestInch) : undefined;
  const waistCm = waistInch ? inchToCm(waistInch) : undefined;
  const hipCm = hipInch ? inchToCm(hipInch) : undefined;

  let topSize: string | undefined;
  let bottomSize: string | undefined;
  let reason = '';

  // 상의 사이즈 추천
  if (chestCm) {
    if (chestCm < 88) topSize = '90';
    else if (chestCm < 93) topSize = '95';
    else if (chestCm < 98) topSize = '100';
    else if (chestCm < 103) topSize = '105';
    else if (chestCm < 108) topSize = '110';
    else topSize = '115';
    reason += `가슴둘레 ${chestCm.toFixed(1)}cm 기준 `;
  }

  // 하의 사이즈 추천
  if (waistCm && hipCm) {
    const avgSize = (waistCm + hipCm) / 2;
    if (avgSize < 80) bottomSize = '28';
    else if (avgSize < 85) bottomSize = '30';
    else if (avgSize < 90) bottomSize = '32';
    else if (avgSize < 95) bottomSize = '34';
    else if (avgSize < 100) bottomSize = '36';
    else bottomSize = '38';
    reason += `허리/엉덩이 평균 ${avgSize.toFixed(1)}cm 기준`;
  }

  return { topSize, bottomSize, reason };
};

