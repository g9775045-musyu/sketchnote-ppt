import React, { useEffect } from 'react';
import { InfiniteCanvas } from './components/canvas/InfiniteCanvas';
import { PresentControls } from './components/ui/PresentControls';
import { EditorToolbar } from './components/editor/EditorToolbar';
import { StepTimelinePanel } from './components/editor/StepTimelinePanel';
import { PropertyInspector } from './components/editor/PropertyInspector';
import { usePresentationStore } from './store/usePresentationStore';

/**
 * Sketchnote 화이트보드 프레젠테이션 메인 앱 컴포넌트입니다.
 * - 발표 모드(present): 전체 화면 무한 캔버스 + 키보드 단축키 + 하단 컨트롤 바
 * - 에디터 모드(edit): 상단 툴바 + 좌측 스텝 타임라인 + 중앙 드래그 캔버스 + 우측 속성 편집 패널
 */
export const App: React.FC = () => {
  const { nextStep, prevStep, restart, toggleManualOverview, mode } =
    usePresentationStore();

  useEffect(() => {
    if (mode !== 'present') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        nextStep();
      } else if (e.key === 'ArrowLeft' || e.key === 'Backspace') {
        e.preventDefault();
        prevStep();
      } else if (e.key === 'o' || e.key === 'O') {
        e.preventDefault();
        toggleManualOverview();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        restart();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mode, nextStep, prevStep, restart, toggleManualOverview]);

  if (mode === 'edit') {
    return (
      <div className="flex h-screen w-screen flex-col overflow-hidden bg-white">
        {/* 상단 에디터 툴바 */}
        <EditorToolbar />

        {/* 본문 3단 레이아웃: 좌측 스텝 관리 / 중앙 캔버스 / 우측 속성 편집 */}
        <div className="flex min-h-0 flex-1 overflow-hidden">
          <StepTimelinePanel />
          <div className="relative min-w-0 flex-1">
            <InfiniteCanvas />
          </div>
          <PropertyInspector />
        </div>
      </div>
    );
  }

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-white">
      {/* 무한 도트 그리드 캔버스 & 손그림 카드/차트/화살표 */}
      <InfiniteCanvas />

      {/* 발표 모드 상단/하단 컨트롤 UI */}
      <PresentControls />
    </main>
  );
};

export default App;
