// 프레젠테이션 전체 데이터를 정의하는 JSON 스키마 타입 파일입니다.

/**
 * 강조 오버레이 스타일 종류
 * - highlighter: 텍스트 뒤를 지나가는 형광펜 스트로크
 * - circle: 손그림 동그라미 강조
 * - crossout: X 취소선
 */
export type HighlightStyle = 'highlighter' | 'circle' | 'crossout';

/**
 * 카드 내부 텍스트 요소
 */
export interface TextElement {
  id: string;
  type: 'text';
  content: string;
  variant?: 'heading' | 'body' | 'bullet' | 'quote';
  // 특정 스텝에서 강조 오버레이를 표시할 때 사용
  highlight?: {
    style: HighlightStyle;
    color?: string;
    /** 강조할 단어(지정하지 않으면 텍스트 전체를 강조) */
    targetWord?: string;
  };
}

/**
 * 막대 차트 한 항목의 데이터
 */
export interface ChartDataItem {
  label: string;
  value: number;
  highlight?: boolean; // 형광 노란색 강조 여부
}

/**
 * Rough.js 기반 손그림 막대 차트 요소
 */
export interface ChartElement {
  id: string;
  type: 'chart';
  chartType: 'bar-horizontal' | 'bar-vertical';
  title?: string;
  unit?: string;
  maxValue?: number;
  data: ChartDataItem[];
}

/**
 * 강조 콜아웃 박스 요소 (핵심 요약 상자)
 */
export interface CalloutElement {
  id: string;
  type: 'callout';
  content: string;
  color?: string;
}

export type CardElement = TextElement | ChartElement | CalloutElement;

/**
 * 참고 자료 팝업 카드 (노란 상단 라벨 + 일러스트/이미지)
 */
export interface ReferencePopupData {
  id: string;
  label: string;
  title: string;
  caption: string;
  illustration: 'brain-map' | 'retention-curve' | 'sketch-flow';
  imageUrl?: string;
}

/**
 * 캔버스 위에 배치되는 개별 손그림 카드
 */
export interface CardData {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  badge?: string;
  title: string;
  accentColor?: string;
  elements: CardElement[];
  popup?: ReferencePopupData;
}

/**
 * 카드와 카드를 잇는 연결 화살표의 부착 위치
 */
export type AnchorSide = 'top' | 'right' | 'bottom' | 'left';

/**
 * 카드 간 손그림 연결 화살표
 */
export interface ArrowData {
  id: string;
  fromCardId: string;
  toCardId: string;
  fromAnchor: AnchorSide;
  toAnchor: AnchorSide;
  label?: string;
}

/**
 * 발표 타임라인의 개별 스텝 액션 종류
 */
export type StepActionType =
  | 'focus-card' // 타겟 카드로 줌인하며 손그림 그리기
  | 'draw-arrow' // 이전 카드와 다음 카드를 잇는 화살표 그리기
  | 'highlight' // 특정 요소에 형광펜/동그라미/X 취소선 강조 오버레이 표시
  | 'show-popup' // 참고 자료 팝업 카드 겹쳐 표시
  | 'hide-popup' // 참고 자료 팝업 카드 퇴장
  | 'overview'; // 전체 보드가 한눈에 보이도록 자동 줌아웃

/**
 * 발표 진행 순서(스텝) 정의
 */
export interface StepData {
  id: string;
  type: StepActionType;
  targetCardId?: string;
  targetArrowId?: string;
  targetElementId?: string;
  description: string;
}

/**
 * 전체 프레젠테이션 JSON 최상위 구조
 */
export interface PresentationData {
  title: string;
  subtitle?: string;
  cards: CardData[];
  arrows: ArrowData[];
  steps: StepData[];
}
