import React from 'react';
import {
  Sliders,
  Trash2,
  Plus,
  Type,
  BarChart2,
  MessageSquare,
} from 'lucide-react';
import { usePresentationStore } from '../../store/usePresentationStore';
import {
  ChartElement,
  HighlightStyle,
  TextElement,
} from '../../types/presentation';

/** 스케치노트 스타일에 잘 어울리는 형광펜 추천 색상 팔레트 */
const ACCENT_PRESETS = [
  { name: '형광 노랑', hex: '#FFE55C' },
  { name: '형광 민트', hex: '#86EFAC' },
  { name: '형광 하늘', hex: '#93C5FD' },
  { name: '형광 핑크', hex: '#FDA4AF' },
  { name: '형광 오렌지', hex: '#FDBA74' },
];

/**
 * 에디터 우측: 선택된 카드의 제목, 텍스트, 차트 수치, 강조 색상 등을
 * 실시간으로 편집하는 속성 인스펙터 패널입니다.
 */
export const PropertyInspector: React.FC = () => {
  const {
    presentation,
    selectedCardId,
    updateCard,
    deleteCard,
    updateElement,
    addElement,
    deleteElement,
  } = usePresentationStore();

  const card = presentation.cards.find((c) => c.id === selectedCardId) ?? null;

  if (!card) {
    return (
      <aside className="flex h-full w-80 shrink-0 flex-col border-l-2 border-ink bg-white font-sans">
        <div className="flex items-center gap-1.5 border-b-2 border-ink bg-gray-50 px-3 py-2.5 text-sm font-bold text-ink">
          <Sliders className="h-4 w-4" />
          <span>속성 편집</span>
        </div>
        <div className="flex flex-1 flex-col items-center justify-center p-6 text-center text-xs text-ink/60">
          <p className="font-bold text-ink">선택된 카드가 없습니다.</p>
          <p className="mt-1">
            중앙 캔버스에서 카드를 클릭하면 제목, 텍스트, 차트 수치, 강조 색상을
            편집할 수 있습니다.
          </p>
        </div>
      </aside>
    );
  }

  return (
    <aside className="flex h-full w-80 shrink-0 flex-col border-l-2 border-ink bg-white font-sans">
      {/* 패널 헤더 */}
      <div className="flex items-center justify-between border-b-2 border-ink bg-gray-50 px-3 py-2.5">
        <div className="flex items-center gap-1.5 text-sm font-bold text-ink">
          <Sliders className="h-4 w-4" />
          <span>카드 속성 편집</span>
        </div>
        <button
          type="button"
          onClick={() => {
            if (window.confirm(`"${card.title}" 카드를 삭제할까요?`)) {
              deleteCard(card.id);
            }
          }}
          className="flex items-center gap-1 rounded border border-rose-300 bg-rose-50 px-2 py-0.5 text-xs font-bold text-rose-600 hover:bg-rose-100"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>삭제</span>
        </button>
      </div>

      {/* 속성 편집 스크롤 영역 */}
      <div className="flex-1 space-y-5 overflow-y-auto p-3.5">
        {/* 1) 카드 기본 정보 */}
        <section className="space-y-2.5">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-ink/60">
            기본 정보
          </h3>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-ink/70">
              리본 제목
            </label>
            <input
              type="text"
              value={card.title}
              onChange={(e) => updateCard(card.id, { title: e.target.value })}
              className="w-full rounded border border-ink/40 px-2.5 py-1.5 text-xs font-bold text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-ink/70">
                상단 배지
              </label>
              <input
                type="text"
                value={card.badge ?? ''}
                onChange={(e) => updateCard(card.id, { badge: e.target.value })}
                placeholder="예: 01 · INTRO"
                className="w-full rounded border border-ink/40 px-2 py-1 text-xs text-ink"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold text-ink/70">
                강조 색상
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  type="color"
                  value={card.accentColor || '#FFE55C'}
                  onChange={(e) =>
                    updateCard(card.id, { accentColor: e.target.value })
                  }
                  className="h-7 w-9 cursor-pointer rounded border border-ink/40 bg-white p-0.5"
                />
                <span className="font-mono text-[11px] text-ink/70">
                  {card.accentColor || '#FFE55C'}
                </span>
              </div>
            </div>
          </div>

          {/* 형광 색상 프리셋 버튼 */}
          <div className="flex items-center gap-1.5">
            {ACCENT_PRESETS.map((preset) => (
              <button
                key={preset.hex}
                type="button"
                title={preset.name}
                onClick={() =>
                  updateCard(card.id, { accentColor: preset.hex })
                }
                className={`h-6 w-6 rounded-full border-2 transition ${
                  (card.accentColor || '#FFE55C').toLowerCase() ===
                  preset.hex.toLowerCase()
                    ? 'scale-110 border-ink'
                    : 'border-ink/30 hover:scale-105'
                }`}
                style={{ backgroundColor: preset.hex }}
              />
            ))}
          </div>

          {/* 카드 위치 & 크기 미세 조정 */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-ink/70">
                너비 (px)
              </label>
              <input
                type="number"
                min={280}
                max={720}
                step={10}
                value={card.width}
                onChange={(e) =>
                  updateCard(card.id, {
                    width: Math.max(280, Number(e.target.value) || 440),
                  })
                }
                className="w-full rounded border border-ink/40 px-2 py-1 text-xs text-ink"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-ink/70">
                높이 (px)
              </label>
              <input
                type="number"
                min={220}
                max={640}
                step={10}
                value={card.height}
                onChange={(e) =>
                  updateCard(card.id, {
                    height: Math.max(220, Number(e.target.value) || 360),
                  })
                }
                className="w-full rounded border border-ink/40 px-2 py-1 text-xs text-ink"
              />
            </div>
          </div>
        </section>

        <hr className="border-ink/15" />

        {/* 2) 내부 요소 목록 편집 */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-ink/60">
              내부 요소 ({card.elements.length})
            </h3>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => addElement(card.id, 'text')}
                title="텍스트 추가"
                className="flex items-center gap-0.5 rounded border border-ink/40 bg-white px-1.5 py-0.5 text-[11px] font-bold hover:bg-highlighter"
              >
                <Type className="h-3 w-3" />
                <span>글</span>
              </button>
              <button
                type="button"
                onClick={() => addElement(card.id, 'chart')}
                title="막대 차트 추가"
                className="flex items-center gap-0.5 rounded border border-ink/40 bg-white px-1.5 py-0.5 text-[11px] font-bold hover:bg-highlighter"
              >
                <BarChart2 className="h-3 w-3" />
                <span>차트</span>
              </button>
              <button
                type="button"
                onClick={() => addElement(card.id, 'callout')}
                title="강조 박스 추가"
                className="flex items-center gap-0.5 rounded border border-ink/40 bg-white px-1.5 py-0.5 text-[11px] font-bold hover:bg-highlighter"
              >
                <MessageSquare className="h-3 w-3" />
                <span>박스</span>
              </button>
            </div>
          </div>

          {card.elements.map((el, idx) => (
            <div
              key={el.id}
              className="space-y-2 rounded border-2 border-ink/20 bg-gray-50/80 p-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-ink/70">
                  #{idx + 1}{' '}
                  {el.type === 'text'
                    ? '텍스트'
                    : el.type === 'chart'
                    ? '손그림 차트'
                    : '강조 박스'}
                </span>
                <button
                  type="button"
                  onClick={() => deleteElement(card.id, el.id)}
                  title="요소 삭제"
                  className="rounded p-0.5 text-rose-500 hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* --- 텍스트 요소 편집 --- */}
              {el.type === 'text' && (
                <div className="space-y-2">
                  <select
                    value={el.variant || 'body'}
                    onChange={(e) =>
                      updateElement(card.id, el.id, (prev) => ({
                        ...(prev as TextElement),
                        variant: e.target.value as TextElement['variant'],
                      }))
                    }
                    className="w-full rounded border border-ink/30 bg-white px-2 py-1 text-xs"
                  >
                    <option value="heading">큰 제목 (Heading)</option>
                    <option value="bullet">불릿 항목 (Bullet)</option>
                    <option value="body">일반 본문 (Body)</option>
                  </select>

                  <textarea
                    rows={2}
                    value={el.content}
                    onChange={(e) =>
                      updateElement(card.id, el.id, (prev) => ({
                        ...(prev as TextElement),
                        content: e.target.value,
                      }))
                    }
                    className="w-full rounded border border-ink/30 bg-white px-2 py-1 text-xs text-ink"
                  />

                  {/* 텍스트 강조 오버레이 설정 */}
                  <div className="grid grid-cols-2 gap-1.5">
                    <select
                      value={el.highlight?.style ?? 'none'}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateElement(card.id, el.id, (prev) => {
                          const t = prev as TextElement;
                          if (val === 'none') {
                            const { highlight: _removed, ...rest } = t;
                            return rest;
                          }
                          return {
                            ...t,
                            highlight: {
                              style: val as HighlightStyle,
                              color:
                                t.highlight?.color ??
                                (val === 'crossout' ? '#e11d48' : '#FFE55C'),
                              targetWord: t.highlight?.targetWord ?? '',
                            },
                          };
                        });
                      }}
                      className="rounded border border-ink/30 bg-white px-1.5 py-1 text-[11px]"
                    >
                      <option value="none">강조 없음</option>
                      <option value="highlighter">형광펜 밑줄</option>
                      <option value="circle">손그림 동그라미</option>
                      <option value="crossout">X 취소선</option>
                    </select>

                    {el.highlight && (
                      <input
                        type="color"
                        value={el.highlight.color || '#FFE55C'}
                        onChange={(e) =>
                          updateElement(card.id, el.id, (prev) => {
                            const t = prev as TextElement;
                            return {
                              ...t,
                              highlight: {
                                style: t.highlight?.style ?? 'highlighter',
                                targetWord: t.highlight?.targetWord,
                                color: e.target.value,
                              },
                            };
                          })
                        }
                        className="h-7 w-full cursor-pointer rounded border border-ink/30 bg-white p-0.5"
                      />
                    )}
                  </div>

                  {el.highlight && (
                    <input
                      type="text"
                      value={el.highlight.targetWord ?? ''}
                      onChange={(e) =>
                        updateElement(card.id, el.id, (prev) => {
                          const t = prev as TextElement;
                          return {
                            ...t,
                            highlight: {
                              style: t.highlight?.style ?? 'highlighter',
                              color: t.highlight?.color,
                              targetWord: e.target.value,
                            },
                          };
                        })
                      }
                      placeholder="강조할 단어 (비우면 문장 전체)"
                      className="w-full rounded border border-ink/30 bg-white px-2 py-1 text-[11px]"
                    />
                  )}
                </div>
              )}

              {/* --- 콜아웃 박스 편집 --- */}
              {el.type === 'callout' && (
                <div className="space-y-2">
                  <textarea
                    rows={2}
                    value={el.content}
                    onChange={(e) =>
                      updateElement(card.id, el.id, (prev) =>
                        prev.type === 'callout'
                          ? { ...prev, content: e.target.value }
                          : prev
                      )
                    }
                    className="w-full rounded border border-ink/30 bg-white px-2 py-1 text-xs"
                  />
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-ink/70">
                      박스 배경색:
                    </span>
                    <input
                      type="color"
                      value={el.color || '#FFE55C'}
                      onChange={(e) =>
                        updateElement(card.id, el.id, (prev) =>
                          prev.type === 'callout'
                            ? { ...prev, color: e.target.value }
                            : prev
                        )
                      }
                      className="h-6 w-10 cursor-pointer rounded border border-ink/30 bg-white p-0.5"
                    />
                  </div>
                </div>
              )}

              {/* --- 막대 차트 요소 편집 --- */}
              {el.type === 'chart' && (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-1.5">
                    <select
                      value={el.chartType}
                      onChange={(e) =>
                        updateElement(card.id, el.id, (prev) => ({
                          ...(prev as ChartElement),
                          chartType: e.target.value as ChartElement['chartType'],
                        }))
                      }
                      className="rounded border border-ink/30 bg-white px-1.5 py-1 text-[11px]"
                    >
                      <option value="bar-horizontal">가로 막대</option>
                      <option value="bar-vertical">세로 막대</option>
                    </select>
                    <input
                      type="text"
                      value={el.unit ?? ''}
                      onChange={(e) =>
                        updateElement(card.id, el.id, (prev) => ({
                          ...(prev as ChartElement),
                          unit: e.target.value,
                        }))
                      }
                      placeholder="단위 (예: %)"
                      className="rounded border border-ink/30 bg-white px-2 py-1 text-[11px]"
                    />
                  </div>

                  <input
                    type="text"
                    value={el.title ?? ''}
                    onChange={(e) =>
                      updateElement(card.id, el.id, (prev) => ({
                        ...(prev as ChartElement),
                        title: e.target.value,
                      }))
                    }
                    placeholder="차트 제목"
                    className="w-full rounded border border-ink/30 bg-white px-2 py-1 text-xs"
                  />

                  {/* 차트 각 항목 수치 편집 */}
                  <div className="space-y-1.5">
                    {el.data.map((item, dataIdx) => (
                      <div
                        key={dataIdx}
                        className="flex items-center gap-1 text-[11px]"
                      >
                        <input
                          type="text"
                          value={item.label}
                          onChange={(e) =>
                            updateElement(card.id, el.id, (prev) => {
                              const c = prev as ChartElement;
                              const nextData = c.data.map((d, i) =>
                                i === dataIdx
                                  ? { ...d, label: e.target.value }
                                  : d
                              );
                              return { ...c, data: nextData };
                            })
                          }
                          className="w-24 rounded border border-ink/30 bg-white px-1.5 py-0.5"
                        />
                        <input
                          type="number"
                          value={item.value}
                          onChange={(e) =>
                            updateElement(card.id, el.id, (prev) => {
                              const c = prev as ChartElement;
                              const nextData = c.data.map((d, i) =>
                                i === dataIdx
                                  ? { ...d, value: Number(e.target.value) || 0 }
                                  : d
                              );
                              return { ...c, data: nextData };
                            })
                          }
                          className="w-14 rounded border border-ink/30 bg-white px-1.5 py-0.5 text-right"
                        />
                        <label
                          title="형광 노랑 강조"
                          className="flex cursor-pointer items-center gap-0.5"
                        >
                          <input
                            type="checkbox"
                            checked={Boolean(item.highlight)}
                            onChange={(e) =>
                              updateElement(card.id, el.id, (prev) => {
                                const c = prev as ChartElement;
                                const nextData = c.data.map((d, i) =>
                                  i === dataIdx
                                    ? { ...d, highlight: e.target.checked }
                                    : d
                                );
                                return { ...c, data: nextData };
                              })
                            }
                          />
                          <span>강조</span>
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            updateElement(card.id, el.id, (prev) => {
                              const c = prev as ChartElement;
                              return {
                                ...c,
                                data: c.data.filter((_, i) => i !== dataIdx),
                              };
                            })
                          }
                          className="ml-auto text-rose-500 hover:text-rose-700"
                        >
                          ×
                        </button>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() =>
                        updateElement(card.id, el.id, (prev) => {
                          const c = prev as ChartElement;
                          return {
                            ...c,
                            data: [
                              ...c.data,
                              {
                                label: `항목 ${c.data.length + 1}`,
                                value: 50,
                              },
                            ],
                          };
                        })
                      }
                      className="flex w-full items-center justify-center gap-1 rounded border border-dashed border-ink/40 py-1 text-[11px] font-bold text-ink/70 hover:bg-white"
                    >
                      <Plus className="h-3 w-3" />
                      <span>차트 항목 추가</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </section>
      </div>
    </aside>
  );
};
