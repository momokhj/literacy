import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { TeacherSettings, MatchPair } from '../types/literacy';
import { VisualSymbol } from './VisualSymbols';

export function getOrderedMatchTargets(pairs: MatchPair[]): MatchPair[] {
  if (pairs.length <= 1) return [...pairs];
  if (pairs.length === 2) return [pairs[1], pairs[0]];
  // Rotate by 1 so no pair sits trivially straight across, while keeping deterministic order
  return [...pairs.slice(1), pairs[0]];
}

export function shouldRenderPictureOnlyTarget(
  target: MatchPair,
  showOptionImages: boolean
): boolean {
  if (!showOptionImages || !target.imageId) return false;
  const alt = (target.imageAlt || '').trim();
  return /그림$|삽화$|아이콘$/.test(alt);
}

interface LineSegment {
  leftId: string;
  rightId: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface DragPreview {
  leftId: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface WordPictureMatchQuestionProps {
  questionId: string;
  matchPairs: MatchPair[];
  matchedPairs: Record<string, string>;
  settings: TeacherSettings;
  optionStyle: React.CSSProperties;
  compact?: boolean;
  canIndividualSpeak: boolean;
  onActivate: () => void;
  onSpeakText: (text: string, itemId: string) => void;
  onChangeMatches: (nextMatches: Record<string, string>) => void;
  onResetMatches: () => void;
}

export const WordPictureMatchQuestion: React.FC<WordPictureMatchQuestionProps> = ({
  questionId,
  matchPairs,
  matchedPairs,
  settings,
  optionStyle,
  compact = false,
  canIndividualSpeak,
  onActivate,
  onSpeakText,
  onChangeMatches,
  onResetMatches,
}) => {
  const rightTargets = useMemo(() => getOrderedMatchTargets(matchPairs), [matchPairs]);
  const [activeLeftId, setActiveLeftId] = useState<string | null>(null);
  const [lines, setLines] = useState<LineSegment[]>([]);
  const [dragPreview, setDragPreview] = useState<DragPreview | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const leftDotRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const rightDotRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const dragOriginRef = useRef<{
    leftId: string;
    startClientX: number;
    startClientY: number;
    moved: boolean;
  } | null>(null);

  // Reset active selection when switching question
  useEffect(() => {
    setActiveLeftId(null);
    setDragPreview(null);
  }, [questionId]);

  const computeLines = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const containerRect = container.getBoundingClientRect();
    if (containerRect.width === 0 || containerRect.height === 0) return;

    const nextLines: LineSegment[] = [];
    Object.entries(matchedPairs).forEach(([leftId, rightId]) => {
      const leftEl = leftDotRefs.current[leftId];
      const rightEl = rightDotRefs.current[rightId];
      if (!leftEl || !rightEl) return;
      const lr = leftEl.getBoundingClientRect();
      const rr = rightEl.getBoundingClientRect();
      nextLines.push({
        leftId,
        rightId,
        x1: lr.left + lr.width / 2 - containerRect.left,
        y1: lr.top + lr.height / 2 - containerRect.top,
        x2: rr.left + rr.width / 2 - containerRect.left,
        y2: rr.top + rr.height / 2 - containerRect.top,
      });
    });
    setLines(nextLines);
  }, [matchedPairs]);

