import React, { useEffect, useRef } from 'react';
import rough from 'roughjs';
import gsap from 'gsap';
import { ReferencePopupData } from '../../types/presentation';
import { stringToSeed } from '../../utils/roughHelper';

interface ReferencePopupProps {
  popup: ReferencePopupData;
  /** 현재 화면에 떠 있어야 하는 상태인지 여부 */
  isOpen: boolean;
}

/**
 * 노란 상단 라벨 + 손그림 일러스트(또는 이미지)가 카드 위에 겹쳐 등장했다가
 * 다음 스텝에서 부드럽게 퇴장하는 참고 자료 팝업 카드입니다.
 */
export const ReferencePopup: React.FC<ReferencePopupProps> = ({
  popup,
  isOpen,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const frameSvgRef = useRef<SVGSVGElement>(null);
  const illustSvgRef = useRef<SVGSVGElement>(null);

  // 팝업 외곽 손그림 프레임 그리기
  useEffect(() => {
    const svg = frameSvgRef.current;
    if (!svg) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    const rc = rough.svg(svg);
    const seed = stringToSeed(popup.id);

    // 흰색 배경 카드 테두리
    svg.appendChild(
      rc.rectangle(4, 4, 332, 236, {
        fill: '#ffffff',
        fillStyle: 'solid',
        stroke: '#1e1e1e',
        strokeWidth: 2.6,
        roughness: 1.5,
        seed,
      })
    );

    // 노란색 상단 라벨 바
    svg.appendChild(
      rc.rectangle(4, 4, 332, 38, {
        fill: '#FFE55C',
        fillStyle: 'solid',
        stroke: '#1e1e1e',
        strokeWidth: 2.2,
        roughness: 1.2,
        seed: seed + 1,
      })
    );
  }, [popup.id]);

  // 팝업 내부 손그림 다이어그램 일러스트 그리기
  useEffect(() => {
    const svg = illustSvgRef.current;
    if (!svg || popup.imageUrl) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    const rc = rough.svg(svg);
    const seed = stringToSeed(`${popup.id}-illust`);

    if (popup.illustration === 'brain-map') {
      // 언어(좌) + 시각(우) => 장기 기억(중앙) 손그림 다이어그램
      svg.appendChild(
        rc.circle(68, 52, 66, {
          fill: '#f1f5f9',
          fillStyle: 'hachure',
          stroke: '#1e1e1e',
          strokeWidth: 2,
          seed,
        })
      );
      svg.appendChild(
        rc.circle(232, 52, 66, {
          fill: '#FFE55C',
          fillStyle: 'hachure',
          stroke: '#1e1e1e',
          strokeWidth: 2,
          seed: seed + 1,
        })
      );
      svg.appendChild(
        rc.line(104, 52, 134, 52, { stroke: '#1e1e1e', strokeWidth: 2, seed: seed + 2 })
      );
      svg.appendChild(
        rc.line(166, 52, 196, 52, { stroke: '#1e1e1e', strokeWidth: 2, seed: seed + 3 })
      );
      svg.appendChild(
        rc.circle(150, 52, 28, {
          fill: '#FFE55C',
          fillStyle: 'solid',
          stroke: '#1e1e1e',
          strokeWidth: 2,
          seed: seed + 4,
        })
      );
    } else {
      // 부분 → 연결 → 전체(Overview) 카메라 흐름 도식
      svg.appendChild(
        rc.rectangle(24, 24, 62, 50, {
          fill: '#FFE55C',
          fillStyle: 'hachure',
          stroke: '#1e1e1e',
          strokeWidth: 2,
          seed,
        })
      );
      svg.appendChild(
        rc.line(92, 49, 122, 49, { stroke: '#1e1e1e', strokeWidth: 2, seed: seed + 1 })
      );
      svg.appendChild(
        rc.rectangle(128, 24, 62, 50, {
          fill: '#ffffff',
          fillStyle: 'solid',
          stroke: '#1e1e1e',
          strokeWidth: 2,
          seed: seed + 2,
        })
      );
      svg.appendChild(
        rc.line(196, 49, 224, 49, { stroke: '#1e1e1e', strokeWidth: 2, seed: seed + 3 })
      );
      svg.appendChild(
        rc.rectangle(230, 18, 56, 62, {
          fill: '#FFE55C',
          fillStyle: 'solid',
          stroke: '#1e1e1e',
          strokeWidth: 2.2,
          seed: seed + 4,
        })
      );
    }
  }, [popup.id, popup.illustration, popup.imageUrl]);

  // 팝업 등장 / 퇴장 GSAP 애니메이션
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    gsap.killTweensOf(el);
    if (isOpen) {
      gsap.fromTo(
        el,
        { opacity: 0, y: 26, scale: 0.9, rotation: -3 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          rotation: 1.2,
          duration: 0.45,
          ease: 'back.out(1.6)',
        }
      );
    } else {
      gsap.to(el, {
        opacity: 0,
        y: -24,
        scale: 0.92,
        rotation: 4,
        duration: 0.3,
        ease: 'power2.in',
      });
    }
  }, [isOpen]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute -right-12 -bottom-8 z-40 h-[244px] w-[340px] sketch-shadow"
      style={{ opacity: 0 }}
    >
      {/* 손그림 팝업 프레임 + 노란 상단 라벨 배경 */}
      <svg
        ref={frameSvgRef}
        width={340}
        height={244}
        viewBox="0 0 340 244"
        className="absolute inset-0"
      />

      {/* 팝업 텍스트 & 일러스트 내용 */}
      <div className="relative z-10 flex h-full flex-col">
        {/* 상단 노란 라벨 텍스트 */}
        <div className="flex h-[42px] items-center justify-between px-4 pt-1">
          <span className="text-base font-bold tracking-wide text-ink">
            📌 {popup.label}
          </span>
        </div>

        {/* 일러스트 / 이미지 영역 */}
        <div className="flex flex-1 flex-col items-center justify-between px-4 py-2">
          <div className="text-lg font-bold text-ink">{popup.title}</div>

          {popup.imageUrl ? (
            <img
              src={popup.imageUrl}
              alt={popup.title}
              className="h-[96px] w-full rounded border border-ink/20 object-cover"
            />
          ) : (
            <div className="relative h-[100px] w-[300px]">
              <svg
                ref={illustSvgRef}
                width={300}
                height={100}
                viewBox="0 0 300 100"
              />
              {popup.illustration === 'brain-map' ? (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-between px-10 text-sm font-bold text-ink">
                  <span>언어</span>
                  <span className="text-base">+</span>
                  <span>시각</span>
                </div>
              ) : (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-between px-8 text-xs font-bold text-ink">
                  <span>줌인</span>
                  <span>패닝</span>
                  <span>전체보기</span>
                </div>
              )}
            </div>
          )}

          <p className="text-center text-sm leading-snug text-ink/85">
            {popup.caption}
          </p>
        </div>
      </div>
    </div>
  );
};
