import { create } from 'zustand';
import {
  CardData,
  CardElement,
  PresentationData,
  StepActionType,
  StepData,
} from '../types/presentation';
import { samplePresentation } from '../data/samplePresentation';

export type AppMode = 'present' | 'edit';

interface PresentationStore {
  /** 현재 로드된 프레젠테이션 전체 JSON 데이터 */
  presentation: PresentationData;
  /** 현재 실행 중인 스텝 인덱스 (0부터 시작) */
  currentStepIndex: number;
  /** 현재 모드 ('present': 발표 모드, 'edit': 에디터 모드) */
  mode: AppMode;
  /** 현재 스텝 전환 방향 (앞으로 갈 때만 드로잉 애니메이션 재생에 활용) */
  lastDirection: 'forward' | 'backward' | 'jump';
  /** 전체 보기(Overview) 강제 토글 상태 */
  isManualOverview: boolean;

  // --- 에디터 모드 전용 선택 상태 ---
  /** 에디터에서 현재 선택된 카드 ID */
  selectedCardId: string | null;
  /** 에디터에서 현재 선택된 스텝 ID */
  selectedStepId: string | null;

  // --- 발표 모드 액션 ---
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (index: number) => void;
  restart: () => void;
  toggleManualOverview: () => void;
  setMode: (mode: AppMode) => void;
  setPresentation: (data: PresentationData) => void;
  resetToSample: () => void;

  // --- 에디터: 카드 관리 액션 ---
  selectCard: (cardId: string | null) => void;
  moveCard: (cardId: string, x: number, y: number) => void;
  updateCard: (cardId: string, patch: Partial<CardData>) => void;
  addCard: () => void;
  deleteCard: (cardId: string) => void;

  // --- 에디터: 카드 내부 요소 관리 액션 ---
  updateElement: (
    cardId: string,
    elementId: string,
    updater: (el: CardElement) => CardElement
  ) => void;
  addElement: (cardId: string, type: 'text' | 'chart' | 'callout') => void;
  deleteElement: (cardId: string, elementId: string) => void;

  // --- 에디터: 스텝(타임라인) 관리 액션 ---
  selectStep: (stepId: string | null) => void;
  addStep: (type: StepActionType) => void;
  updateStep: (stepId: string, patch: Partial<StepData>) => void;
  deleteStep: (stepId: string) => void;
  moveStep: (index: number, direction: 'up' | 'down') => void;
}

/**
 * 간단한 고유 ID 생성 도우미
 */
function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}

