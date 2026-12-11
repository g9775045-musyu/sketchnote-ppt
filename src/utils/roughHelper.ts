import gsap from 'gsap';

/**
 * SVG 내부의 모든 <path> 요소를 찾아 펜으로 직접 그리는 듯한
 * stroke-dashoffset 애니메이션을 실행합니다.
 *
 * @param svgElement 애니메이션을 적용할 SVG 루트 요소
 * @param animate true면 순차적으로 그려지는 애니메이션 재생, false면 즉시 완성 상태 표시
 * @param duration 각 선이 그려지는 시간 (초)
 * @param stagger 다음 선이 시작되기까지의 간격 (초)
 * @param delay 전체 애니메이션 시작 지연 시간 (초)
 */
export function animateSvgPaths(
  svgElement: SVGSVGElement | null,
  animate: boolean,
  duration = 0.55,
  stagger = 0.04,
  delay = 0
): gsap.core.Tween | null {
  if (!svgElement) return null;

  const paths = Array.from(svgElement.querySelectorAll('path'));
  if (paths.length === 0) return null;

  // 기존 애니메이션 정리
  gsap.killTweensOf(paths);

  if (!animate) {
    // 즉시 완성 상태 (이미 지나온 스텝이거나 뒤로 가기 시)
    paths.forEach((path) => {
      path.style.strokeDasharray = 'none';
      path.style.strokeDashoffset = '0';
      path.style.opacity = '1';
    });
    return null;
  }

  // 각 path의 실제 길이를 계산해 stroke-dasharray / stroke-dashoffset 초기값 설정
  paths.forEach((path) => {
    try {
      const length = path.getTotalLength();
      path.style.strokeDasharray = `${length}`;
      path.style.strokeDashoffset = `${length}`;
      path.style.opacity = '1';
    } catch {
      // 길이를 구할 수 없는 예외적인 경로는 기본 표시
      path.style.opacity = '1';
    }
  });

  // GSAP으로 strokeDashoffset을 0으로 줄이며 펜 드로잉 연출
  return gsap.to(paths, {
    strokeDashoffset: 0,
    duration,
    stagger,
    delay,
    ease: 'power2.out',
    onComplete: () => {
      paths.forEach((path) => {
        path.style.strokeDasharray = 'none';
      });
    },
  });
}

/**
 * 문자열 ID를 안정적인 숫자 시드(seed)로 변환합니다.
 * Rough.js에 동일한 seed를 전달하면 리렌더링 시 손그림 선이 떨리지 않고 일관되게 유지됩니다.
 */
export function stringToSeed(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) + 1;
}
