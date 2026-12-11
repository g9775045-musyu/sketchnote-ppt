import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { Maximize2, ZoomIn, ZoomOut } from 'lucide-react';
import { usePresentationStore } from '../../store/usePresentationStore';
import {
  CameraTransform,
  computeArrowFocusCamera,
  computeCardFocusCamera,
  computeOverviewCamera,
} from '../../utils/camera';
import { SketchCard } from './SketchCard';
import { SketchArrow } from './SketchArrow';

/**
 * 도트 그리드 무한 캔버스 + GSAP 카메라 뷰포트 엔진 컴포넌트입니다.
 * - 발표 모드(present): 스텝 순서에 따라 자동으로 패닝/줌인 및 드로잉 애니메이션 실행
 * - 에디터 모드(edit): 모든 카드 표시 + 카드 드래그 이동 + 마우스 휠 줌 + 빈 공간 드래그 패닝
 */
export const InfiniteCanvas: React.FC = () => {
  const {
    presentation,
    currentStepIndex,
    lastDirection,
    isManualOverview,
    mode,
    selectedCardId,
    selectCard,
    moveCard,
  } = usePresentationStore();

  const isEditMode = mode === 'edit';

  const viewportRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);

  // GSAP 및 에디터 인터랙션이 공유하는 카메라 상태 객체
  const cameraProxyRef = useRef<CameraTransform>({ x: 0, y: 0, scale: 1 });
  const isFirstMountRef = useRef(true);

  // 에디터 모드 UI에 현재 확대 배율을 표시하기 위한 상태
  const [editorZoomPercent, setEditorZoomPercent] = useState(100);

  // 드래그 상태 관리 (카드 드래그 vs 배경 캔버스 패닝)
  const dragStateRef = useRef<
    | { type: 'none' }
    | {
        type: 'pan';
        startMouseX: number;
        startMouseY: number;
        startCamX: number;
        startCamY: number;
      }
    | {
        type: 'card';
        cardId: string;
        startMouseX: number;
        startMouseY: number;
        startCardX: number;
        startCardY: number;
      }
  >({ type: 'none' });

  const [viewportSize, setViewportSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
  });

  // 실제 캔버스 컨테이너 크기 감지 (에디터 패널 열림/닫힘 대응)
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const updateSize = () => {
      setViewportSize({
        width: el.clientWidth || window.innerWidth,
        height: el.clientHeight || window.innerHeight,
      });
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // 카메라 변환(translate + scale)과 도트 그리드 배경을 DOM에 즉시 반영하는 함수
  const applyTransformToDom = useCallback(() => {
    const worldEl = worldRef.current;
    const viewportEl = viewportRef.current;
    if (!worldEl || !viewportEl) return;

    const { x, y, scale } = cameraProxyRef.current;
    worldEl.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;

    const dotSpacing = Math.max(10, 28 * scale);
    viewportEl.style.backgroundSize = `${dotSpacing}px ${dotSpacing}px`;
    viewportEl.style.backgroundPosition = `${x}px ${y}px`;
  }, []);

  // 에디터 모드에서 전체 보드가 한눈에 보이도록 카메라를 맞추는 함수
  const fitAllInEditor = useCallback(() => {
    const target = computeOverviewCamera(
      presentation.cards,
      viewportSize.width,
      viewportSize.height
    );
    gsap.killTweensOf(cameraProxyRef.current);
    gsap.to(cameraProxyRef.current, {
      x: target.x,
      y: target.y,
      scale: target.scale,
      duration: 0.55,
      ease: 'power2.out',
      onUpdate: () => {
        applyTransformToDom();
        setEditorZoomPercent(Math.round(cameraProxyRef.current.scale * 100));
      },
    });
  }, [presentation.cards, viewportSize.width, viewportSize.height, applyTransformToDom]);

  // 에디터 모드로 전환될 때 전체 보드가 한눈에 보이도록 자동 맞춤
  useEffect(() => {
    if (isEditMode) {
      fitAllInEditor();
    }
  }, [isEditMode, fitAllInEditor]);

  // 현재 스텝(0..currentStepIndex)을 순회하여 각 요소의 표시/애니메이션 상태를 결정론적으로 계산
  const timelineState = useMemo(() => {
    const visibleCards = new Set<string>();
    const visibleArrows = new Set<string>();
    const activeHighlights = new Set<string>();
    const openPopups = new Set<string>();

    // 에디터 모드에서는 모든 카드와 화살표를 즉시 보여줍니다.
    if (isEditMode) {
      presentation.cards.forEach((c) => visibleCards.add(c.id));
      presentation.arrows.forEach((a) => visibleArrows.add(a.id));
      return {
        visibleCards,
        visibleArrows,
        activeHighlights,
        openPopups,
        newlyRevealedCardId: null as string | null,
        newlyDrawnArrowId: null as string | null,
        newlyHighlightedId: null as string | null,
      };
    }

    let newlyRevealedCardId: string | null = null;
    let newlyDrawnArrowId: string | null = null;
    let newlyHighlightedId: string | null = null;

    const steps = presentation.steps;
    const isForward = lastDirection === 'forward';

    for (let i = 0; i <= currentStepIndex && i < steps.length; i++) {
      const step = steps[i];
      const isCurrent = i === currentStepIndex;

      switch (step.type) {
        case 'focus-card':
          if (step.targetCardId) {
            const alreadyVisible = visibleCards.has(step.targetCardId);
            visibleCards.add(step.targetCardId);
            if (isCurrent && !alreadyVisible && isForward) {
              newlyRevealedCardId = step.targetCardId;
            }
          }
          break;

        case 'draw-arrow':
          if (step.targetArrowId) {
            const alreadyDrawn = visibleArrows.has(step.targetArrowId);
            visibleArrows.add(step.targetArrowId);
            if (isCurrent && !alreadyDrawn && isForward) {
              newlyDrawnArrowId = step.targetArrowId;
            }
          }
          break;

        case 'highlight':
          if (step.targetElementId) {
            const alreadyHighlighted = activeHighlights.has(step.targetElementId);
            activeHighlights.add(step.targetElementId);
            if (isCurrent && !alreadyHighlighted && isForward) {
              newlyHighlightedId = step.targetElementId;
            }
          }
          break;

        case 'show-popup':
          if (step.targetCardId) {
            openPopups.add(step.targetCardId);
          }
          break;

        case 'hide-popup':
          if (step.targetCardId) {
            openPopups.delete(step.targetCardId);
          }
          break;

        case 'overview':
          openPopups.clear();
          presentation.cards.forEach((c) => visibleCards.add(c.id));
          presentation.arrows.forEach((a) => visibleArrows.add(a.id));
          break;
      }
    }

    return {
      visibleCards,
      visibleArrows,
      activeHighlights,
      openPopups,
      newlyRevealedCardId,
      newlyDrawnArrowId,
      newlyHighlightedId,
    };
  }, [presentation, currentStepIndex, lastDirection, isEditMode]);

  // 발표 모드: 현재 스텝에 맞는 목표 카메라 좌표 계산 및 GSAP 애니메이션 실행
  useEffect(() => {
    if (isEditMode) return;

    const currentStep = presentation.steps[currentStepIndex];
    let targetCamera: CameraTransform;

    if (isManualOverview || !currentStep || currentStep.type === 'overview') {
      targetCamera = computeOverviewCamera(
        presentation.cards,
        viewportSize.width,
        viewportSize.height
      );
    } else if (currentStep.type === 'draw-arrow' && currentStep.targetArrowId) {
      const arrow = presentation.arrows.find(
        (a) => a.id === currentStep.targetArrowId
      );
      targetCamera = arrow
        ? computeArrowFocusCamera(
            arrow,
            presentation.cards,
            viewportSize.width,
            viewportSize.height
          )
        : computeOverviewCamera(
            presentation.cards,
            viewportSize.width,
            viewportSize.height
          );
    } else if (currentStep.targetCardId) {
      const card = presentation.cards.find(
        (c) => c.id === currentStep.targetCardId
      );
      targetCamera = card
        ? computeCardFocusCamera(card, viewportSize.width, viewportSize.height)
        : computeOverviewCamera(
            presentation.cards,
            viewportSize.width,
            viewportSize.height
          );
    } else {
      targetCamera = computeOverviewCamera(
        presentation.cards,
        viewportSize.width,
        viewportSize.height
      );
    }

    gsap.killTweensOf(cameraProxyRef.current);

    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      cameraProxyRef.current.x = targetCamera.x;
      cameraProxyRef.current.y = targetCamera.y;
      cameraProxyRef.current.scale = targetCamera.scale;
      applyTransformToDom();
      return;
    }

    gsap.to(cameraProxyRef.current, {
      x: targetCamera.x,
      y: targetCamera.y,
      scale: targetCamera.scale,
      duration: currentStep?.type === 'overview' || isManualOverview ? 1.1 : 0.85,
      ease: 'power3.inOut',
      onUpdate: applyTransformToDom,
    });
  }, [
    isEditMode,
    presentation,
    currentStepIndex,
    isManualOverview,
    viewportSize.width,
    viewportSize.height,
    applyTransformToDom,
  ]);

  // ================= 에디터 모드: 마우스 휠 줌 & 드래그 패닝/이동 =================
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!isEditMode) return;
    e.preventDefault();

    const viewportEl = viewportRef.current;
    if (!viewportEl) return;

    const rect = viewportEl.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const prevScale = cameraProxyRef.current.scale;
    const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
    const nextScale = Math.max(0.25, Math.min(2.2, prevScale * zoomFactor));

    // 마우스 커서 위치를 고정점으로 확대/축소 계산
    const worldX = (mouseX - cameraProxyRef.current.x) / prevScale;
    const worldY = (mouseY - cameraProxyRef.current.y) / prevScale;

    cameraProxyRef.current.scale = nextScale;
    cameraProxyRef.current.x = mouseX - worldX * nextScale;
    cameraProxyRef.current.y = mouseY - worldY * nextScale;

    applyTransformToDom();
    setEditorZoomPercent(Math.round(nextScale * 100));
  };

  const handleBackgroundMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isEditMode) return;
    if (e.button !== 0) return; // 좌클릭만 허용

    selectCard(null);
    dragStateRef.current = {
      type: 'pan',
      startMouseX: e.clientX,
      startMouseY: e.clientY,
      startCamX: cameraProxyRef.current.x,
      startCamY: cameraProxyRef.current.y,
    };
  };

  const handleCardDragStart = (cardId: string, e: React.MouseEvent) => {
    if (!isEditMode) return;
    const card = presentation.cards.find((c) => c.id === cardId);
    if (!card) return;

    dragStateRef.current = {
      type: 'card',
      cardId,
      startMouseX: e.clientX,
      startMouseY: e.clientY,
      startCardX: card.x,
      startCardY: card.y,
    };
  };

  useEffect(() => {
    if (!isEditMode) return;

    const handleMouseMove = (e: MouseEvent) => {
      const drag = dragStateRef.current;
      if (drag.type === 'none') return;

      if (drag.type === 'pan') {
        const dx = e.clientX - drag.startMouseX;
        const dy = e.clientY - drag.startMouseY;
        cameraProxyRef.current.x = drag.startCamX + dx;
        cameraProxyRef.current.y = drag.startCamY + dy;
        applyTransformToDom();
      } else if (drag.type === 'card') {
        const scale = cameraProxyRef.current.scale || 1;
        const dx = (e.clientX - drag.startMouseX) / scale;
        const dy = (e.clientY - drag.startMouseY) / scale;
        moveCard(drag.cardId, drag.startCardX + dx, drag.startCardY + dy);
      }
    };

    const handleMouseUp = () => {
      dragStateRef.current = { type: 'none' };
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isEditMode, moveCard, applyTransformToDom]);

  // 버튼으로 줌인/줌아웃
  const stepZoom = (delta: number) => {
    const prevScale = cameraProxyRef.current.scale;
    const nextScale = Math.max(0.25, Math.min(2.2, prevScale + delta));
    const cx = viewportSize.width / 2;
    const cy = viewportSize.height / 2;
    const worldX = (cx - cameraProxyRef.current.x) / prevScale;
    const worldY = (cy - cameraProxyRef.current.y) / prevScale;

    cameraProxyRef.current.scale = nextScale;
    cameraProxyRef.current.x = cx - worldX * nextScale;
    cameraProxyRef.current.y = cy - worldY * nextScale;
    applyTransformToDom();
    setEditorZoomPercent(Math.round(nextScale * 100));
  };

  return (
    <div
      ref={viewportRef}
      onWheel={handleWheel}
      onMouseDown={handleBackgroundMouseDown}
      className={`dot-grid-canvas relative h-full w-full overflow-hidden ${
        isEditMode ? 'cursor-move' : ''
      }`}
    >
      {/* GSAP 카메라 / 에디터 뷰포트가 제어하는 무한 캔버스 월드 레이어 */}
      <div
        ref={worldRef}
        className="absolute left-0 top-0 origin-top-left will-change-transform"
      >
        {/* 1) 카드 간 연결 화살표 레이어 */}
        {presentation.arrows.map((arrow) => (
          <SketchArrow
            key={arrow.id}
            arrow={arrow}
            cards={presentation.cards}
            isVisible={timelineState.visibleArrows.has(arrow.id)}
            shouldAnimate={!isEditMode && timelineState.newlyDrawnArrowId === arrow.id}
          />
        ))}

        {/* 2) 손그림 카드 레이어 */}
        {presentation.cards.map((card) => (
          <SketchCard
            key={card.id}
            card={card}
            isVisible={timelineState.visibleCards.has(card.id)}
            shouldAnimate={!isEditMode && timelineState.newlyRevealedCardId === card.id}
            activeHighlights={timelineState.activeHighlights}
            newlyHighlightedId={timelineState.newlyHighlightedId}
            isPopupOpen={!isEditMode && timelineState.openPopups.has(card.id)}
            isEditMode={isEditMode}
            isSelected={selectedCardId === card.id}
            onSelect={selectCard}
            onDragStart={handleCardDragStart}
          />
        ))}
      </div>

      {/* 에디터 모드 전용: 우측 하단 줌/맞춤 컨트롤 바 */}
      {isEditMode && (
        <div
          onMouseDown={(e) => e.stopPropagation()}
          className="absolute bottom-4 right-4 z-40 flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white/95 px-2.5 py-1.5 font-sans text-xs font-semibold text-ink shadow-[3px_3px_0px_#1e1e1e]"
        >
          <span className="mr-1 hidden text-ink/60 sm:inline">
            배경 드래그: 이동 · 휠: 줌
          </span>
          <button
            type="button"
            onClick={() => stepZoom(-0.15)}
            title="축소"
            className="rounded border border-ink/30 p-1 hover:bg-highlighter"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="w-11 text-center font-bold">{editorZoomPercent}%</span>
          <button
            type="button"
            onClick={() => stepZoom(0.15)}
            title="확대"
            className="rounded border border-ink/30 p-1 hover:bg-highlighter"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={fitAllInEditor}
            title="전체 보드 화면에 맞추기"
            className="ml-1 flex items-center gap-1 rounded border border-ink bg-highlighter px-2 py-1 font-bold hover:brightness-95"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span>맞춤</span>
          </button>
        </div>
      )}
    </div>
  );
};