export const usePresentationStore = create<PresentationStore>((set, get) => ({
  presentation: samplePresentation,
  currentStepIndex: 0,
  mode: 'present',
  lastDirection: 'forward',
  isManualOverview: false,
  selectedCardId: samplePresentation.cards[0]?.id ?? null,
  selectedStepId: samplePresentation.steps[0]?.id ?? null,

  // ================= 발표 모드 액션 =================
  nextStep: () => {
    const { currentStepIndex, presentation } = get();
    if (currentStepIndex < presentation.steps.length - 1) {
      set({
        currentStepIndex: currentStepIndex + 1,
        lastDirection: 'forward',
        isManualOverview: false,
      });
    }
  },

  prevStep: () => {
    const { currentStepIndex } = get();
    if (currentStepIndex > 0) {
      set({
        currentStepIndex: currentStepIndex - 1,
        lastDirection: 'backward',
        isManualOverview: false,
      });
    }
  },

  goToStep: (index: number) => {
    const { presentation, currentStepIndex } = get();
    const clamped = Math.max(0, Math.min(index, presentation.steps.length - 1));
    set({
      currentStepIndex: clamped,
      lastDirection: clamped >= currentStepIndex ? 'forward' : 'backward',
      isManualOverview: false,
    });
  },

  restart: () => {
    set({
      currentStepIndex: 0,
      lastDirection: 'forward',
      isManualOverview: false,
    });
  },

  toggleManualOverview: () => {
    set((state) => ({ isManualOverview: !state.isManualOverview }));
  },

  setMode: (mode: AppMode) => {
    const { presentation, selectedCardId } = get();
    set({
      mode,
      isManualOverview: false,
      selectedCardId:
        selectedCardId ?? presentation.cards[0]?.id ?? null,
    });
  },

  setPresentation: (data: PresentationData) => {
    set({
      presentation: data,
      currentStepIndex: 0,
      lastDirection: 'forward',
      isManualOverview: false,
      selectedCardId: data.cards[0]?.id ?? null,
      selectedStepId: data.steps[0]?.id ?? null,
    });
  },

  resetToSample: () => {
    set({
      presentation: samplePresentation,
      currentStepIndex: 0,
      lastDirection: 'forward',
      isManualOverview: false,
      selectedCardId: samplePresentation.cards[0]?.id ?? null,
      selectedStepId: samplePresentation.steps[0]?.id ?? null,
    });
  },

  // ================= 에디터: 카드 관리 =================
  selectCard: (cardId) => set({ selectedCardId: cardId }),

  moveCard: (cardId, x, y) =>
    set((state) => ({
      presentation: {
        ...state.presentation,
        cards: state.presentation.cards.map((card) =>
          card.id === cardId
            ? { ...card, x: Math.round(x), y: Math.round(y) }
            : card
        ),
      },
    })),

  updateCard: (cardId, patch) =>
    set((state) => ({
      presentation: {
        ...state.presentation,
        cards: state.presentation.cards.map((card) =>
          card.id === cardId ? { ...card, ...patch } : card
        ),
      },
    })),

  addCard: () =>
    set((state) => {
      const count = state.presentation.cards.length;
      const newCardId = makeId('card');
      // 기존 카드들과 겹치지 않도록 우측/하단에 자연스럽게 배치
      const newCard: CardData = {
        id: newCardId,
        x: 160 + (count % 3) * 520,
        y: 160 + Math.floor(count / 3) * 440,
        width: 440,
        height: 360,
        badge: `0${count + 1} · NEW`,
        title: `새 카드 ${count + 1}`,
        accentColor: '#FFE55C',
        elements: [
          {
            id: makeId('el'),
            type: 'text',
            variant: 'heading',
            content: '여기에 핵심 제목을 입력하세요.',
          },
          {
            id: makeId('el'),
            type: 'text',
            variant: 'bullet',
            content: '우측 속성 패널에서 내용을 자유롭게 수정할 수 있습니다.',
          },
        ],
      };

      const newStep: StepData = {
        id: makeId('step'),
        type: 'focus-card',
        targetCardId: newCardId,
        description: `${newCard.title} 카드 등장`,
      };

      return {
        presentation: {
          ...state.presentation,
          cards: [...state.presentation.cards, newCard],
          steps: [...state.presentation.steps, newStep],
        },
        selectedCardId: newCardId,
        selectedStepId: newStep.id,
      };
    }),

  deleteCard: (cardId) =>
    set((state) => {
      const remainingCards = state.presentation.cards.filter(
        (c) => c.id !== cardId
      );
      const remainingArrows = state.presentation.arrows.filter(
        (a) => a.fromCardId !== cardId && a.toCardId !== cardId
      );
      const remainingSteps = state.presentation.steps.filter(
        (s) => s.targetCardId !== cardId
      );
      const nextStepIdx = Math.min(
        state.currentStepIndex,
        Math.max(0, remainingSteps.length - 1)
      );

      return {
        presentation: {
          ...state.presentation,
          cards: remainingCards,
          arrows: remainingArrows,
          steps: remainingSteps,
        },
        currentStepIndex: nextStepIdx,
        selectedCardId:
          state.selectedCardId === cardId
            ? remainingCards[0]?.id ?? null
            : state.selectedCardId,
      };
    }),

  // ================= 에디터: 카드 내부 요소 관리 =================
  updateElement: (cardId, elementId, updater) =>
    set((state) => ({
      presentation: {
        ...state.presentation,
        cards: state.presentation.cards.map((card) => {
          if (card.id !== cardId) return card;
          return {
            ...card,
            elements: card.elements.map((el) =>
              el.id === elementId ? updater(el) : el
            ),
          };
        }),
      },
    })),

  addElement: (cardId, type) =>
    set((state) => {
      let newEl: CardElement;
      if (type === 'text') {
        newEl = {
          id: makeId('el'),
          type: 'text',
          variant: 'bullet',
          content: '새 텍스트 항목입니다.',
        };
      } else if (type === 'callout') {
        newEl = {
          id: makeId('el'),
          type: 'callout',
          content: '강조할 핵심 요약 문장을 입력하세요.',
          color: '#FFE55C',
        };
      } else {
        newEl = {
          id: makeId('el'),
          type: 'chart',
          chartType: 'bar-horizontal',
          title: '새 막대 차트',
          unit: '%',
          maxValue: 100,
          data: [
            { label: '항목 A', value: 35 },
            { label: '항목 B', value: 75, highlight: true },
          ],
        };
      }

      return {
        presentation: {
          ...state.presentation,
          cards: state.presentation.cards.map((card) =>
            card.id === cardId
              ? { ...card, elements: [...card.elements, newEl] }
              : card
          ),
        },
      };
    }),

  deleteElement: (cardId, elementId) =>
    set((state) => ({
      presentation: {
        ...state.presentation,
        cards: state.presentation.cards.map((card) =>
          card.id === cardId
            ? {
                ...card,
                elements: card.elements.filter((el) => el.id !== elementId),
              }
            : card
        ),
        // 해당 요소를 가리키던 highlight 스텝도 정리
        steps: state.presentation.steps.filter(
          (s) => s.targetElementId !== elementId
        ),
      },
    })),

  // ================= 에디터: 스텝(타임라인) 관리 =================
  selectStep: (stepId) => set({ selectedStepId: stepId }),

  addStep: (type) =>
    set((state) => {
      const firstCardId =
        state.selectedCardId ?? state.presentation.cards[0]?.id;
      const firstArrowId = state.presentation.arrows[0]?.id;
      const targetCard = state.presentation.cards.find(
        (c) => c.id === firstCardId
      );
      const firstTextEl = targetCard?.elements.find((e) => e.type === 'text');

      const defaultDescMap: Record<StepActionType, string> = {
        'focus-card': '카드 포커스 및 드로잉',
        'draw-arrow': '연결 화살표 그리기',
        highlight: '핵심 키워드 강조 표시',
        'show-popup': '참고 자료 팝업 표시',
        'hide-popup': '참고 자료 팝업 퇴장',
        overview: '전체 보드 자동 줌아웃',
      };

      const newStep: StepData = {
        id: makeId('step'),
        type,
        targetCardId: type === 'overview' ? undefined : firstCardId,
        targetArrowId: type === 'draw-arrow' ? firstArrowId : undefined,
        targetElementId: type === 'highlight' ? firstTextEl?.id : undefined,
        description: defaultDescMap[type],
      };

      return {
        presentation: {
          ...state.presentation,
          steps: [...state.presentation.steps, newStep],
        },
        selectedStepId: newStep.id,
      };
    }),

  updateStep: (stepId, patch) =>
    set((state) => ({
      presentation: {
        ...state.presentation,
        steps: state.presentation.steps.map((step) =>
          step.id === stepId ? { ...step, ...patch } : step
        ),
      },
    })),

  deleteStep: (stepId) =>
    set((state) => {
      const nextSteps = state.presentation.steps.filter((s) => s.id !== stepId);
      const nextIdx = Math.min(
        state.currentStepIndex,
        Math.max(0, nextSteps.length - 1)
      );
      return {
        presentation: {
          ...state.presentation,
          steps: nextSteps,
        },
        currentStepIndex: nextIdx,
        selectedStepId:
          state.selectedStepId === stepId
            ? nextSteps[0]?.id ?? null
            : state.selectedStepId,
      };
    }),

  moveStep: (index, direction) =>
    set((state) => {
      const steps = [...state.presentation.steps];
      const targetIdx = direction === 'up' ? index - 1 : index + 1;
      if (targetIdx < 0 || targetIdx >= steps.length) return state;

      // 두 스텝의 위치를 맞바꿈
      const temp = steps[index];
      steps[index] = steps[targetIdx];
      steps[targetIdx] = temp;

      return {
        presentation: {
          ...state.presentation,
          steps,
        },
      };
    }),
}));
