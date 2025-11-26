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
    let confidence: 'high' | 'medium' | 'low' = 'medium';
    
    // 가슴둘레 기반 사이즈 매칭
    if (chest < 92) {
      recommendedSize = '90';
    } else if (chest < 97) {
      recommendedSize = '95';
    } else if (chest < 102) {
      recommendedSize = '100';
    } else if (chest < 107) {
      recommendedSize = '105';
    } else if (chest < 112) {
      recommendedSize = '110';
    } else {
      recommendedSize = '115';
    }

    // 키를 고려한 보정
    if (height > 180 && chest < 100) {
      confidence = 'low';
    }
    
    if (height < 165 && chest > 100) {
      confidence = 'low';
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
      confidence = 'low';
    }

    return {
      size: recommendedSize,
      confidence,
      reason: `가슴둘레 ${chest}cm 기준으로 추천`,
    };
  }

  private recommendLowerBodySize(
    waist: number,
    height: number,
    uniformItem: UniformItem
  ): SizeRecommendation {
    let recommendedSize = '';
    let confidence: 'high' | 'medium' | 'low' = 'medium';
    
    // 허리둘레 기반 사이즈 매칭 (인치)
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
    } else {
      recommendedSize = '38';
    }

    // 추천 사이즈가 가용 사이즈에 있는지 확인
    if (uniformItem.availableSizes && !uniformItem.availableSizes.includes(recommendedSize)) {
      const availableSizesNum = uniformItem.availableSizes.map(s => parseInt(s));
      const targetSize = parseInt(recommendedSize);
      const closest = availableSizesNum.reduce((prev, curr) => 
        Math.abs(curr - targetSize) < Math.abs(prev - targetSize) ? curr : prev
      );
      recommendedSize = closest.toString();
      confidence = 'low';
    }

    return {
      size: recommendedSize,
      confidence,
      reason: `허리둘레 ${waist}cm (${waistInches}인치) 기준으로 추천`,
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
