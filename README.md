# Sketchnote PPT — 화이트보드 애니메이션 프레젠테이션

도트 그리드 무한 캔버스 위에서 손그림(Sketchnote) 스타일의 카드·차트·화살표가 순차적으로 그려지고, 카메라가 카드 간 부드럽게 패닝·줌인/줌아웃하며 발표를 진행하는 웹 애플리케이션입니다.

## 주요 기능
- **발표 모드 (Present Mode)**
  - 키보드 `→` / `Space` / `←` / `O`(전체보기) / `R`(재시작) 지원
  - GSAP 기반 부드러운 카메라 패닝·줌인 및 마지막 스텝 자동 전체 줌아웃(Overview)
  - Rough.js SVG `stroke-dashoffset` 펜 드로잉 애니메이션 & 텍스트 좌→우 와이프(`clip-path`)
  - 손그림 가로/세로 빗금 막대 차트, 형광펜·동그라미·X 취소선 강조 오버레이, 참고 자료 팝업 카드
- **에디터 모드 (Edit Mode)**
  - 좌측 스텝 타임라인 순서 관리 (추가/삭제/순서 변경/액션 지정)
  - 중앙 무한 캔버스 카드 드래그 배치, 마우스 휠 줌, 배경 패닝
  - 우측 속성 편집 패널 (제목, 텍스트, 차트 수치, 강조 색상 실시간 수정)
  - JSON 내보내기 / 불러오기

## 기술 스택
- React 18 + TypeScript + Vite
- Tailwind CSS
- Rough.js (SVG 모드)
- GSAP
- Zustand
- Lucide React

## 로컬 실행 방법
```bash
npm install
npm run dev
```
