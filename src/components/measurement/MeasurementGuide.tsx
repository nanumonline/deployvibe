import { Card } from '@/components/ui/card';
import { Ruler, X } from 'lucide-react';

export interface MeasurementGuideData {
  title: string;
  description: string;
  instructions: string[];
  tips: string[];
}

export const measurementGuides: Record<string, MeasurementGuideData> = {
  height: {
    title: '키 측정',
    description: '신발을 벗고 벽에 등을 대고 서서 측정합니다.',
    instructions: [
      '벽이나 키 측정기에 등을 곧게 대고 섭니다',
      '발뒤꿈치, 엉덩이, 어깨가 벽에 닿도록 합니다',
      '시선은 정면을 향하고 턱은 지면과 평행하게 합니다',
      '머리 정수리부터 바닥까지의 거리를 측정합니다',
    ],
    tips: [
      '아침에 측정하면 가장 정확합니다 (하루 중 키가 약간씩 변할 수 있음)',
      '신발을 벗고 측정하세요',
    ],
  },
  weight: {
    title: '몸무게 측정',
    description: '체중계에 올라가 몸무게를 측정합니다.',
    instructions: [
      '가벼운 옷을 입은 상태로 측정합니다',
      '체중계를 평평한 바닥에 놓습니다',
      '발을 어깨 너비로 벌리고 똑바로 섭니다',
      '움직이지 않고 수치가 안정될 때까지 기다립니다',
    ],
    tips: [
      '매일 같은 시간에 측정하면 일관성이 있습니다',
      '식사 전 아침에 측정하는 것이 가장 정확합니다',
    ],
  },
  chest: {
    title: '가슴둘레 측정',
    description: '겨드랑이 아래 가장 넓은 부분을 측정합니다.',
    instructions: [
      '줄자를 등 뒤로 돌려 가슴의 가장 넓은 부분에 댑니다',
      '팔은 자연스럽게 내린 상태로 측정합니다',
      '숨을 편안하게 내쉰 상태에서 측정합니다',
      '줄자가 지면과 평행하고 너무 조이지 않게 합니다',
    ],
    tips: [
      '옷은 얇은 티셔츠 정도만 입고 측정하세요',
      '줄자가 등 뒤에서 돌아올 때 비틀리지 않도록 주의하세요',
    ],
  },
  waist: {
    title: '허리둘레 측정',
    description: '배꼽 위 가장 좁은 부분을 측정합니다.',
    instructions: [
      '발을 모으고 똑바로 섭니다',
      '갈비뼈 아래와 골반 위 사이의 가장 좁은 부분을 찾습니다',
      '숨을 편안하게 내쉰 상태에서 측정합니다',
      '줄자가 지면과 평행하게 유지되도록 합니다',
    ],
    tips: [
      '배에 힘을 주거나 숨을 참지 마세요',
      '측정 전 벨트나 두꺼운 옷은 벗으세요',
    ],
  },
  hip: {
    title: '엉덩이둘레 측정',
    description: '엉덩이의 가장 넓은 부분을 측정합니다.',
    instructions: [
      '발을 모으고 똑바로 섭니다',
      '엉덩이의 가장 돌출된 부분에 줄자를 댑니다',
      '줄자가 지면과 평행하게 유지합니다',
      '거울을 보며 줄자가 바르게 위치했는지 확인합니다',
    ],
    tips: [
      '옆에서 봤을 때 가장 튀어나온 부분이 측정점입니다',
      '주머니에 물건이 있다면 비우고 측정하세요',
    ],
  },
  shoulder: {
    title: '어깨너비 측정',
    description: '양쪽 어깨 끝점 사이의 거리를 측정합니다.',
    instructions: [
      '편안하게 서서 어깨의 힘을 뺍니다',
      '한쪽 어깨 끝에서 반대쪽 어깨 끝까지 측정합니다',
      '줄자는 등 뒤로 자연스러운 곡선을 따라 댑니다',
      '어깨뼈의 가장 바깥쪽 돌출 부분이 기준점입니다',
    ],
    tips: [
      '다른 사람의 도움을 받으면 더 정확합니다',
      '어깨를 앞으로 말거나 뒤로 젖히지 마세요',
    ],
  },
  armLength: {
    title: '팔길이 측정',
    description: '어깨 끝에서 손목까지의 길이를 측정합니다.',
    instructions: [
      '팔을 자연스럽게 옆으로 내립니다',
      '어깨 끝 뼈에서 손목 뼈까지 측정합니다',
      '팔꿈치는 자연스럽게 약간 구부러진 상태로 유지합니다',
      '줄자는 팔의 바깥쪽 라인을 따라 댑니다',
    ],
    tips: [
      '팔을 너무 펴거나 구부리지 말고 자연스러운 자세를 유지하세요',
      '손목시계가 있다면 벗고 측정하세요',
    ],
  },
  legLength: {
    title: '다리길이 측정',
    description: '허리에서 발목까지의 길이를 측정합니다.',
    instructions: [
      '발을 어깨 너비로 벌리고 똑바로 섭니다',
      '허리 옆 부분(골반 위쪽)에서 시작합니다',
      '줄자를 다리 바깥쪽을 따라 발목까지 내립니다',
      '발목뼈 바로 아래까지 측정합니다',
    ],
    tips: [
      '신발을 벗고 측정하세요',
      '다른 사람의 도움을 받으면 더 정확합니다',
    ],
  },
  neck: {
    title: '목둘레 측정',
    description: '목의 가장 가는 부분을 측정합니다.',
    instructions: [
      '편안하게 서서 시선은 정면을 향합니다',
      '목의 가장 가는 부분(아담의 사과 아래)에 줄자를 댑니다',
      '줄자와 목 사이에 손가락 하나 정도의 여유를 둡니다',
      '너무 조이지 않게 자연스럽게 측정합니다',
    ],
    tips: [
      '셔츠 착용 시 편안함을 위해 약간의 여유를 두고 측정하세요',
      '목을 앞으로 빼거나 뒤로 젖히지 마세요',
    ],
  },
};

interface MeasurementGuideTooltipProps {
  bodyPart: string;
  onClose: () => void;
}

export function MeasurementGuideTooltip({ bodyPart, onClose }: MeasurementGuideTooltipProps) {
  const guide = measurementGuides[bodyPart];

  if (!guide) return null;

  return (
    <Card className="glass-card p-6 max-w-md animate-scale-in">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10 border border-primary/30">
              <Ruler className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-foreground">{guide.title}</h3>
              <p className="text-sm text-muted-foreground">{guide.description}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-secondary/50 rounded transition-colors"
            aria-label="닫기"
          >
            <X className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>

        {/* Instructions */}
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-foreground uppercase tracking-wide">
            측정 방법
          </h4>
          <ol className="space-y-2 list-decimal list-inside">
            {guide.instructions.map((instruction, index) => (
              <li key={index} className="text-sm text-foreground/90">
                <span className="ml-2">{instruction}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Tips */}
        <div className="space-y-2 pt-4 border-t border-border/30">
          <h4 className="text-sm font-semibold text-primary uppercase tracking-wide flex items-center gap-2">
            <span className="text-lg">💡</span>
            주의사항
          </h4>
          <ul className="space-y-2">
            {guide.tips.map((tip, index) => (
              <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                <span className="text-primary">•</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}
