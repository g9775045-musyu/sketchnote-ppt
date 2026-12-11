import React, { useEffect, useRef } from 'react';
import {
  ArrowUp,
  ArrowDown,
  Trash2,
  Plus,
  ListOrdered,
} from 'lucide-react';
import { usePresentationStore } from '../../store/usePresentationStore';
import { StepActionType } from '../../types/presentation';

const STEP_TYPE_LABELS: Record<StepActionType, string> = {
  'focus-card': '카드 포커스',
  'draw-arrow': '화살표 그리기',
  highlight: '강조 오버레이',
  'show-popup': '참고 팝업 표시',
  'hide-popup': '참고 팝업 퇴장',
  overview: '전체 줌아웃',
};

const STEP_TYPE_BADGE_COLORS: Record<StepActionType, string> = {
  'focus-card': 'bg-yellow-200 text-ink',
  'draw-arrow': 'bg-sky-200 text-ink',
  highlight: 'bg-pink-200 text-ink',
  'show-popup': 'bg-emerald-200 text-ink',
  'hide-popup': 'bg-gray-200 text-ink',
  overview: 'bg-purple-200 text-ink',
};

/**
 * 에디터 좌측: 스텝(타임라인) 순서 관리 패널입니다.
 * - 스텝 목록 조회 및 선택
 * - 스텝 추가 시 새로 추가된 맨 아래 스텝으로 자동 스크롤
 * - 스텝 삭제 / 순서 변경(↑/↓)
 * - 하단 편집 영역에 현재 편집 중인 스텝 번호(#N)를 명확하게 표시
 */
