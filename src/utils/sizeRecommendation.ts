import { BodyMeasurements, UniformSizes, UniformItem } from '@/types';

/**
 * 사이즈 추천 로직
 * 향후 ML 모델로 대체 가능하도록 인터페이스화
 */

export interface SizeRecommendation {
  size: string;
  confidence: 'high' | 'medium' | 'low';
  reason: string;
}

export interface SizeRecommendationEngine {
  recommendSize(
    uniformItem: UniformItem,
    bodyMeasurements: BodyMeasurements
  ): SizeRecommendation | null;
}

/**
 * 규칙 기반 사이즈 추천 엔진
 */
export class RuleBasedSizeRecommendation implements SizeRecommendationEngine {
  recommendSize(
    uniformItem: UniformItem,
    bodyMeasurements: BodyMeasurements
  ): SizeRecommendation | null {
    const { chest, height, weight } = bodyMeasurements;
    
    if (!chest || !height || !weight) {
      return null;
    }

    // 상의류 (점퍼, 셔츠 등)
    if (uniformItem.category === '상의' || uniformItem.category === '셔츠') {
      return this.recommendUpperBodySize(chest, height, uniformItem);
    }
    
    // 하의류 (바지)
    if (uniformItem.category === '하의') {
      return this.recommendLowerBodySize(bodyMeasurements.waist || 0, height, uniformItem);
    }

    return null;
  }

  private recommendUpperBodySize(
    chest: number,
    height: number,
    uniformItem: UniformItem
  ): SizeRecommendation {
    let recommendedSize = '';
    let confidence: 'high' | 'medium' | 'low' = 'high';
    let reason = '';
    
    // 가슴둘레 기반 사이즈 매칭 (더 세밀한 구간)
    if (chest < 88) {
      recommendedSize = '85';
    } else if (chest < 93) {
      recommendedSize = '90';
    } else if (chest < 98) {
      recommendedSize = '95';
    } else if (chest < 103) {
      recommendedSize = '100';
    } else if (chest < 108) {
      recommendedSize = '105';
    } else if (chest < 113) {
      recommendedSize = '110';
    } else if (chest < 118) {
      recommendedSize = '115';
    } else {
      recommendedSize = '120';
    }

    // 키와 가슴둘레 비율 분석
    const chestToHeightRatio = (chest / height) * 100;
    
    // 이상적인 비율: 55-60%
    if (chestToHeightRatio < 52 || chestToHeightRatio > 65) {
      confidence = 'medium';
      reason = `가슴둘레 ${chest}cm 기준 (체형 비율 고려)`;
    } else {
      reason = `가슴둘레 ${chest}cm, 키 ${height}cm - 최적 비율`;
    }
    
    // 극단적인 체형의 경우 신뢰도 낮춤
    if (height > 185 && chest < 95) {
      confidence = 'low';
      reason = `키 대비 가슴둘레가 작음 - 착용 후 확인 권장`;
    } else if (height < 165 && chest > 105) {
      confidence = 'low';
      reason = `키 대비 가슴둘레가 큼 - 착용 후 확인 권장`;
    }

    // 추천 사이즈가 가용 사이즈에 있는지 확인
    if (uniformItem.availableSizes && !uniformItem.availableSizes.includes(recommendedSize)) {
      // 가장 가까운 사이즈 찾기
      const availableSizesNum = uniformItem.availableSizes.map(s => parseInt(s));
      const targetSize = parseInt(recommendedSize);
      const closest = availableSizesNum.reduce((prev, curr) => 
        Math.abs(curr - targetSize) < Math.abs(prev - targetSize) ? curr : prev
      );
      recommendedSize = closest.toString();
      confidence = 'medium';
      reason += ` (가용 사이즈 중 ${recommendedSize} 선택)`;
    }

    return {
      size: recommendedSize,
      confidence,
      reason,
    };
  }

  private recommendLowerBodySize(
    waist: number,
    height: number,
    uniformItem: UniformItem
  ): SizeRecommendation {
    let recommendedSize = '';
    let confidence: 'high' | 'medium' | 'low' = 'high';
    let reason = '';
    
    // 허리둘레 기반 사이즈 매칭 (인치) - 더 세밀한 구간
    const waistInches = Math.round(waist / 2.54);
    
    if (waistInches < 29) {
      recommendedSize = '28';
    } else if (waistInches < 31) {
      recommendedSize = '30';
    } else if (waistInches < 33) {
      recommendedSize = '32';
    } else if (waistInches < 35) {
      recommendedSize = '34';
    } else if (waistInches < 37) {
      recommendedSize = '36';
    } else if (waistInches < 39) {
      recommendedSize = '38';
    } else {
      recommendedSize = '40';
    }

    // 허리둘레와 키 비율 분석
    const waistToHeightRatio = (waist / height) * 100;
    
    // 이상적인 비율: 45-52%
    if (waistToHeightRatio < 43 || waistToHeightRatio > 55) {
      confidence = 'medium';
      reason = `허리둘레 ${waist}cm (${waistInches}") - 체형 비율 고려`;
    } else {
      reason = `허리둘레 ${waist}cm (${waistInches}"), 키 ${height}cm - 최적 비율`;
    }

    // 극단적인 체형 경고
    if (height > 185 && waistInches < 32) {
      confidence = 'low';
      reason = `키 대비 허리가 가늘어 다리 길이 확인 필요`;
    } else if (height < 165 && waistInches > 36) {
      confidence = 'low';
      reason = `키 대비 허리둘레가 큼 - 착용 후 확인 권장`;
    }

    // 추천 사이즈가 가용 사이즈에 있는지 확인
    if (uniformItem.availableSizes && !uniformItem.availableSizes.includes(recommendedSize)) {
      const availableSizesNum = uniformItem.availableSizes.map(s => parseInt(s));
      const targetSize = parseInt(recommendedSize);
      const closest = availableSizesNum.reduce((prev, curr) => 
        Math.abs(curr - targetSize) < Math.abs(prev - targetSize) ? curr : prev
      );
      recommendedSize = closest.toString();
      confidence = 'medium';
      reason += ` (가용 사이즈 중 ${recommendedSize} 선택)`;
    }

    return {
      size: recommendedSize,
      confidence,
      reason,
    };
  }
}

/**
 * 전역 사이즈 추천 함수
 */
export const calculateRecommendedSize = (
  uniformItem: UniformItem,
  bodyMeasurements: BodyMeasurements
): SizeRecommendation | null => {
  const engine = new RuleBasedSizeRecommendation();
  return engine.recommendSize(uniformItem, bodyMeasurements);
};
