import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Eraser, Keyboard, PenTool, RotateCcw } from 'lucide-react';
import { TeacherSettings } from '../types/literacy';
import { FONT_FAMILY_CSS } from '../utils/typography';
import { playFeedbackSound } from '../utils/sound';

interface WorkbookWritingProps {
  targetWord: string;
  settings: TeacherSettings;
  compact?: boolean;
  alreadyCompleted?: boolean;
  hasSavedAnswer?: boolean;
  onComplete: (result: { isObjective: boolean; isCorrect?: boolean; selectedValue: string }) => void;
}

export const WorkbookWriting: React.FC<WorkbookWritingProps> = ({
  targetWord,
  settings,
  compact = false,
  alreadyCompleted = false,
  hasSavedAnswer = false,
  onComplete,
}) => {
  const [mode, setMode] = useState<'trace' | 'keyboard'>('trace');
  const [typedText, setTypedText] = useState('');
  const [hasDrawn, setHasDrawn] = useState(false);
  const [status, setStatus] = useState<{
    kind: 'correct' | 'complete' | 'encourage';
    message: string;
  } | null>(
    alreadyCompleted
      ? { kind: 'complete', message: `‘${targetWord}’ 쓰기를 마쳤어요.` }
      : null
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const prevHasSavedRef = useRef(hasSavedAnswer);

  const chars = Array.from(targetWord);
  const cellSize = compact ? (chars.length <= 2 ? 78 : 66) : chars.length <= 2 ? 104 : 84;
  const gapPx = 8;
  const canvasWidth = chars.length * cellSize + (chars.length - 1) * gapPx;
  const canvasHeight = cellSize;

  const drawGrid = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = canvasWidth * dpr;
    canvas.height = canvasHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isDark = settings.contrastMode === 'hc2' || settings.contrastMode === 'hc3';
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    chars.forEach((ch, idx) => {
      const x0 = idx * (cellSize + gapPx);

      // Authentic Korean square writing box background
      ctx.fillStyle = isDark ? '#0D0D0D' : '#FFFFFF';
      ctx.fillRect(x0 + 1, 1, cellSize - 2, cellSize - 2);

      // Outer solid square border
      ctx.strokeStyle = isDark ? '#AAAAAA' : '#8D958E';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([]);
      ctx.strokeRect(x0 + 1, 1, cellSize - 2, cellSize - 2);

      // Subtle dashed cross centerlines
      ctx.strokeStyle = isDark ? '#404040' : '#E2E0D8';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(x0 + cellSize / 2, 3);
      ctx.lineTo(x0 + cellSize / 2, cellSize - 3);
      ctx.moveTo(x0 + 3, cellSize / 2);
      ctx.lineTo(x0 + cellSize - 3, cellSize / 2);
      ctx.stroke();

      // Faint guide character to trace over
      ctx.setLineDash([]);
      const fontSize = Math.round(cellSize * 0.64);
      ctx.font = `700 ${fontSize}px ${FONT_FAMILY_CSS[settings.fontFamily]}`;
      ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.25)' : '#D5D8D5';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ch, x0 + cellSize / 2, cellSize / 2 + 2);
    });
  };

  useEffect(() => {
    if (mode === 'trace') {
      drawGrid();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, targetWord, settings.fontFamily, settings.contrastMode, compact]);

  // Reset local writing state when lesson is restarted via '다시 학습하기'
  useEffect(() => {
    if (prevHasSavedRef.current && !hasSavedAnswer) {
      setTypedText('');
      setHasDrawn(false);
      setStatus(null);
      if (mode === 'trace') {
        drawGrid();
      }
    }
    prevHasSavedRef.current = hasSavedAnswer;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasSavedAnswer, mode]);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * canvasWidth) / rect.width,
      y: ((e.clientY - rect.top) * canvasHeight) / rect.height,
    };
  };

  const strokeInk =
    settings.contrastMode === 'hc3'
      ? '#FFFF00'
      : settings.contrastMode === 'hc2'
        ? '#FFFFFF'
        : '#1E241E';

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const pt = getPos(e);
    lastPointRef.current = pt;
    setHasDrawn(true);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = strokeInk;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, compact ? 2.6 : 3.2, 0, Math.PI * 2);
    ctx.fill();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPointRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pt = getPos(e);
    ctx.strokeStyle = strokeInk;
    ctx.lineWidth = compact ? 5 : 6.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();

    lastPointRef.current = pt;
  };

  const onPointerUp = () => {
    isDrawingRef.current = false;
    lastPointRef.current = null;
  };

  const handleClear = () => {
    setHasDrawn(false);
    drawGrid();
  };

  const handleCompleteTrace = () => {
    playFeedbackSound('correct', settings.enableSoundEffects);
    setStatus({
      kind: 'complete',
      message: hasDrawn
        ? `‘${targetWord}’ 따라 쓰기를 마쳤어요!`
        : `‘${targetWord}’ 쓰기 완료를 눌렀어요.`,
    });
    // Canvas handwriting tracing is never auto-graded as right/wrong; shows green check mark
    onComplete({ isObjective: false, selectedValue: `traced:${targetWord}` });
  };

  const handleKeyboardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = typedText.trim();
    if (!cleaned) {
      setStatus({
        kind: 'encourage',
        message: `‘${targetWord}’를 칸에 입력해 보세요.`,
      });
      return;
    }

    const isExactMatch = cleaned === targetWord;
    if (isExactMatch) {
      playFeedbackSound('correct', settings.enableSoundEffects);
      setStatus({
        kind: 'correct',
        message: `정답이에요! ‘${targetWord}’를 정확하게 입력했어요.`,
      });
      onComplete({ isObjective: true, isCorrect: true, selectedValue: `typed:${cleaned}` });
    } else {
      // No negative sound effect; allow calm retry and clear red circle if previously marked
      setStatus({
        kind: 'encourage',
        message: `글자를 다시 살펴볼까요? ‘${targetWord}’를 보고 한 번 더 입력해 보세요.`,
      });
      onComplete({ isObjective: true, isCorrect: false, selectedValue: `typed:${cleaned}` });
    }
  };

  return (
    <div className="pl-2 pt-1.5 space-y-2.5">
      {mode === 'trace' ? (
        <div className="flex flex-wrap items-end gap-3">
          <div className="max-w-full overflow-x-auto">
            <canvas
              ref={canvasRef}
              style={{
                width: `${canvasWidth}px`,
                maxWidth: '100%',
                height: 'auto',
                aspectRatio: `${canvasWidth} / ${canvasHeight}`,
                touchAction: 'none',
              }}
              className="block cursor-crosshair"
              aria-label={`${targetWord} 따라 쓰기 칸`}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleClear}
              className="cd-btn-secondary min-h-[38px] px-2.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Eraser className="w-3.5 h-3.5" aria-hidden="true" />
              지우기
            </button>
            <button
              type="button"
              onClick={() => {
                handleClear();
                setStatus(null);
              }}
              className="cd-btn-secondary min-h-[38px] px-2.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              다시 쓰기
            </button>
            <button
              type="button"
              onClick={() => setMode('keyboard')}
              className="cd-btn-secondary min-h-[38px] px-2.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Keyboard className="w-3.5 h-3.5" aria-hidden="true" />
              키보드 입력
            </button>
            <button
              type="button"
              onClick={handleCompleteTrace}
              className="cd-btn-primary min-h-[38px] px-3.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              쓰기 완료
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleKeyboardSubmit} className="flex flex-wrap items-center gap-2">
          <label htmlFor={`kbd-write-${targetWord}`} className="sr-only">
            {targetWord} 키보드 입력
          </label>
          <input
            id={`kbd-write-${targetWord}`}
            type="text"
            value={typedText}
            onChange={(e) => setTypedText(e.target.value)}
            placeholder={targetWord}
            className="min-h-[42px] w-44 px-3 rounded-lg font-learning font-bold text-base"
            style={{
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
              border: '1.5px solid var(--border-strong)',
            }}
          />
          <button
            type="submit"
            className="cd-btn-primary min-h-[42px] px-3.5 rounded-lg text-xs font-bold cursor-pointer"
          >
            쓰기 완료
          </button>
          <button
            type="button"
            onClick={() => setMode('trace')}
            className="cd-btn-secondary min-h-[42px] px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <PenTool className="w-3.5 h-3.5" aria-hidden="true" />
            따라 쓰기
          </button>
        </form>
      )}

      {status && (
        <p
          role="status"
          aria-live="polite"
          className="text-sm font-bold inline-flex items-center gap-1.5"
          style={{
            color: status.kind === 'encourage' ? 'var(--wrong-fg)' : 'var(--correct-fg)',
          }}
        >
          {status.kind === 'encourage' ? (
            <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span>{status.message}</span>
        </p>
      )}
    </div>
  );
};
