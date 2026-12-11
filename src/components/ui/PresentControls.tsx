import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  RotateCcw,
  PenTool,
  Play,
} from 'lucide-react';
import { usePresentationStore } from '../../store/usePresentationStore';

/**
 * 발표 모드에서 상단 타이틀/모드 전환 버튼과 하단 플로팅 조작 바를 렌더링하는 UI 컴포넌트입니다.
 */
export const PresentControls: React.FC = () => {
  const {
    presentation,
    currentStepIndex,
    isManualOverview,
    nextStep,
    prevStep,
    restart,
    toggleManualOverview,
    setMode,
  } = usePresentationStore();

  const totalSteps = presentation.steps.length;
  const currentStep = presentation.steps[currentStepIndex];
  const progressPercent =
    totalSteps > 1 ? ((currentStepIndex + 1) / totalSteps) * 100 : 100;

  return (
    <>
      {/* 상단 바: 프레젠테이션 제목 & 모드 전환 버튼 */}
      <header className="pointer-events-none fixed left-0 right-0 top-0 z-50 flex items-center justify-between px-5 py-3.5">
        <div className="pointer-events-auto flex items-center gap-3 rounded-md border-2 border-ink bg-white/95 px-4 py-1.5 shadow-[3px_3px_0px_#1e1e1e]">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-sm border border-ink bg-highlighter text-sm font-bold">
            ✎
          </span>
          <div>
            <h1 className="text-lg font-bold leading-tight text-ink">
              {presentation.title}
            </h1>
          </div>
        </div>

        {/* 우측: 발표 / 에디터 모드 전환 */}
        <div className="pointer-events-auto flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-md border-2 border-ink bg-highlighter px-3 py-1 text-base font-bold text-ink shadow-[2px_2px_0px_#1e1e1e]">
            <Play className="h-4 w-4 fill-ink" />
            <span>발표 모드</span>
          </div>
          <button
            type="button"
            onClick={() => setMode('edit')}
            title="에디터 모드로 전환하여 카드 배치와 내용을 편집합니다"
            className="flex items-center gap-1.5 rounded-md border-2 border-ink bg-white px-3 py-1 text-base font-bold text-ink shadow-[2px_2px_0px_#1e1e1e] transition hover:bg-highlighter active:translate-y-0.5"
          >
            <PenTool className="h-4 w-4" />
            <span>에디터 모드</span>
          </button>
        </div>
      </header>

      {/* 하단 플로팅 컨트롤 바 */}
      <footer className="pointer-events-none fixed bottom-5 left-0 right-0 z-50 flex flex-col items-center gap-2 px-4">
        {/* 현재 스텝 설명 말풍선 */}
        {currentStep && (
          <div className="rounded-md border-2 border-ink bg-white/95 px-4 py-1 text-base font-bold text-ink shadow-[2px_2px_0px_#1e1e1e]">
            {isManualOverview
              ? '🔍 전체 화이트보드 미리보기 (O 키로 복귀)'
              : currentStep.description}
          </div>
        )}

        {/* 조작 버튼 그룹 */}
        <div className="pointer-events-auto flex items-center gap-3 rounded-lg border-2 border-ink bg-white/95 px-4 py-2 shadow-[4px_4px_0px_#1e1e1e]">
          {/* 처음부터 */}
          <button
            type="button"
            onClick={restart}
            title="처음부터 다시 시작 (R)"
            className="flex h-9 w-9 items-center justify-center rounded border-2 border-ink bg-white text-ink transition hover:bg-highlighter active:translate-y-0.5"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          {/* 이전 스텝 */}
          <button
            type="button"
            onClick={prevStep}
            disabled={currentStepIndex === 0}
            title="이전 스텝 (←)"
            className="flex h-9 items-center gap-1 rounded border-2 border-ink bg-white px-3 text-base font-bold text-ink transition hover:bg-highlighter disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-5 w-5" />
            <span>이전</span>
          </button>

          {/* 스텝 진행률 표시 */}
          <div className="flex min-w-[130px] flex-col items-center gap-1 px-2">
            <div className="text-base font-bold text-ink">
              {currentStepIndex + 1} / {totalSteps}
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full border border-ink bg-gray-100">
              <div
                className="h-full bg-highlighter transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* 다음 스텝 */}
          <button
            type="button"
            onClick={nextStep}
            disabled={currentStepIndex >= totalSteps - 1}
            title="다음 스텝 (→ 또는 Space)"
            className="flex h-9 items-center gap-1 rounded border-2 border-ink bg-highlighter px-3 text-base font-bold text-ink transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span>다음</span>
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* 전체 보기 토글 */}
          <button
            type="button"
            onClick={toggleManualOverview}
            title="전체 보드 보기 (O)"
            className={`flex h-9 items-center gap-1.5 rounded border-2 border-ink px-3 text-base font-bold transition ${
              isManualOverview
                ? 'bg-ink text-white'
                : 'bg-white text-ink hover:bg-highlighter'
            }`}
          >
            <Maximize2 className="h-4 w-4" />
            <span>전체보기</span>
          </button>
        </div>

        {/* 키보드 단축키 안내 */}
        <div className="text-sm font-bold text-ink/60">
          키보드 단축키: [← / → / Space] 스텝 이동 · [O] 전체보기 · [R] 처음부터
        </div>
      </footer>
    </>
  );
};
