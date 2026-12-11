import React, { useEffect, useRef } from 'react';
import rough from 'roughjs';
import { ChartElement } from '../../types/presentation';
import { animateSvgPaths, stringToSeed } from '../../utils/roughHelper';

interface SketchChartProps {
  chart: ChartElement;
  /** 카드가 화면에 표시되는 상태인지 여부 */
  isVisible: boolean;
  /** 방금 등장하여 드로잉 애니메이션을 재생할지 여부 */
  shouldAnimate: boolean;
  /** 차트 영역 너비(px) */
  width?: number;
  /** 차트 영역 높이(px) */
  height?: number;
}

/**
 * Rough.js SVG 모드로 빗금 채우기(Hachure) 가로/세로 막대 차트를 그리는 컴포넌트입니다.
 */
export const SketchChart: React.FC<SketchChartProps> = ({
  chart,
  isVisible,
  shouldAnimate,
  width = 380,
  height = 195,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    while (svg.firstChild) {
      svg.removeChild(svg.firstChild);
    }

    if (!isVisible) return;

    const rc = rough.svg(svg);
    const baseSeed = stringToSeed(chart.id);
    const maxVal =
      chart.maxValue ?? Math.max(...chart.data.map((d) => d.value), 100);

    if (chart.chartType === 'bar-horizontal') {
      // 가로 막대 차트 레이아웃
      const labelWidth = 104;
      const rightPad = 44;
      const topPad = 10;
      const bottomPad = 14;
      const chartAreaW = width - labelWidth - rightPad;
      const chartAreaH = height - topPad - bottomPad;
      const rowHeight = chartAreaH / chart.data.length;
      const barHeight = Math.min(rowHeight * 0.62, 26);

      // 왼쪽 기준 축선 (손그림)
      const axis = rc.line(
        labelWidth,
        topPad - 4,
        labelWidth,
        height - bottomPad + 4,
        {
          stroke: '#1e1e1e',
          strokeWidth: 2,
          roughness: 1.2,
          seed: baseSeed,
        }
      );
      svg.appendChild(axis);

      chart.data.forEach((item, idx) => {
        const y = topPad + idx * rowHeight + (rowHeight - barHeight) / 2;
        const barW = Math.max((item.value / maxVal) * chartAreaW, 8);

        // 빗금 채우기 막대
        const rect = rc.rectangle(labelWidth + 4, y, barW, barHeight, {
          stroke: '#1e1e1e',
          strokeWidth: item.highlight ? 2.2 : 1.5,
          fill: item.highlight ? '#FFE55C' : '#cbd5e1',
          fillStyle: 'hachure',
          fillWeight: item.highlight ? 2.6 : 1.4,
          hachureGap: item.highlight ? 4.5 : 6,
          hachureAngle: -41,
          roughness: 1.4,
          seed: baseSeed + idx + 1,
        });
        svg.appendChild(rect);

        // 항목 라벨 텍스트
        const labelText = document.createElementNS(
          'http://www.w3.org/2000/svg',
          'text'
        );
        labelText.setAttribute('x', `${labelWidth - 8}`);
        labelText.setAttribute('y', `${y + barHeight / 2 + 5}`);
        labelText.setAttribute('text-anchor', 'end');
        labelText.setAttribute('font-size', '15');
        labelText.setAttribute('font-weight', item.highlight ? '700' : '400');
        labelText.setAttribute('fill', '#1e1e1e');
        labelText.textContent = item.label;
        svg.appendChild(labelText);

        // 수치 라벨 텍스트
        const valText = document.createElementNS(
          'http://www.w3.org/2000/svg',
          'text'
        );
        valText.setAttribute('x', `${labelWidth + barW + 10}`);
        valText.setAttribute('y', `${y + barHeight / 2 + 5}`);
        valText.setAttribute('font-size', '16');
        valText.setAttribute('font-weight', '700');
        valText.setAttribute('fill', '#1e1e1e');
        valText.textContent = `${item.value}${chart.unit ?? ''}`;
        svg.appendChild(valText);
      });
    } else {
      // 세로 막대 차트 레이아웃
      const leftPad = 24;
      const rightPad = 16;
      const topPad = 26;
      const bottomPad = 32;
      const chartAreaW = width - leftPad - rightPad;
      const chartAreaH = height - topPad - bottomPad;
      const colWidth = chartAreaW / chart.data.length;
      const barWidth = Math.min(colWidth * 0.56, 48);

      // 하단 기준 X축선
      const xAxis = rc.line(
        leftPad - 4,
        height - bottomPad,
        width - rightPad + 4,
        height - bottomPad,
        {
          stroke: '#1e1e1e',
          strokeWidth: 2,
          roughness: 1.2,
          seed: baseSeed,
        }
      );
      svg.appendChild(xAxis);

      chart.data.forEach((item, idx) => {
        const barH = Math.max((item.value / maxVal) * chartAreaH, 10);
        const x = leftPad + idx * colWidth + (colWidth - barWidth) / 2;
        const y = height - bottomPad - barH;

        const rect = rc.rectangle(x, y, barWidth, barH, {
          stroke: '#1e1e1e',
          strokeWidth: item.highlight ? 2.2 : 1.5,
          fill: item.highlight ? '#FFE55C' : '#cbd5e1',
          fillStyle: 'hachure',
          fillWeight: item.highlight ? 2.6 : 1.4,
          hachureGap: item.highlight ? 4.5 : 6,
          hachureAngle: -41,
          roughness: 1.4,
          seed: baseSeed + idx + 1,
        });
        svg.appendChild(rect);

        // 막대 위 수치
        const valText = document.createElementNS(
          'http://www.w3.org/2000/svg',
          'text'
        );
        valText.setAttribute('x', `${x + barWidth / 2}`);
        valText.setAttribute('y', `${y - 6}`);
        valText.setAttribute('text-anchor', 'middle');
        valText.setAttribute('font-size', '15');
        valText.setAttribute('font-weight', '700');
        valText.setAttribute('fill', '#1e1e1e');
        valText.textContent = `${item.value}${chart.unit ?? ''}`;
        svg.appendChild(valText);

        // 막대 아래 라벨
        const labelText = document.createElementNS(
          'http://www.w3.org/2000/svg',
          'text'
        );
        labelText.setAttribute('x', `${x + barWidth / 2}`);
        labelText.setAttribute('y', `${height - bottomPad + 20}`);
        labelText.setAttribute('text-anchor', 'middle');
        labelText.setAttribute('font-size', '15');
        labelText.setAttribute('font-weight', item.highlight ? '700' : '400');
        labelText.setAttribute('fill', '#1e1e1e');
        labelText.textContent = item.label;
        svg.appendChild(labelText);
      });
    }

    // 차트 드로잉 애니메이션 (카드 테두리가 그려진 뒤 순차 시작)
    animateSvgPaths(svg, shouldAnimate, 0.45, 0.03, 0.45);
  }, [chart, isVisible, shouldAnimate, width, height]);

  return (
    <div className="mt-1 flex flex-col items-center">
      {chart.title && (
        <div className="mb-1 text-base font-bold text-ink/80">
          {chart.title}
        </div>
      )}
      <svg
        ref={svgRef}
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="overflow-visible"
      />
    </div>
  );
};
