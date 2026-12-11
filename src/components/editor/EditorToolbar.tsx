import React, { useRef, useState } from 'react';
import {
  Download,
  Upload,
  Play,
  PlusSquare,
  RotateCcw,
  PenTool,
} from 'lucide-react';
import { usePresentationStore } from '../../store/usePresentationStore';
import { PresentationData } from '../../types/presentation';

/**
 * 에디터 모드 상단 툴바입니다.
 * - 프레젠테이션 제목 수정
 * - 새 카드 추가
 * - JSON 내보내기 / 불러오기 (유효성 검사 포함)
 * - 발표 모드 전환
 */
export const EditorToolbar: React.FC = () => {
  const {
    presentation,
    setMode,
    setPresentation,
    addCard,
    resetToSample,
  } = usePresentationStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 2500);
  };

  // 현재 프레젠테이션 JSON 파일로 다운로드
  const handleExportJson = () => {
    const jsonString = JSON.stringify(presentation, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const safeTitle = (presentation.title || 'sketchnote-presentation')
      .replace(/[^\w가-힣-]+/g, '_')
      .slice(0, 40);
    link.download = `${safeTitle}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('JSON 파일을 저장했습니다!');
  };

  // JSON 파일 불러오기 및 기본 구조 검증
  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as PresentationData;
        // 필수 배열 구조 검증 (안전한 불러오기)
        if (
          !parsed ||
          typeof parsed.title !== 'string' ||
          !Array.isArray(parsed.cards) ||
          !Array.isArray(parsed.arrows) ||
          !Array.isArray(parsed.steps)
        ) {
          throw new Error('올바른 Sketchnote JSON 형식이 아닙니다.');
        }
        setPresentation(parsed);
        showToast('JSON 프레젠테이션을 불러왔습니다!');
      } catch (err) {
        alert(
          err instanceof Error
            ? `불러오기 실패: ${err.message}`
            : 'JSON 파일을 읽는 중 오류가 발생했습니다.'
        );
      } finally {
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    };
    reader.readAsText(file, 'utf-8');
  };

  // 프레젠테이션 제목 변경
  const handleTitleChange = (newTitle: string) => {
    setPresentation({
      ...presentation,
      title: newTitle,
    });
  };

  return (
    <header className="z-50 flex h-14 shrink-0 items-center justify-between border-b-2 border-ink bg-white px-4 font-sans">
      {/* 좌측: 로고 + 제목 입력 */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 rounded border-2 border-ink bg-highlighter px-2.5 py-1 text-sm font-bold text-ink">
          <PenTool className="h-4 w-4" />
          <span>에디터 모드</span>
        </div>

        <input
          type="text"
          value={presentation.title}
          onChange={(e) => handleTitleChange(e.target.value)}
          placeholder="프레젠테이션 제목"
          className="w-64 rounded border border-ink/30 bg-gray-50 px-2.5 py-1 text-sm font-bold text-ink focus:border-ink focus:bg-white focus:outline-none"
        />

        {statusMsg && (
          <span className="rounded bg-ink px-2.5 py-1 text-xs font-semibold text-highlighter">
            {statusMsg}
          </span>
        )}
      </div>

      {/* 우측: 주요 도구 버튼들 */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={addCard}
          className="flex items-center gap-1.5 rounded border-2 border-ink bg-white px-3 py-1.5 text-xs font-bold text-ink transition hover:bg-highlighter"
        >
          <PlusSquare className="h-4 w-4" />
          <span>새 카드 추가</span>
        </button>

        <div className="mx-1 h-5 w-px bg-ink/20" />

        {/* JSON 불러오기 */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleImportJson}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-1.5 rounded border border-ink/60 bg-white px-2.5 py-1.5 text-xs font-semibold text-ink transition hover:bg-gray-100"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>JSON 불러오기</span>
        </button>

        {/* JSON 내보내기 */}
        <button
          type="button"
          onClick={handleExportJson}
          className="flex items-center gap-1.5 rounded border border-ink/60 bg-white px-2.5 py-1.5 text-xs font-semibold text-ink transition hover:bg-gray-100"
        >
          <Download className="h-3.5 w-3.5" />
          <span>JSON 내보내기</span>
        </button>

        {/* 샘플로 초기화 */}
        <button
          type="button"
          onClick={() => {
            if (window.confirm('기본 6개 카드 샘플 데이터로 되돌릴까요?')) {
              resetToSample();
              showToast('샘플 데이터로 초기화했습니다.');
            }
          }}
          title="기본 샘플로 되돌리기"
          className="flex items-center gap-1 rounded border border-ink/40 bg-white px-2 py-1.5 text-xs font-semibold text-ink/70 transition hover:bg-gray-100 hover:text-ink"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>초기화</span>
        </button>

        <div className="mx-1 h-5 w-px bg-ink/20" />

        {/* 발표 모드 전환 버튼 */}
        <button
          type="button"
          onClick={() => setMode('present')}
          className="flex items-center gap-1.5 rounded border-2 border-ink bg-highlighter px-3.5 py-1.5 text-xs font-extrabold text-ink shadow-[2px_2px_0px_#1e1e1e] transition hover:brightness-95 active:translate-y-0.5"
        >
          <Play className="h-3.5 w-3.5 fill-ink" />
          <span>발표 시작</span>
        </button>
      </div>
    </header>
  );
};
