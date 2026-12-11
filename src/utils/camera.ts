import { ArrowData, CardData } from '../types/presentation';

/**
 * 카메라 변환(Transform) 상태 타입
 * - x, y: CSS translate(x px, y px) 이동량
 * - scale: 확대/축소 배율
 */
export interface CameraTransform {
  x: number;
  y: number;
  scale: number;
}

/**
 * 특정 카드가 화면 중앙에 예쁘게 줌인되도록 카메라 좌표를 계산합니다.
 */
export function computeCardFocusCamera(
  card: CardData,
  viewportWidth: number,
  viewportHeight: number
): CameraTransform {
  // 하단 컨트롤 바를 고려해 세로 여백을 조금 더 넉넉하게 확보합니다.
  const paddingRatioX = 0.78;
  const paddingRatioY = 0.72;

  // 리본 배너가 카드 위로 살짝 돌출되므로 높이에 여유분(48px)을 더합니다.
  const effectiveHeight = card.height + 48;
  const scaleX = (viewportWidth * paddingRatioX) / card.width;
  const scaleY = (viewportHeight * paddingRatioY) / effectiveHeight;

  // 너무 과도하게 확대되지 않도록 최대 배율을 1.75로 제한합니다.
  const scale = Math.min(scaleX, scaleY, 1.75);

  const centerX = card.x + card.width / 2;
  const centerY = card.y + card.height / 2 - 10;

  return {
    x: viewportWidth / 2 - centerX * scale,
    y: viewportHeight / 2 - centerY * scale - 12,
    scale,
  };
}

/**
 * 화살표를 그릴 때 출발 카드와 도착 카드 사이가 한눈에 보이도록 카메라를 부드럽게 맞춥니다.
 */
export function computeArrowFocusCamera(
  arrow: ArrowData,
  cards: CardData[],
  viewportWidth: number,
  viewportHeight: number
): CameraTransform {
  const fromCard = cards.find((c) => c.id === arrow.fromCardId);
  const toCard = cards.find((c) => c.id === arrow.toCardId);

  if (!fromCard || !toCard) {
    return computeOverviewCamera(cards, viewportWidth, viewportHeight);
  }

  const minX = Math.min(fromCard.x, toCard.x);
  const minY = Math.min(fromCard.y, toCard.y);
  const maxX = Math.max(fromCard.x + fromCard.width, toCard.x + toCard.width);
  const maxY = Math.max(fromCard.y + fromCard.height, toCard.y + toCard.height);

  const boxWidth = maxX - minX;
  const boxHeight = maxY - minY;
  const centerX = minX + boxWidth / 2;
  const centerY = minY + boxHeight / 2;

  const scaleX = (viewportWidth * 0.82) / boxWidth;
  const scaleY = (viewportHeight * 0.74) / boxHeight;
  const scale = Math.min(scaleX, scaleY, 1.15);

  return {
    x: viewportWidth / 2 - centerX * scale,
    y: viewportHeight / 2 - centerY * scale - 10,
    scale,
  };
}

/**
 * 모든 카드의 Bounding Box(외접 사각형)를 계산하여
 * 전체 화이트보드 캔버스가 한눈에 들어오도록 자동 줌아웃(Overview) 좌표를 계산합니다.
 */
export function computeOverviewCamera(
  cards: CardData[],
  viewportWidth: number,
  viewportHeight: number
): CameraTransform {
  if (cards.length === 0) {
    return { x: 0, y: 0, scale: 1 };
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const card of cards) {
    minX = Math.min(minX, card.x);
    minY = Math.min(minY, card.y - 36); // 상단 리본 영역 포함
    maxX = Math.max(maxX, card.x + card.width);
    maxY = Math.max(maxY, card.y + card.height);
  }

  const boxWidth = Math.max(maxX - minX, 200);
  const boxHeight = Math.max(maxY - minY, 200);
  const centerX = minX + boxWidth / 2;
  const centerY = minY + boxHeight / 2;

  const scaleX = (viewportWidth * 0.88) / boxWidth;
  const scaleY = (viewportHeight * 0.78) / boxHeight;
  const scale = Math.min(scaleX, scaleY, 1.1);

  return {
    x: viewportWidth / 2 - centerX * scale,
    y: viewportHeight / 2 - centerY * scale - 14,
    scale,
  };
}