export const StepTimelinePanel: React.FC = () => {
  const {
    presentation,
    selectedStepId,
    selectStep,
    selectCard,
    addStep,
    updateStep,
    deleteStep,
    moveStep,
  } = usePresentationStore();

  // 각 스텝 DOM 요소를 저장해 두고, 선택된 스텝으로 자동 스크롤하는 데 사용합니다.
  const stepItemRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const selectedStepIndex = presentation.steps.findIndex(
    (s) => s.id === selectedStepId
  );
  const selectedStep =
    selectedStepIndex >= 0 ? presentation.steps[selectedStepIndex] : null;

  // 선택된 스텝이 바뀌거나 새 스텝이 추가되면 해당 스텝이 보이도록 자동 스크롤
  useEffect(() => {
    if (!selectedStepId) return;
    const targetEl = stepItemRefs.current[selectedStepId];
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [selectedStepId, presentation.steps.length]);

  const targetCardForHighlight = selectedStep?.targetCardId
    ? presentation.cards.find((c) => c.id === selectedStep.targetCardId)
    : null;

  return (
    <aside className="flex h-full w-72 shrink-0 flex-col border-r-2 border-ink bg-white font-sans">
      {/* 패널 헤더 */}
      <div className="flex items-center justify-between border-b-2 border-ink bg-gray-50 px-3 py-2.5">
        <div className="flex items-center gap-1.5 text-sm font-bold text-ink">
          <ListOrdered className="h-4 w-4" />
          <span>스텝 타임라인 ({presentation.steps.length})</span>
        </div>
        <button
          type="button"
          onClick={() => addStep('focus-card')}
          title="현재 선택된 카드를 대상으로 타임라인 맨 아래에 새 스텝을 추가합니다"
          className="flex items-center gap-1 rounded border border-ink bg-highlighter px-2 py-0.5 text-xs font-bold text-ink hover:brightness-95"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>스텝 추가</span>
        </button>
      </div>

      {/* 스텝 목록 스크롤 영역 */}
      <div className="flex-1 space-y-1.5 overflow-y-auto p-2.5">
        {presentation.steps.map((step, index) => {
          const isSelected = step.id === selectedStepId;
          return (
            <div
              key={step.id}
              ref={(el) => {
                stepItemRefs.current[step.id] = el;
              }}
              onClick={() => {
                selectStep(step.id);
                if (step.targetCardId) {
                  selectCard(step.targetCardId);
                }
              }}
              className={`group cursor-pointer rounded border-2 p-2 transition ${
                isSelected
                  ? 'border-ink bg-highlighter/35 shadow-[2px_2px_0px_#1e1e1e]'
                  : 'border-ink/20 bg-white hover:border-ink/60'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[11px] font-bold text-white">
                    {index + 1}
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[11px] font-bold ${
                      STEP_TYPE_BADGE_COLORS[step.type]
                    }`}
                  >
                    {STEP_TYPE_LABELS[step.type]}
                  </span>
                </div>

                {/* 순서 이동 & 삭제 버튼 */}
                <div
                  className="flex items-center gap-0.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => moveStep(index, 'up')}
                    title="위로 이동"
                    className="rounded p-1 text-ink/70 hover:bg-gray-200 disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={index === presentation.steps.length - 1}
                    onClick={() => moveStep(index, 'down')}
                    title="아래로 이동"
                    className="rounded p-1 text-ink/70 hover:bg-gray-200 disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteStep(step.id)}
                    title="스텝 삭제"
                    className="rounded p-1 text-rose-600 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <p className="mt-1 truncate text-xs font-medium text-ink/85">
                {step.description}
              </p>
            </div>
          );
        })}

        {presentation.steps.length === 0 && (
          <div className="py-8 text-center text-xs text-ink/50">
            등록된 스텝이 없습니다. 위 &quot;스텝 추가&quot; 버튼을 눌러 보세요.
          </div>
        )}
      </div>

      {/* 하단: 선택된 스텝 상세 설정 폼 */}
      {selectedStep && (
        <div className="space-y-2.5 border-t-2 border-ink bg-gray-50 p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="inline-flex h-5 items-center justify-center rounded-full bg-ink px-2 text-[11px] font-bold text-highlighter">
                #{selectedStepIndex + 1}
              </span>
              <span className="text-xs font-extrabold text-ink">
                번 스텝 편집 중
              </span>
            </div>
            <span className="text-[10px] font-semibold text-ink/50">
              전체 {presentation.steps.length}개 중
            </span>
          </div>

          {/* 액션 타입 지정 */}
          <div>
            <label className="mb-1 block text-[11px] font-bold text-ink/70">
              액션 타입
            </label>
            <select
              value={selectedStep.type}
              onChange={(e) => {
                const nextType = e.target.value as StepActionType;
                updateStep(selectedStep.id, {
                  type: nextType,
                  targetCardId:
                    nextType === 'overview'
                      ? undefined
                      : selectedStep.targetCardId ??
                        presentation.cards[0]?.id,
                  targetArrowId:
                    nextType === 'draw-arrow'
                      ? selectedStep.targetArrowId ??
                        presentation.arrows[0]?.id
                      : undefined,
                });
              }}
              className="w-full rounded border border-ink/40 bg-white px-2 py-1 text-xs font-semibold text-ink"
            >
              {(Object.keys(STEP_TYPE_LABELS) as StepActionType[]).map(
                (typeKey) => (
                  <option key={typeKey} value={typeKey}>
                    {STEP_TYPE_LABELS[typeKey]}
                  </option>
                )
              )}
            </select>
          </div>

          {/* 타겟 카드 선택 (overview 제외) */}
          {selectedStep.type !== 'overview' && (
            <div>
              <label className="mb-1 block text-[11px] font-bold text-ink/70">
                대상 카드
              </label>
              <select
                value={selectedStep.targetCardId ?? ''}
                onChange={(e) =>
                  updateStep(selectedStep.id, {
                    targetCardId: e.target.value || undefined,
                  })
                }
                className="w-full rounded border border-ink/40 bg-white px-2 py-1 text-xs text-ink"
              >
                <option value="">(선택 안 함)</option>
                {presentation.cards.map((card) => (
                  <option key={card.id} value={card.id}>
                    {card.title} ({card.id})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* 타겟 화살표 선택 (draw-arrow 일 때) */}
          {selectedStep.type === 'draw-arrow' && (
            <div>
              <label className="mb-1 block text-[11px] font-bold text-ink/70">
                대상 화살표
              </label>
              <select
                value={selectedStep.targetArrowId ?? ''}
                onChange={(e) =>
                  updateStep(selectedStep.id, {
                    targetArrowId: e.target.value || undefined,
                  })
                }
                className="w-full rounded border border-ink/40 bg-white px-2 py-1 text-xs text-ink"
              >
                <option value="">(선택 안 함)</option>
                {presentation.arrows.map((arrow) => (
                  <option key={arrow.id} value={arrow.id}>
                    {arrow.fromCardId} → {arrow.toCardId}{' '}
                    {arrow.label ? `(${arrow.label})` : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* 타겟 요소 선택 (highlight 일 때) */}
          {selectedStep.type === 'highlight' && targetCardForHighlight && (
            <div>
              <label className="mb-1 block text-[11px] font-bold text-ink/70">
                강조할 텍스트 요소
              </label>
              <select
                value={selectedStep.targetElementId ?? ''}
                onChange={(e) =>
                  updateStep(selectedStep.id, {
                    targetElementId: e.target.value || undefined,
                  })
                }
                className="w-full rounded border border-ink/40 bg-white px-2 py-1 text-xs text-ink"
              >
                <option value="">(선택 안 함)</option>
                {targetCardForHighlight.elements
                  .filter((el) => el.type === 'text')
                  .map((el) => (
                    <option key={el.id} value={el.id}>
                      {el.type === 'text' ? el.content.slice(0, 26) : el.id}
                    </option>
                  ))}
              </select>
            </div>
          )}

          {/* 스텝 설명 텍스트 */}
          <div>
            <label className="mb-1 block text-[11px] font-bold text-ink/70">
              스텝 설명
            </label>
            <input
              type="text"
              value={selectedStep.description}
              onChange={(e) =>
                updateStep(selectedStep.id, { description: e.target.value })
              }
              className="w-full rounded border border-ink/40 bg-white px-2 py-1 text-xs text-ink"
            />
          </div>
        </div>
      )}
    </aside>
  );
};
