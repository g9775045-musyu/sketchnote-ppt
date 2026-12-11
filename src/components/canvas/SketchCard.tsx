import React, { useEffect, useRef } from 'react';
import rough from 'roughjs';
import gsap from 'gsap';
import { CardData, TextElement } from '../../types/presentation';
import { animateSvgPaths, stringToSeed } from '../../utils/roughHelper';
import { SketchChart } from './SketchChart';
import { HighlightOverlay } from './HighlightOverlay';
import { ReferencePopup } from './ReferencePopup';

interface SketchCardProps {
  card: CardData;
  /** 카드가 현재 스텝 기준 화면에 보여야 하는지 */
  isVisible: boolean;
  /** 이번 스텝에 방금 등장해 드로잉 + 와이프 애니메이션을 재생할지 */
  shouldAnimate: boolean;
  /** 현재 활성화된 강조(Highlight) 요소 ID 집합 */
  activeHighlights: Set<string>;
  /** 방금 이번 스텝에 새로 활성화된 강조 요소 ID (있으면 드로잉 애니메이션) */
  newlyHighlightedId: string | null;
  /** 이 카드의 참고 자료 팝업이 현재 열려 있는지 */
  isPopupOpen: boolean;

  // --- 에디터 모드 전용 선택적 Props ---
  isEditMode?: boolean;
  isSelected?: boolean;
  onSelect?: (cardId: string) => void;
  onDragStart?: (cardId: string, e: React.MouseEvent) => void;
}

/**
 * 도트 그리드 캔버스 위에 그려지는 개별 손그림(Sketchnote) 카드 컴포넌트입니다.
 * - Rough.js로 카드 외곽선 + 상단 리본형 타이틀 배너를 렌더링합니다.
 * - 발표 모드에서는 펜 드로잉(stroke-dashoffset)과 좌→우 와이프(clip-path) 애니메이션이 재생됩니다.
 * - 에디터 모드에서는 카드를 클릭해 선택하고 마우스 드래그로 자유롭게 배치할 수 있습니다.
 */
