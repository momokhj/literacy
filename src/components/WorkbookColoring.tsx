import React, { useEffect, useRef, useState } from 'react';
import { Check, CheckCircle2, RotateCcw, Undo2 } from 'lucide-react';
import { TeacherSettings } from '../types/literacy';
import { playFeedbackSound } from '../utils/sound';

interface WorkbookColoringProps {
  shape: 'circle' | 'heart' | 'bench';
  freeColoring: boolean;
  targetColorId?: string;
  targetColorName?: string;
  settings: TeacherSettings;
  compact?: boolean;
  alreadyCompleted?: boolean;
  hasSavedAnswer?: boolean;
  onComplete: (result: { isObjective: boolean; isCorrect?: boolean; selectedValue: string }) => void;
}

interface ColorSwatch {
  id: string;
  name: string;
  hex: string;
  darkCheck: boolean;
}

const SWATCHES: ColorSwatch[] = [
  { id: 'red', name: '빨강', hex: '#DF4F43', darkCheck: false },
  { id: 'orange', name: '주황', hex: '#EE8A34', darkCheck: false },
  { id: 'yellow', name: '노랑', hex: '#F3CC44', darkCheck: true },
  { id: 'green', name: '초록', hex: '#489657', darkCheck: false },
  { id: 'blue', name: '파랑', hex: '#387EE0', darkCheck: false },
  { id: 'purple', name: '보라', hex: '#865ECE', darkCheck: false },
  { id: 'pink', name: '분홍', hex: '#E878A0', darkCheck: false },
];

