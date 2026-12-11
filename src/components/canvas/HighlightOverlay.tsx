import React, { useEffect, useRef } from 'react';
import rough from 'roughjs';
import { HighlightStyle } from '../../types/presentation';
import { animateSvgPaths, stringToSeed } from '../../utils/roughHelper';

interface HighlightOverlayProps {
  /** 고유 ID (Rough.js 시드 생성에 사용) */
  id: string;
  /** 강조 스타일 (형광펜, 동그라미, X 취소선) */
  styleType: HighlightStyle;
  /** 강조 색상 (기본 형광 노랑 #FFE55C) */
  color?: string;
  /** 현재 스텝에서 표시되어야 하는지 여부 */
  isActive: boolean;
  /** 이번 스텝에 방금 활성화되어 드로잉 애니메이션을 재생할지 여부 */
  shouldAnimate: boolean;
  /** 강조 대상이 되는 텍스트 콘텐츠 */
  children: React.ReactNode;
}

/**
 * 텍스트에 형광펜 스트로크, 손그림 동그라미, X 취소선을
 * Rough.js SVG로 덧그려 주는 강조 오버레이 컴포넌트입니다.
 */
export const HighlightOverlay: React.FC<HighlightOverlayProps> = ({
  id,
  styleType,
  color = '#FFE55C',
  isActive,
  shouldAnimate,
  children,
}) => {
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const svg = svgRef.current;
    if (!wrapper || !svg) return;

    // 기존 SVG 내용 초기화
    while (svg.firstChild) {
      svg.removeChild(svg.firstChild);
    }

    if (!isActive) return;

    // 텍스트 실제 크기 측정 (패딩 포함)
    const width = Math.max(wrapper.offsetWidth, 24);
    const height = Math.max(wrapper.offsetHeight, 20);
    const padX = styleType === 'circle' ? 12 : 6;
    const padY = styleType === 'circle' ? 8 : 4;

    const totalW = width + padX * 2;
    const totalH = height + padY * 2;

    svg.setAttribute('width', `${totalW}`);
    svg.setAttribute('height', `${totalH}`);
    svg.setAttribute('viewBox', `0 0 ${totalW} ${totalH}`);
    svg.style.left = `-${padX}px`;
    svg.style.top = `-${padY}px`;

    const rc = rough.svg(svg);
    const seed = stringToSeed(id);

    if (styleType === 'highlighter') {
      // 텍스트 뒤를 굵은 형광펜으로 두 번 쓱 긋는 느낌
      const yMid = totalH * 0.62;
      const stroke1 = rc.line(4, yMid, totalW - 4, yMid - 1, {
        stroke: color,
        strokeWidth: Math.max(height * 0.58, 14),
        roughness: 1.4,
        bowing: 1.5,
        seed,
      });
      svg.appendChild(stroke1);
    } else if (styleType === 'circle') {
      // 손그림 타원 동그라미 강조
      const ellipse = rc.ellipse(
        totalW / 2,
        totalH / 2,
        totalW - 6,
        totalH - 4,
        {
          stroke: '#1e1e1e',
          strokeWidth: 2.4,
          roughness: 1.8,
          bowing: 2,
          fill: color,
          fillStyle: 'hachure',
          fillWeight: 1.2,
          hachureGap: 7,
          seed,
        }
      );
      svg.appendChild(ellipse);
    } else if (styleType === 'crossout') {
      // 손그림 X 취소선 (대각선 두 줄)
      const line1 = rc.line(4, 4, totalW - 4, totalH - 4, {
        stroke: color || '#e11d48',
        strokeWidth: 2.8,
        roughness: 1.6,
        seed,
      });
      const line2 = rc.line(totalW - 4, 4, 4, totalH - 4, {
        stroke: color || '#e11d48',
        strokeWidth: 2.8,
        roughness: 1.6,
        seed: seed + 1,
      });
      svg.appendChild(line1);
      svg.appendChild(line2);
    }

    // 펜 드로잉 애니메이션 적용
    animateSvgPaths(svg, shouldAnimate, 0.5, 0.08, 0.05);
  }, [id, styleType, color, isActive, shouldAnimate]);

  // 형광펜/동그라미는 텍스트 뒤(z-0), X 취소선은 텍스트 위(z-20)에 배치
  const isAboveText = styleType === 'crossout';

  return (
    <span ref={wrapperRef} className="relative inline-block">
      <svg
        ref={svgRef}
        className={`pointer-events-none absolute overflow-visible ${
          isAboveText ? 'z-20' : 'z-0'
        }`}
        style={{ opacity: isActive ? 1 : 0 }}
      />
      <span className="relative z-10">{children}</span>
    </span>
  );
};