  useLayoutEffect(() => {
    computeLines();
    const raf = requestAnimationFrame(computeLines);
    return () => cancelAnimationFrame(raf);
  }, [
    computeLines,
    matchPairs,
    settings.fontSizePt,
    settings.lineHeight,
    settings.letterSpacing,
    settings.fontFamily,
    settings.showOptionImages,
    compact,
  ]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        computeLines();
      });
      observer.observe(container);
    }

    const handleResize = () => computeLines();
    window.addEventListener('resize', handleResize);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', handleResize);
    };
  }, [computeLines]);

  const commitConnection = useCallback(
    (leftId: string, rightId: string) => {
      onActivate();
      const next: Record<string, string> = {};
      Object.entries(matchedPairs).forEach(([existingLeft, existingRight]) => {
        if (existingLeft !== leftId && existingRight !== rightId) {
          next[existingLeft] = existingRight;
        }
      });
      next[leftId] = rightId;
      setActiveLeftId(null);
      onChangeMatches(next);
    },
    [matchedPairs, onActivate, onChangeMatches]
  );

  const disconnectRight = useCallback(
    (rightId: string) => {
      onActivate();
      const next: Record<string, string> = {};
      Object.entries(matchedPairs).forEach(([existingLeft, existingRight]) => {
        if (existingRight !== rightId) {
          next[existingLeft] = existingRight;
        }
      });
      onChangeMatches(next);
    },
    [matchedPairs, onActivate, onChangeMatches]
  );

  const handleLeftClick = (pair: MatchPair) => {
    onActivate();
    setActiveLeftId((prev) => (prev === pair.id ? null : pair.id));
    if (canIndividualSpeak) {
      onSpeakText(pair.word, `mw-${questionId}-${pair.id}`);
    }
  };

  const handleRightClick = (target: MatchPair) => {
    onActivate();
    if (activeLeftId) {
      commitConnection(activeLeftId, target.id);
      return;
    }
    // If no left item is selected, tapping an already-connected right item disconnects it cleanly
    const isAlreadyLinked = Object.values(matchedPairs).includes(target.id);
    if (isAlreadyLinked) {
      disconnectRight(target.id);
    }
  };

  // Pointer drag support (works seamlessly alongside tap/click on mouse & touchscreens)
  const handleLeftPointerDown = (e: React.PointerEvent, leftId: string) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragOriginRef.current = {
      leftId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      moved: false,
    };
  };

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const origin = dragOriginRef.current;
      if (!origin) return;
      const dx = e.clientX - origin.startClientX;
      const dy = e.clientY - origin.startClientY;
      if (!origin.moved && Math.hypot(dx, dy) < 10) return;
      origin.moved = true;

      const container = containerRef.current;
      const leftDot = leftDotRefs.current[origin.leftId];
      if (!container || !leftDot) return;
      const cr = container.getBoundingClientRect();
      const lr = leftDot.getBoundingClientRect();
      setActiveLeftId(origin.leftId);
      setDragPreview({
        leftId: origin.leftId,
        x1: lr.left + lr.width / 2 - cr.left,
        y1: lr.top + lr.height / 2 - cr.top,
        x2: e.clientX - cr.left,
        y2: e.clientY - cr.top,
      });
    };

    const handlePointerUp = (e: PointerEvent) => {
      const origin = dragOriginRef.current;
      if (!origin) return;
      dragOriginRef.current = null;

      if (origin.moved) {
        const hit = document.elementFromPoint(e.clientX, e.clientY);
        const targetBtn = hit?.closest('[data-match-right-id]') as HTMLElement | null;
        const targetId = targetBtn?.getAttribute('data-match-right-id');
        if (targetId) {
          commitConnection(origin.leftId, targetId);
        }
        setDragPreview(null);
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [commitConnection]);

  const isHighContrast = settings.contrastMode !== 'default';
  const lineColor = isHighContrast ? 'var(--accent)' : '#2F573B';
  const cardMinHeightClass = compact ? 'min-h-[72px]' : 'min-h-[78px] sm:min-h-[84px]';
  const symbolSize = compact ? 48 : 56;

  return (
    <div className="pl-2 sm:pl-3 pt-1 space-y-2.5">
      <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
        왼쪽 낱말을 누르거나 끌어 알맞은 오른쪽 그림과 선으로 이어 보세요.
      </p>

      {/* Row-Aligned CSS Grid + Precision SVG Line Overlay */}
      <div ref={containerRef} className="relative select-none" style={{ touchAction: 'manipulation' }}>
        {/* SVG Connecting Lines Layer */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
          style={{ zIndex: 5 }}
        >
          {lines.map((seg) => (
            <g key={`line-${seg.leftId}-${seg.rightId}`}>
              <line
                x1={seg.x1}
                y1={seg.y1}
                x2={seg.x2}
                y2={seg.y2}
                stroke="var(--bg-page)"
                strokeWidth={6}
                strokeLinecap="round"
              />
              <line
                x1={seg.x1}
                y1={seg.y1}
                x2={seg.x2}
                y2={seg.y2}
                stroke={lineColor}
                strokeWidth={3}
                strokeLinecap="round"
              />
            </g>
          ))}
          {dragPreview && (
            <line
              x1={dragPreview.x1}
              y1={dragPreview.y1}
              x2={dragPreview.x2}
              y2={dragPreview.y2}
              stroke={lineColor}
              strokeWidth={2.8}
              strokeDasharray="6 5"
              strokeLinecap="round"
              opacity={0.85}
            />
          )}
        </svg>

        {/* Strict Row-Aligned 2-Column Matching Grid */}
        <div className="space-y-3 sm:space-y-3.5 relative" style={{ zIndex: 2 }}>
          {matchPairs.map((pair, rowIdx) => {
            const target = rightTargets[rowIdx];
            if (!target) return null;

            const isLeftSelected = activeLeftId === pair.id;
            const isLeftLinked = Boolean(matchedPairs[pair.id]);
            const isRightLinked = Object.values(matchedPairs).includes(target.id);
            const pictureOnly = shouldRenderPictureOnlyTarget(target, settings.showOptionImages);

            return (
              <div
                key={`match-row-${pair.id}-${target.id}`}
                className="grid items-stretch"
                style={{
                  gridTemplateColumns: 'minmax(0, 1fr) clamp(48px, 18%, 104px) minmax(0, 1fr)',
                }}
              >
                {/* Left Word Card + Right-Edge Vertical-Center Anchor Dot */}
                <div className="relative flex items-stretch">
                  <button
                    type="button"
                    aria-pressed={isLeftSelected}
                    onPointerDown={(e) => handleLeftPointerDown(e, pair.id)}
                    onClick={() => handleLeftClick(pair)}
                    className={`w-full ${cardMinHeightClass} px-3.5 sm:px-4 py-2.5 pr-5 rounded-xl flex items-center justify-center text-center transition-colors cursor-pointer`}
                    style={{
                      backgroundColor: isLeftSelected
                        ? 'var(--bg-yellow)'
                        : isLeftLinked
                          ? 'var(--bg-sage)'
                          : 'var(--bg-surface)',
                      border: isLeftSelected
                        ? '2px solid var(--accent)'
                        : isLeftLinked
                          ? '1.5px solid var(--accent)'
                          : '1.5px solid var(--border-strong)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <span
                      className="font-learning font-bold leading-snug"
                      style={{
                        ...optionStyle,
                        wordBreak: 'keep-all',
                        overflowWrap: 'break-word',
                      }}
                    >
                      {pair.word}
                    </span>
                  </button>

                  {/* Precision Right-Edge Anchor Dot */}
                  <span
                    ref={(el) => {
                      leftDotRefs.current[pair.id] = el;
                    }}
                    aria-hidden="true"
                    className="pointer-events-none absolute right-[-6px] top-1/2 -translate-y-1/2 w-3 h-3 rounded-full transition-transform"
                    style={{
                      zIndex: 10,
                      backgroundColor:
                        isLeftSelected || isLeftLinked ? lineColor : 'var(--bg-page)',
                      border: `2.5px solid ${
                        isLeftSelected || isLeftLinked ? lineColor : 'var(--border-strong)'
                      }`,
                      transform: isLeftSelected ? 'translateY(-50%) scale(1.25)' : 'translateY(-50%)',
                    }}
                  />
                </div>

                {/* Dedicated Center Corridor for Clean Straight Lines */}
                <div aria-hidden="true" />

                {/* Right Target Card + Left-Edge Vertical-Center Anchor Dot */}
                <div className="relative flex items-stretch">
                  {/* Precision Left-Edge Anchor Dot */}
                  <span
                    ref={(el) => {
                      rightDotRefs.current[target.id] = el;
                    }}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-[-6px] top-1/2 -translate-y-1/2 w-3 h-3 rounded-full transition-transform"
                    style={{
                      zIndex: 10,
                      backgroundColor: isRightLinked ? lineColor : 'var(--bg-page)',
                      border: `2.5px solid ${
                        isRightLinked || activeLeftId ? lineColor : 'var(--border-strong)'
                      }`,
                    }}
                  />

                  <button
                    type="button"
                    data-match-right-id={target.id}
                    aria-label={target.imageAlt}
                    onClick={() => handleRightClick(target)}
                    className={`w-full ${cardMinHeightClass} px-3.5 sm:px-4 py-2 pl-5 rounded-xl flex items-center justify-center gap-2.5 transition-colors cursor-pointer`}
                    style={{
                      backgroundColor: isRightLinked
                        ? 'var(--bg-sage)'
                        : activeLeftId
                          ? 'var(--bg-surface)'
                          : 'var(--bg-surface)',
                      border: isRightLinked
                        ? '1.5px solid var(--accent)'
                        : activeLeftId
                          ? '1.5px dashed var(--accent)'
                          : '1.5px solid var(--border-strong)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {pictureOnly ? (
                      <VisualSymbol
                        symbolId={target.imageId}
                        alt={target.imageAlt}
                        size={symbolSize}
                        className="shrink-0"
                      />
                    ) : (
                      <>
                        {settings.showOptionImages && target.imageId && (
                          <VisualSymbol
                            symbolId={target.imageId}
                            alt={target.imageAlt}
                            size={compact ? 38 : 44}
                            className="shrink-0"
                          />
                        )}
                        <span
                          className="font-learning font-medium text-center leading-snug"
                          style={{
                            ...optionStyle,
                            wordBreak: 'keep-all',
                            overflowWrap: 'break-word',
                          }}
                        >
                          {target.imageAlt}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {Object.keys(matchedPairs).length > 0 && (
        <button
          type="button"
          onClick={() => {
            setActiveLeftId(null);
            onResetMatches();
          }}
          className="cd-btn-secondary min-h-[34px] px-2.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          다시 연결하기
        </button>
      )}
    </div>
  );
};