export const WorkbookColoring: React.FC<WorkbookColoringProps> = ({
  shape,
  freeColoring,
  targetColorId,
  targetColorName,
  settings,
  compact = false,
  alreadyCompleted = false,
  hasSavedAnswer = false,
  onComplete,
}) => {
  const [selectedColor, setSelectedColor] = useState<ColorSwatch>(SWATCHES[4]);
  const [regionColors, setRegionColors] = useState<Record<string, string>>({});
  const [history, setHistory] = useState<Record<string, string>[]>([]);
  const [feedback, setFeedback] = useState<{
    kind: 'correct' | 'encourage' | 'complete';
    message: string;
  } | null>(
    alreadyCompleted
      ? {
          kind: 'complete',
          message: freeColoring ? '색칠을 마쳤어요.' : '알맞은 색으로 잘 칠했어요.',
        }
      : null
  );

  const prevHasSavedRef = useRef(hasSavedAnswer);

  useEffect(() => {
    if (prevHasSavedRef.current && !hasSavedAnswer) {
      setRegionColors({});
      setHistory([]);
      setFeedback(null);
    }
    prevHasSavedRef.current = hasSavedAnswer;
  }, [hasSavedAnswer]);

  const getHex = (id?: string) => SWATCHES.find((c) => c.id === id)?.hex || '#FFFFFF';
  const getName = (id?: string) => SWATCHES.find((c) => c.id === id)?.name || '색칠 안 됨';

  const handlePaint = (regionId: string) => {
    setHistory((prev) => [...prev, { ...regionColors }]);
    const next = { ...regionColors, [regionId]: selectedColor.id };
    setRegionColors(next);

    if (!freeColoring && targetColorId) {
      if (selectedColor.id === targetColorId) {
        playFeedbackSound('correct', settings.enableSoundEffects);
        setFeedback({
          kind: 'correct',
          message: `정답이에요! ${targetColorName || selectedColor.name}으로 잘 칠했어요.`,
        });
        onComplete({ isObjective: true, isCorrect: true, selectedValue: selectedColor.id });
      } else {
        setFeedback({
          kind: 'encourage',
          message: '글을 다시 읽어 볼까요? 다른 색으로 다시 칠해 보세요.',
        });
        onComplete({ isObjective: true, isCorrect: false, selectedValue: selectedColor.id });
      }
    } else {
      setFeedback(null);
    }
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    setRegionColors(history[history.length - 1]);
    setHistory((h) => h.slice(0, -1));
  };

  const handleReset = () => {
    if (Object.keys(regionColors).length > 0) {
      setHistory((prev) => [...prev, { ...regionColors }]);
    }
    setRegionColors({});
    setFeedback(null);
  };

  const handleCompleteFree = () => {
    if (Object.keys(regionColors).length === 0) {
      setFeedback({ kind: 'encourage', message: '색을 고르고 그림을 눌러 칠해 보세요.' });
      return;
    }
    playFeedbackSound('correct', settings.enableSoundEffects);
    setFeedback({ kind: 'complete', message: '예쁘게 색칠을 마쳤어요!' });
    onComplete({ isObjective: false, selectedValue: Object.values(regionColors).join(',') });
  };

  const strokeColor =
    settings.contrastMode === 'hc2'
      ? '#FFFFFF'
      : settings.contrastMode === 'hc3'
        ? '#FFFF00'
        : '#1E241E';

  const figureSize = compact ? 92 : 124;

  return (
    <div className="pl-2 pt-1.5 space-y-2.5">
      <div className="flex flex-wrap items-center gap-4">
        {/* Clean SVG Outline */}
        <div className="shrink-0">
          {shape === 'circle' ? (
            <button
              type="button"
              onClick={() => handlePaint('main')}
              className="rounded-full p-1 cursor-pointer block"
              aria-label={`동그라미 색칠 영역 (현재: ${getName(regionColors.main)}). 누르면 ${selectedColor.name}으로 칠합니다.`}
            >
              <svg width={figureSize} height={figureSize} viewBox="0 0 120 120" className="block">
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill={getHex(regionColors.main)}
                  stroke={strokeColor}
                  strokeWidth="3.5"
                />
              </svg>
            </button>
          ) : shape === 'bench' ? (
            <button
              type="button"
              onClick={() => handlePaint('main')}
              className="rounded-xl p-1 cursor-pointer block"
              aria-label={`벤치 색칠 영역 (현재: ${getName(regionColors.main)}). 누르면 ${selectedColor.name}으로 칠합니다.`}
            >
              <svg
                width={Math.round(figureSize * 1.45)}
                height={Math.round(figureSize * 0.96)}
                viewBox="0 0 180 120"
                className="block"
              >
                {/* Legs & frame */}
                <rect
                  x="26"
                  y="74"
                  width="11"
                  height="34"
                  rx="2.5"
                  fill={getHex(regionColors.main)}
                  stroke={strokeColor}
                  strokeWidth="3.2"
                />
                <rect
                  x="143"
                  y="74"
                  width="11"
                  height="34"
                  rx="2.5"
                  fill={getHex(regionColors.main)}
                  stroke={strokeColor}
                  strokeWidth="3.2"
                />
                <rect
                  x="30"
                  y="24"
                  width="8"
                  height="42"
                  rx="2"
                  fill={getHex(regionColors.main)}
                  stroke={strokeColor}
                  strokeWidth="2.8"
                />
                <rect
                  x="142"
                  y="24"
                  width="8"
                  height="42"
                  rx="2"
                  fill={getHex(regionColors.main)}
                  stroke={strokeColor}
                  strokeWidth="2.8"
                />
                {/* Backrest wooden slats */}
                <rect
                  x="20"
                  y="20"
                  width="140"
                  height="16"
                  rx="4"
                  fill={getHex(regionColors.main)}
                  stroke={strokeColor}
                  strokeWidth="3.2"
                />
                <rect
                  x="20"
                  y="41"
                  width="140"
                  height="16"
                  rx="4"
                  fill={getHex(regionColors.main)}
                  stroke={strokeColor}
                  strokeWidth="3.2"
                />
                {/* Seat plank */}
                <rect
                  x="14"
                  y="64"
                  width="152"
                  height="16"
                  rx="4"
                  fill={getHex(regionColors.main)}
                  stroke={strokeColor}
                  strokeWidth="3.2"
                />
              </svg>
            </button>
          ) : (
            <svg
              width={Math.round(figureSize * 1.1)}
              height={figureSize}
              viewBox="0 0 140 126"
              className="block"
              role="group"
              aria-label="하트 색칠 도안"
            >
              <path
                d="M70 112 C35 88, 13 64, 15 42 C17 22, 38 15, 57 26 C63 29, 68 35, 70 41 L70 112 Z"
                fill={getHex(regionColors.left)}
                stroke={strokeColor}
                strokeWidth="3.2"
                strokeLinejoin="round"
                role="button"
                tabIndex={0}
                aria-label={`하트 왼쪽 (현재: ${getName(regionColors.left)}). 누르면 ${selectedColor.name}으로 칠합니다.`}
                onClick={() => handlePaint('left')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handlePaint('left');
                  }
                }}
                className="cursor-pointer"
              />
              <path
                d="M70 112 C105 88, 127 64, 125 42 C123 22, 102 15, 83 26 C77 29, 72 35, 70 41 L70 112 Z"
                fill={getHex(regionColors.right)}
                stroke={strokeColor}
                strokeWidth="3.2"
                strokeLinejoin="round"
                role="button"
                tabIndex={0}
                aria-label={`하트 오른쪽 (현재: ${getName(regionColors.right)}). 누르면 ${selectedColor.name}으로 칠합니다.`}
                onClick={() => handlePaint('right')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handlePaint('right');
                  }
                }}
                className="cursor-pointer"
              />
              <path
                d="M70 84 C56 74, 48 64, 49 55 C50 47, 60 45, 67 51 C68 52, 69 54, 70 56 C71 54, 72 52, 73 51 C80 45, 90 47, 91 55 C92 64, 84 74, 70 84 Z"
                fill={getHex(regionColors.center)}
                stroke={strokeColor}
                strokeWidth="2.8"
                strokeLinejoin="round"
                role="button"
                tabIndex={0}
                aria-label={`가운데 작은 하트 (현재: ${getName(regionColors.center)}). 누르면 ${selectedColor.name}으로 칠합니다.`}
                onClick={() => handlePaint('center')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handlePaint('center');
                  }
                }}
                className="cursor-pointer"
              />
            </svg>
          )}
        </div>

        {/* Minimalist Labeled Palette & Essential Actions */}
        <div className="flex-1 min-w-[200px] space-y-2.5">
          <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="색상 선택">
            {SWATCHES.map((sw) => {
              const isSelected = selectedColor.id === sw.id;
              return (
                <button
                  key={sw.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setSelectedColor(sw)}
                  className="min-h-[38px] px-2.5 py-1 rounded-lg flex items-center gap-1.5 text-xs font-bold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    border: isSelected ? '2px solid var(--accent)' : '1px solid var(--border-strong)',
                  }}
                >
                  <span
                    className="w-4 h-4 rounded-full shrink-0 flex items-center justify-center"
                    style={{ backgroundColor: sw.hex, border: '1px solid rgba(0,0,0,0.25)' }}
                    aria-hidden="true"
                  >
                    {isSelected && (
                      <Check
                        className="w-3 h-3"
                        style={{ color: sw.darkCheck ? '#111111' : '#FFFFFF' }}
                      />
                    )}
                  </span>
                  <span>{sw.name}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length === 0}
              className="cd-btn-secondary min-h-[38px] px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
              실행 취소
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="cd-btn-secondary min-h-[38px] px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              초기화
            </button>
            {freeColoring && (
              <button
                type="button"
                onClick={handleCompleteFree}
                className="cd-btn-primary min-h-[38px] px-3.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                색칠 완료
              </button>
            )}
          </div>
        </div>
      </div>

      {feedback && (
        <p
          role="status"
          aria-live="polite"
          className="text-sm font-bold inline-flex items-center gap-1.5"
          style={{
            color: feedback.kind === 'encourage' ? 'var(--wrong-fg)' : 'var(--correct-fg)',
          }}
        >
          {feedback.kind === 'encourage' ? (
            <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span>{feedback.message}</span>
        </p>
      )}
    </div>
  );
};