export const SketchCard: React.FC<SketchCardProps> = ({
  card,
  isVisible,
  shouldAnimate,
  activeHighlights,
  newlyHighlightedId,
  isPopupOpen,
  isEditMode = false,
  isSelected = false,
  onSelect,
  onDragStart,
}) => {
  const frameSvgRef = useRef<SVGSVGElement>(null);
  const ribbonSvgRef = useRef<SVGSVGElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // 1) 카드 외곽선 및 상단 리본형 타이틀 배너 Rough.js 렌더링
  useEffect(() => {
    const frameSvg = frameSvgRef.current;
    const ribbonSvg = ribbonSvgRef.current;
    if (!frameSvg || !ribbonSvg) return;

    while (frameSvg.firstChild) frameSvg.removeChild(frameSvg.firstChild);
    while (ribbonSvg.firstChild) ribbonSvg.removeChild(ribbonSvg.firstChild);

    if (!isVisible) return;

    const seed = stringToSeed(card.id);
    const accent = card.accentColor || '#FFE55C';

    // 카드 본체 테두리 (Rough.js 사각형)
    const rcFrame = rough.svg(frameSvg);
    const cardRect = rcFrame.rectangle(6, 6, card.width - 12, card.height - 12, {
      fill: '#ffffff',
      fillStyle: 'solid',
      stroke: '#1e1e1e',
      strokeWidth: 2.6,
      roughness: 1.5,
      bowing: 1.4,
      seed,
    });
    frameSvg.appendChild(cardRect);

    // 카드 우측 하단 작은 손그림 장식선 (노트 느낌)
    const cornerLine = rcFrame.line(
      card.width - 28,
      card.height - 12,
      card.width - 12,
      card.height - 28,
      {
        stroke: '#1e1e1e',
        strokeWidth: 1.5,
        roughness: 1.1,
        seed: seed + 10,
      }
    );
    frameSvg.appendChild(cornerLine);

    // 상단 리본형 타이틀 배너 (중앙 배너 + 좌/우 리본 꼬리)
    const ribbonW = Math.min(card.width - 56, 330);
    const ribbonH = 44;
    const rcRibbon = rough.svg(ribbonSvg);

    // 왼쪽 리본 꼬리
    ribbonSvg.appendChild(
      rcRibbon.polygon(
        [
          [4, 14],
          [26, 14],
          [26, ribbonH + 2],
          [4, ribbonH + 2],
          [14, (14 + ribbonH + 2) / 2],
        ],
        {
          fill: accent,
          fillStyle: 'hachure',
          hachureGap: 4,
          stroke: '#1e1e1e',
          strokeWidth: 2,
          roughness: 1.2,
          seed: seed + 2,
        }
      )
    );

    // 오른쪽 리본 꼬리
    ribbonSvg.appendChild(
      rcRibbon.polygon(
        [
          [ribbonW + 18, 14],
          [ribbonW + 40, 14],
          [ribbonW + 30, (14 + ribbonH + 2) / 2],
          [ribbonW + 40, ribbonH + 2],
          [ribbonW + 18, ribbonH + 2],
        ],
        {
          fill: accent,
          fillStyle: 'hachure',
          hachureGap: 4,
          stroke: '#1e1e1e',
          strokeWidth: 2,
          roughness: 1.2,
          seed: seed + 3,
        }
      )
    );

    // 중앙 리본 메인 몸통
    ribbonSvg.appendChild(
      rcRibbon.rectangle(22, 4, ribbonW, ribbonH, {
        fill: accent,
        fillStyle: 'solid',
        stroke: '#1e1e1e',
        strokeWidth: 2.4,
        roughness: 1.3,
        seed: seed + 1,
      })
    );

    // 드로잉 애니메이션 실행 (카드 외곽선 → 리본 배너 순)
    animateSvgPaths(frameSvg, shouldAnimate, 0.55, 0.04, 0.15);
    animateSvgPaths(ribbonSvg, shouldAnimate, 0.45, 0.03, 0.3);
  }, [card.id, card.width, card.height, card.accentColor, isVisible, shouldAnimate]);

  // 2) 내부 텍스트 좌→우 와이프(Clip-path) 애니메이션
  useEffect(() => {
    const content = contentRef.current;
    if (!content || !isVisible) return;

    const wipeTargets = Array.from(
      content.querySelectorAll<HTMLElement>('[data-wipe="true"]')
    );
    gsap.killTweensOf(wipeTargets);

    if (!shouldAnimate) {
      gsap.set(wipeTargets, { clipPath: 'inset(0 0% 0 0)', opacity: 1 });
      return;
    }

    gsap.fromTo(
      wipeTargets,
      { clipPath: 'inset(0 100% 0 0)', opacity: 0.9 },
      {
        clipPath: 'inset(0 0% 0 0)',
        opacity: 1,
        duration: 0.55,
        stagger: 0.16,
        delay: 0.4,
        ease: 'power2.out',
      }
    );
  }, [card.id, isVisible, shouldAnimate]);

  // 텍스트 내 특정 단어(targetWord)에만 강조 오버레이를 씌워주는 헬퍼
  const renderTextWithHighlight = (el: TextElement) => {
    // 에디터 모드에서는 설정된 강조 효과를 바로 미리 볼 수 있도록 표시합니다.
    const isHlActive = isEditMode ? Boolean(el.highlight) : activeHighlights.has(el.id);
    const shouldHlAnimate = !isEditMode && newlyHighlightedId === el.id;

    if (!el.highlight) {
      return el.content;
    }

    const { style, color, targetWord } = el.highlight;
    if (!targetWord || !el.content.includes(targetWord)) {
      return (
        <HighlightOverlay
          id={`hl-${el.id}`}
          styleType={style}
          color={color}
          isActive={isHlActive}
          shouldAnimate={shouldHlAnimate}
        >
          {el.content}
        </HighlightOverlay>
      );
    }

    const parts = el.content.split(targetWord);
    return (
      <>
        {parts[0]}
        <HighlightOverlay
          id={`hl-${el.id}`}
          styleType={style}
          color={color}
          isActive={isHlActive}
          shouldAnimate={shouldHlAnimate}
        >
          <span className="font-bold">{targetWord}</span>
        </HighlightOverlay>
        {parts.slice(1).join(targetWord)}
      </>
    );
  };

  if (!isVisible) return null;

  const ribbonTotalW = Math.min(card.width - 56, 330) + 44;

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!isEditMode) return;
    e.stopPropagation(); // 배경 캔버스 패닝과 충돌 방지
    onSelect?.(card.id);
    onDragStart?.(card.id, e);
  };

  return (
    <div
      onMouseDown={handleMouseDown}
      className={`absolute sketch-shadow transition-shadow ${
        isEditMode ? 'cursor-grab active:cursor-grabbing' : ''
      } ${isSelected && isEditMode ? 'z-30' : 'z-20'}`}
      style={{
        left: card.x,
        top: card.y,
        width: card.width,
        height: card.height,
      }}
    >
      {/* 에디터 모드: 선택된 카드 외곽 하이라이트 테두리 & 좌표 배지 */}
      {isEditMode && isSelected && (
        <div className="pointer-events-none absolute -inset-2 z-40 rounded-md border-2 border-dashed border-blue-600 bg-blue-500/5">
          <span className="absolute -top-6 right-0 rounded bg-blue-600 px-2 py-0.5 font-sans text-xs font-semibold text-white shadow">
            X: {card.x}, Y: {card.y}
          </span>
        </div>
      )}

      {/* 카드 외곽 손그림 SVG */}
      <svg
        ref={frameSvgRef}
        width={card.width}
        height={card.height}
        viewBox={`0 0 ${card.width} ${card.height}`}
        className="pointer-events-none absolute inset-0 overflow-visible"
      />

      {/* 상단 리본형 타이틀 배너 */}
      <div
        className="pointer-events-none absolute -top-7 left-1/2 z-30 -translate-x-1/2"
        style={{ width: ribbonTotalW, height: 54 }}
      >
        <svg
          ref={ribbonSvgRef}
          width={ribbonTotalW}
          height={54}
          viewBox={`0 0 ${ribbonTotalW} 54`}
          className="overflow-visible"
        />
        <div className="absolute inset-0 flex items-center justify-center pb-1">
          <span className="text-2xl font-bold tracking-tight text-ink">
            {card.title}
          </span>
        </div>
      </div>

      {/* 카드 좌측 상단 미니 배지 */}
      {card.badge && (
        <div className="absolute left-5 top-5 z-20 rounded border border-ink/40 bg-white/90 px-2 py-0.5 text-xs font-bold tracking-wider text-ink/70">
          {card.badge}
        </div>
      )}

      {/* 카드 내부 콘텐츠 영역 */}
      <div
        ref={contentRef}
        className="relative z-20 flex h-full flex-col justify-center gap-3 px-7 pb-6 pt-12"
      >
        {card.elements.map((el) => {
          if (el.type === 'text') {
            if (el.variant === 'heading') {
              return (
                <h3
                  key={el.id}
                  data-wipe="true"
                  className="text-2xl font-bold leading-snug text-ink"
                >
                  {renderTextWithHighlight(el)}
                </h3>
              );
            }
            if (el.variant === 'bullet') {
              return (
                <div
                  key={el.id}
                  data-wipe="true"
                  className="flex items-start gap-2.5 text-xl leading-snug text-ink"
                >
                  <span className="mt-1.5 inline-block h-2.5 w-2.5 shrink-0 rounded-full border-2 border-ink bg-highlighter" />
                  <span>{renderTextWithHighlight(el)}</span>
                </div>
              );
            }
            return (
              <p
                key={el.id}
                data-wipe="true"
                className="text-lg leading-relaxed text-ink/90"
              >
                {renderTextWithHighlight(el)}
              </p>
            );
          }

          if (el.type === 'chart') {
            return (
              <SketchChart
                key={el.id}
                chart={el}
                isVisible={isVisible}
                shouldAnimate={shouldAnimate}
                width={card.width - 56}
                height={195}
              />
            );
          }

          if (el.type === 'callout') {
            return (
              <div
                key={el.id}
                data-wipe="true"
                className="mt-1 rounded-sm border-2 border-ink px-3.5 py-2 text-lg font-bold text-ink"
                style={{ backgroundColor: el.color || '#FFE55C' }}
              >
                💡 {el.content}
              </div>
            );
          }

          return null;
        })}
      </div>

      {/* 참고 자료 팝업 카드 (해당 카드에 팝업이 정의되어 있는 경우) */}
      {card.popup && (
        <ReferencePopup popup={card.popup} isOpen={isPopupOpen} />
      )}
    </div>
  );
};
