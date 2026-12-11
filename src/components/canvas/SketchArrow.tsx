import React, { useEffect, useRef } from 'react';
import rough from 'roughjs';
import { AnchorSide, ArrowData, CardData } from '../../types/presentation';
import { animateSvgPaths, stringToSeed } from '../../utils/roughHelper';

interface SketchArrowProps {
  arrow: ArrowData;
  cards: CardData[];
  /** 화살표가 화면에 표시되어야 하는지 여부 */
  isVisible: boolean;
  /** 이번 스텝에 방금 등장해 드로잉 애니메이션을 재생할지 여부 */
  shouldAnimate: boolean;
}

/**
 * 카드의 특정 변(top/right/bottom/left) 중앙 좌표를 계산합니다.
 */
function getAnchorPoint(card: CardData, side: AnchorSide): { x: number; y: number } {
  const gap = 10; // 카드 테두리에서 살짝 띄워 자연스럽게 연결
  switch (side) {
    case 'right':
      return { x: card.x + card.width + gap, y: card.y + card.height / 2 };
    case 'left':
      return { x: card.x - gap, y: card.y + card.height / 2 };
    case 'bottom':
      return { x: card.x + card.width / 2, y: card.y + card.height + gap };
    case 'top':
      return { x: card.x + card.width / 2, y: card.y - gap - 18 };
  }
}

/**
 * 카드와 카드를 손그림 곡선 화살표로 연결하는 컴포넌트입니다.
 */
export const SketchArrow: React.FC<SketchArrowProps> = ({
  arrow,
  cards,
  isVisible,
  shouldAnimate,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);

  const fromCard = cards.find((c) => c.id === arrow.fromCardId);
  const toCard = cards.find((c) => c.id === arrow.toCardId);

  const start = fromCard ? getAnchorPoint(fromCard, arrow.fromAnchor) : { x: 0, y: 0 };
  const end = toCard ? getAnchorPoint(toCard, arrow.toAnchor) : { x: 0, y: 0 };

  // 화살표를 감싸는 SVG 영역 좌표 계산
  const pad = 40;
  const minX = Math.min(start.x, end.x) - pad;
  const minY = Math.min(start.y, end.y) - pad;
  const width = Math.abs(end.x - start.x) + pad * 2;
  const height = Math.abs(end.y - start.y) + pad * 2;

  // SVG 내부 로컬 좌표
  const sx = start.x - minX;
  const sy = start.y - minY;
  const ex = end.x - minX;
  const ey = end.y - minY;

  // 자연스러운 곡선 중간점(Control Point) 계산
  const midX = (sx + ex) / 2;
  const midY = (sy + ey) / 2;
  const dx = ex - sx;
  const dy = ey - sy;
  const dist = Math.hypot(dx, dy) || 1;
  const curveOffset = Math.min(dist * 0.12, 18);
  const cx = midX - (dy / dist) * curveOffset;
  const cy = midY + (dx / dist) * curveOffset;

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !fromCard || !toCard) return;

    while (svg.firstChild) svg.removeChild(svg.firstChild);
    if (!isVisible) return;

    const rc = rough.svg(svg);
    const seed = stringToSeed(arrow.id);

    // 1) 부드럽게 휘어진 손그림 화살표 몸통
    const curveNode = rc.curve(
      [
        [sx, sy],
        [cx, cy],
        [ex, ey],
      ],
      {
        stroke: '#1e1e1e',
        strokeWidth: 2.8,
        roughness: 1.4,
        seed,
      }
    );
    svg.appendChild(curveNode);

    // 2) 끝부분 화살촉(Arrowhead) 각도 계산
    const angle = Math.atan2(ey - cy, ex - cx);
    const headLen = 15;
    const headAngle = Math.PI / 6;

    const hx1 = ex - headLen * Math.cos(angle - headAngle);
    const hy1 = ey - headLen * Math.sin(angle - headAngle);
    const hx2 = ex - headLen * Math.cos(angle + headAngle);
    const hy2 = ey - headLen * Math.sin(angle + headAngle);

    svg.appendChild(
      rc.line(ex, ey, hx1, hy1, {
        stroke: '#1e1e1e',
        strokeWidth: 2.8,
        roughness: 1.2,
        seed: seed + 1,
      })
    );
    svg.appendChild(
      rc.line(ex, ey, hx2, hy2, {
        stroke: '#1e1e1e',
        strokeWidth: 2.8,
        roughness: 1.2,
        seed: seed + 2,
      })
    );

    // 화살표 드로잉 애니메이션
    animateSvgPaths(svg, shouldAnimate, 0.55, 0.1, 0.25);
  }, [arrow.id, fromCard, toCard, isVisible, shouldAnimate, sx, sy, cx, cy, ex, ey]);

  if (!fromCard || !toCard || !isVisible) return null;

  return (
    <div
      className="pointer-events-none absolute z-10"
      style={{ left: minX, top: minY, width, height }}
    >
      <svg
        ref={svgRef}
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="overflow-visible"
      />
      {arrow.label && (
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-sm border border-ink/70 bg-highlighter/95 px-2 py-0.5 text-sm font-bold text-ink shadow-sm"
          style={{ left: cx, top: cy - 12 }}
        >
          {arrow.label}
        </div>
      )}
    </div>
  );
};
