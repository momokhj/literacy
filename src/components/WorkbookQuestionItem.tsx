import React, { useEffect, useState } from 'react';
import { Check, CheckCircle2, Lightbulb, RotateCcw } from 'lucide-react';
import { LessonQuestion, QuestionAnswerRecord, TeacherSettings } from '../types/literacy';
import { getLearningTextStyle } from '../utils/typography';
import { playFeedbackSound } from '../utils/sound';
import { VisualSymbol } from './VisualSymbols';
import { WorkbookColoring } from './WorkbookColoring';
import { WorkbookWriting } from './WorkbookWriting';
import { GradeMarkKind, HandDrawnGradeMark } from './HandDrawnGradeMark';

interface WorkbookQuestionItemProps {
  question: LessonQuestion;
  index: number;
  settings: TeacherSettings;
  scaleFactor: number;
  compact: boolean;
  isActive: boolean;
  savedAnswer?: QuestionAnswerRecord;
  onActivate: () => void;
  onSpeakText: (text: string, itemId: string) => void;
  onHighlightEvidence: (sentenceId: string) => void;
  onRecordAnswer: (record: Omit<QuestionAnswerRecord, 'updatedAt'>) => void;
}

const CIRCLED_NUMBERS = ['①', '②', '③', '④', '⑤'];
const POSITIVE_MESSAGES = ['정답이에요!', '참 잘했어요!'];
const RETRY_MESSAGES = ['글을 다시 읽어 볼까요?', '한 번 더 도전해요!'];

function deriveGradeMark(record?: QuestionAnswerRecord): GradeMarkKind | null {
  if (!record || !record.answered) return null;
  if (record.isObjective) {
    return record.isCorrect ? 'correct' : null;
  }
  return 'activityComplete';
}

export const WorkbookQuestionItem: React.FC<WorkbookQuestionItemProps> = ({
  question,
  index,
  settings,
  scaleFactor,
  compact,
  isActive,
  savedAnswer,
  onActivate,
  onSpeakText,
  onHighlightEvidence,
  onRecordAnswer,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(savedAnswer?.selectedValue || null);
  const [selectedOrder, setSelectedOrder] = useState<string[]>(() => {
    if (question.type === 'orderSequence' && savedAnswer?.selectedValue) {
      return savedAnswer.selectedValue.split(',').filter(Boolean);
    }
    return [];
  });
  const [wordInputText, setWordInputText] = useState<string>(() => {
    if (question.type === 'wordInput' && savedAnswer?.selectedValue) {
      return savedAnswer.selectedValue;
    }
    return '';
  });
  const [activeMatchWordId, setActiveMatchWordId] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<Record<string, string>>(() => {
    if (question.type === 'wordPictureMatch' && savedAnswer?.selectedValue) {
      try {
        const parsed = JSON.parse(savedAnswer.selectedValue) as Record<string, string>;
        if (parsed && typeof parsed === 'object') return parsed;
      } catch {
        return {};
      }
    }
    return {};
  });
  const [hintTriggered, setHintTriggered] = useState(false);
  const [animateMark, setAnimateMark] = useState(false);

  const usesInlineObjectiveFeedback =
    question.type === 'choice' ||
    question.type === 'pictureChoice' ||
    question.type === 'mainIdea' ||
    question.type === 'ox' ||
    question.type === 'fillBlank' ||
    question.type === 'orderSequence' ||
    question.type === 'wordInput' ||
    question.type === 'wordPictureMatch';

  const [feedback, setFeedback] = useState<{ isCorrect: boolean; message: string } | null>(
    usesInlineObjectiveFeedback && savedAnswer?.answered && savedAnswer.isObjective
      ? {
          isCorrect: Boolean(savedAnswer.isCorrect),
          message: savedAnswer.isCorrect
            ? POSITIVE_MESSAGES[index % POSITIVE_MESSAGES.length]
            : RETRY_MESSAGES[index % RETRY_MESSAGES.length],
        }
      : null
  );

  // Clear local UI state cleanly when session is reset via '다시 학습하기'
  useEffect(() => {
    if (!savedAnswer) {
      setSelectedId(null);
      setSelectedOrder([]);
      setWordInputText('');
      setActiveMatchWordId(null);
      setMatchedPairs({});
      setFeedback(null);
      setHintTriggered(false);
      setAnimateMark(false);
    }
  }, [savedAnswer]);

  const gradeMark = deriveGradeMark(savedAnswer);

  const promptText = settings.questionStyle === 'simple' ? question.simplePrompt : question.prompt;
  const promptStyle = getLearningTextStyle(settings, scaleFactor * 0.92);
  const optionStyle = getLearningTextStyle(settings, scaleFactor * 0.86);

  const commitObjectiveResult = (isCorrect: boolean, selectedValue: string) => {
    // Never play negative sound effect on wrong answer
    if (isCorrect) {
      playFeedbackSound('correct', settings.enableSoundEffects);
      if (gradeMark !== 'correct') {
        setAnimateMark(true);
      }
    } else {
      setAnimateMark(false);
    }

    setFeedback({
      isCorrect,
      message: isCorrect
        ? POSITIVE_MESSAGES[index % POSITIVE_MESSAGES.length]
        : RETRY_MESSAGES[index % RETRY_MESSAGES.length],
    });
    onRecordAnswer({
      questionId: question.id,
      answered: true,
      isObjective: true,
      isCorrect,
      selectedValue,
    });
  };

  const handleSelectOption = (optionId: string) => {
    onActivate();
    setSelectedId(optionId);
    const isCorrect = optionId === question.correctAnswer;
    commitObjectiveResult(isCorrect, optionId);
  };

  const handleToggleOrderStep = (stepId: string) => {
    onActivate();
    const expected = question.correctOrder || [];
    let nextOrder: string[];
    if (selectedOrder.includes(stepId)) {
      nextOrder = selectedOrder.filter((id) => id !== stepId);
    } else {
      nextOrder = [...selectedOrder, stepId];
    }
    setSelectedOrder(nextOrder);

    if (nextOrder.length === expected.length && expected.length > 0) {
      const isCorrect = nextOrder.every((id, i) => id === expected[i]);
      commitObjectiveResult(isCorrect, nextOrder.join(','));
    } else {
      setFeedback(null);
    }
  };

  const handleWordInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onActivate();
    const cleaned = wordInputText.trim();
    if (!cleaned || !question.inputConfig) return;
    const accepted = [
      question.inputConfig.answer,
      ...(question.inputConfig.acceptedAnswers || []),
    ].map((s) => s.replace(/\s+/g, '').toLowerCase());
    const normalized = cleaned.replace(/\s+/g, '').toLowerCase();
    const isCorrect = accepted.includes(normalized);
    commitObjectiveResult(isCorrect, cleaned);
  };

  const handleSelectMatchTarget = (targetPairId: string) => {
    onActivate();
    if (!activeMatchWordId || !question.matchPairs) return;
    const next: Record<string, string> = {};
    // Remove any existing link that pointed to targetPairId
    Object.entries(matchedPairs).forEach(([wordId, targetId]) => {
      if (targetId !== targetPairId && wordId !== activeMatchWordId) {
        next[wordId] = targetId;
      }
    });
    next[activeMatchWordId] = targetPairId;
    setMatchedPairs(next);
    setActiveMatchWordId(null);

    if (Object.keys(next).length === question.matchPairs.length) {
      const isCorrect = question.matchPairs.every((pair) => next[pair.id] === pair.id);
      commitObjectiveResult(isCorrect, JSON.stringify(next));
    } else {
      setFeedback(null);
    }
  };

  const handleActivityComplete = (res: {
    isObjective: boolean;
    isCorrect?: boolean;
    selectedValue: string;
  }) => {
    const nextMark: GradeMarkKind | null = res.isObjective
      ? res.isCorrect
        ? 'correct'
        : null
      : 'activityComplete';
    if (nextMark && nextMark !== gradeMark) {
      setAnimateMark(true);
    } else if (!nextMark) {
      setAnimateMark(false);
    }
    onRecordAnswer({
      questionId: question.id,
      answered: true,
      isObjective: res.isObjective,
      isCorrect: res.isCorrect,
      selectedValue: res.selectedValue,
    });
  };

  const handleHintClick = () => {
    onActivate();
    setHintTriggered(true);
    if (question.evidenceSentenceId) {
      onHighlightEvidence(question.evidenceSentenceId);
    }
  };

  const hasLongOptions =
    question.options?.some((o) => o.label.length > 7) || question.type === 'mainIdea';
  const showPictureCueOnChoice =
    question.type === 'pictureChoice'
      ? settings.showOptionImages
      : settings.showOptionImages && settings.enablePictureCues;

  const canIndividualSpeak = settings.enableTTS && settings.enableIndividualTTS;

  const selectedFillLabel =
    question.type === 'fillBlank' && selectedId
      ? question.options?.find((o) => o.id === selectedId)?.label
      : null;

  return (
    <div className="space-y-2" onClick={onActivate} onFocusCapture={onActivate}>
      {/* Question Prompt Line with Overlaid Hand-Drawn Grading Mark on Question Number */}
      <div className="flex items-start justify-between gap-2">
        <h3
          className={`font-bold font-learning flex-1 min-w-0 ${
            canIndividualSpeak ? 'cursor-pointer hover:underline decoration-1 underline-offset-4' : ''
          }`}
          style={promptStyle}
          tabIndex={canIndividualSpeak ? 0 : undefined}
          role={canIndividualSpeak ? 'button' : undefined}
          aria-label={canIndividualSpeak ? `${index + 1}번 문제 듣기: ${promptText}` : undefined}
          onClick={
            canIndividualSpeak
              ? () => onSpeakText(`${index + 1}번. ${promptText}`, `q-${question.id}`)
              : undefined
          }
          onKeyDown={
            canIndividualSpeak
              ? (e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSpeakText(`${index + 1}번. ${promptText}`, `q-${question.id}`);
                  }
                }
              : undefined
          }
        >
          <span className="relative inline-flex items-center justify-center tabular-nums mr-1.5 px-0.5">
            <span>{index + 1}.</span>
            {settings.enableHandDrawnGrading && gradeMark && (
              <HandDrawnGradeMark
                key={`${question.id}-${gradeMark}`}
                kind={gradeMark}
                animate={animateMark && settings.enableGradingAnimation}
              />
            )}
          </span>
          {gradeMark && (
            <span className="sr-only">
              {gradeMark === 'correct' ? '정답 동그라미 표시됨. ' : '활동 완료 체크 표시됨. '}
            </span>
          )}
          {promptText}
        </h3>

        {settings.enableHints && isActive && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleHintClick();
            }}
            className="cd-btn-ghost min-h-[36px] px-2.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 shrink-0 whitespace-nowrap cursor-pointer"
            style={{ color: 'var(--highlight-color)' }}
            aria-label={`${index + 1}번 문제 힌트 보기`}
          >
            <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
            힌트
          </button>
        )}
      </div>

      {settings.enableHints && hintTriggered && isActive && (
        <p
          role="status"
          aria-live="polite"
          className="text-xs font-medium pl-4"
          style={{ color: 'var(--highlight-color)' }}
        >
          {question.hint}
        </p>
      )}

      {/* Text / Main Idea Choices */}
      {(question.type === 'choice' || question.type === 'mainIdea') && question.options && (
        <div
          className={`pl-3 ${
            hasLongOptions ? 'flex flex-col gap-1.5' : 'flex flex-wrap items-center gap-x-8 gap-y-1.5'
          }`}
        >
          {question.options.map((opt, optIdx) => {
            const isSelected = selectedId === opt.id;
            const isCorrectChoice = opt.id === question.correctAnswer;

            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => {
                  handleSelectOption(opt.id);
                  if (canIndividualSpeak) {
                    onSpeakText(opt.label, `opt-${question.id}-${opt.id}`);
                  }
                }}
                className="min-h-[44px] px-2.5 py-1 rounded-lg inline-flex items-center gap-2 text-left transition-colors cursor-pointer"
                style={{
                  backgroundColor: isSelected
                    ? isCorrectChoice
                      ? 'var(--correct-bg)'
                      : 'var(--wrong-bg)'
                    : 'transparent',
                  color: 'var(--text-primary)',
                }}
              >
                <span
                  className="inline-flex items-center justify-center w-6 h-6 rounded-full text-sm font-bold shrink-0"
                  style={{
                    backgroundColor: isSelected ? 'var(--accent)' : 'transparent',
                    color: isSelected ? 'var(--accent-fg)' : 'var(--text-primary)',
                    border: isSelected ? '1.5px solid var(--accent)' : 'none',
                  }}
                  aria-hidden="true"
                >
                  {isSelected ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    CIRCLED_NUMBERS[optIdx] || `${optIdx + 1}`
                  )}
                </span>

                {showPictureCueOnChoice && opt.imageId && (
                  <VisualSymbol
                    symbolId={opt.imageId}
                    alt={opt.imageAlt || opt.label}
                    size={compact ? 30 : 38}
                    className="shrink-0"
                  />
                )}

                <span
                  className={`font-learning ${isSelected ? 'font-bold' : 'font-normal'}`}
                  style={optionStyle}
                >
                  {opt.label}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* O / X Question */}
      {question.type === 'ox' && (
        <div className="pl-3 pt-0.5 flex items-center gap-3">
          {[
            { id: 'O', label: 'O', desc: '맞아요' },
            { id: 'X', label: 'X', desc: '아니에요' },
          ].map((item) => {
            const isSelected = selectedId === item.id;
            const isCorrectChoice = item.id === question.correctAnswer;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => {
                  handleSelectOption(item.id);
                  if (canIndividualSpeak) {
                    onSpeakText(item.desc, `ox-${question.id}-${item.id}`);
                  }
                }}
                className="min-h-[46px] min-w-[96px] px-4 py-1.5 rounded-xl inline-flex items-center justify-center gap-2 font-bold transition-colors cursor-pointer"
                style={{
                  backgroundColor: isSelected
                    ? isCorrectChoice
                      ? 'var(--correct-bg)'
                      : 'var(--wrong-bg)'
                    : 'var(--bg-subtle)',
                  border: isSelected
                    ? `2px solid ${isCorrectChoice ? 'var(--correct-border)' : 'var(--wrong-border)'}`
                    : '1.5px solid var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                <span className="text-lg font-extrabold">{item.label}</span>
                <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  {item.desc}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Fill-in-the-Blank Question */}
      {question.type === 'fillBlank' && question.options && (
        <div className="pl-3 space-y-2">
          {question.blankSentence && (
            <p
              className="font-learning rounded-xl px-3.5 py-2.5"
              style={{
                ...optionStyle,
                backgroundColor: 'var(--bg-subtle)',
                border: '1px solid var(--border)',
              }}
            >
              {question.blankSentence.split('____').map((part, pIdx, arr) => (
                <React.Fragment key={pIdx}>
                  <span>{part}</span>
                  {pIdx < arr.length - 1 && (
                    <span
                      className="inline-block min-w-[3.4em] text-center font-bold mx-1 px-2 py-0.5 rounded-md align-baseline"
                      style={{
                        backgroundColor: selectedFillLabel ? 'var(--bg-surface)' : 'transparent',
                        border: '1.5px dashed var(--accent)',
                        color: 'var(--highlight-color)',
                      }}
                    >
                      {selectedFillLabel || '   '}
                    </span>
                  )}
                </React.Fragment>
              ))}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2.5">
            {question.options.map((opt, optIdx) => {
              const isSelected = selectedId === opt.id;
              const isCorrectChoice = opt.id === question.correctAnswer;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    handleSelectOption(opt.id);
                    if (canIndividualSpeak) {
                      onSpeakText(opt.label, `fb-${question.id}-${opt.id}`);
                    }
                  }}
                  className="min-h-[42px] px-3.5 py-1 rounded-xl inline-flex items-center gap-1.5 font-learning font-bold transition-colors cursor-pointer"
                  style={{
                    ...optionStyle,
                    backgroundColor: isSelected
                      ? isCorrectChoice
                        ? 'var(--correct-bg)'
                        : 'var(--wrong-bg)'
                      : 'var(--bg-surface)',
                    border: isSelected
                      ? `2px solid ${isCorrectChoice ? 'var(--correct-border)' : 'var(--wrong-border)'}`
                      : '1.5px solid var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <span className="text-xs" aria-hidden="true">
                    {CIRCLED_NUMBERS[optIdx] || `${optIdx + 1}`}
                  </span>
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Order Sequence Question (Tap in 1 -> 2 -> 3 order) */}
      {question.type === 'orderSequence' && question.sequenceItems && (
        <div className="pl-3 space-y-2">
          <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            일어난 순서대로 하나씩 눌러 번호를 붙여 보세요.
          </p>
          <div className="space-y-1.5">
            {question.sequenceItems.map((item) => {
              const orderPos = selectedOrder.indexOf(item.id);
              const isChosen = orderPos >= 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleToggleOrderStep(item.id)}
                  className="w-full min-h-[44px] px-3 py-1.5 rounded-xl flex items-center gap-2.5 text-left transition-colors cursor-pointer"
                  style={{
                    backgroundColor: isChosen ? 'var(--bg-sage)' : 'var(--bg-subtle)',
                    border: isChosen ? '1.5px solid var(--accent)' : '1px solid var(--border)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <span
                    className="w-6 h-6 rounded-full inline-flex items-center justify-center text-xs font-bold shrink-0 tabular-nums"
                    style={{
                      backgroundColor: isChosen ? 'var(--accent)' : 'var(--bg-surface)',
                      color: isChosen ? 'var(--accent-fg)' : 'var(--text-muted)',
                      border: '1.5px solid var(--border-strong)',
                    }}
                  >
                    {isChosen ? orderPos + 1 : ''}
                  </span>
                  <span className="font-learning flex-1 min-w-0" style={optionStyle}>
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
          {selectedOrder.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setSelectedOrder([]);
                setFeedback(null);
              }}
              className="cd-btn-secondary min-h-[34px] px-2.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              순서 다시 정하기
            </button>
          )}
        </div>
      )}

      {/* Direct Word Input Question */}
      {question.type === 'wordInput' && question.inputConfig && (
        <form onSubmit={handleWordInputSubmit} className="pl-3 pt-0.5 flex flex-wrap items-center gap-2">
          <label htmlFor={`word-in-${question.id}`} className="sr-only">
            {index + 1}번 정답 입력
          </label>
          <input
            id={`word-in-${question.id}`}
            type="text"
            value={wordInputText}
            onChange={(e) => setWordInputText(e.target.value)}
            placeholder={question.inputConfig.placeholder || '정답을 입력해 보세요'}
            className="min-h-[42px] w-48 px-3 rounded-lg font-learning font-bold text-base"
            style={{
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
              border: '1.5px solid var(--border-strong)',
            }}
          />
          <button
            type="submit"
            className="cd-btn-primary min-h-[42px] px-4 rounded-lg text-xs font-bold cursor-pointer"
          >
            확인하기
          </button>
        </form>
      )}

      {/* Picture Choice */}
      {question.type === 'pictureChoice' && question.options && (
        <div
          className={`pl-3 pt-1 grid gap-3 ${
            question.options.length >= 3 ? 'grid-cols-2 sm:grid-cols-3 max-w-2xl' : 'grid-cols-2 max-w-md'
          }`}
        >
          {question.options.map((opt, optIdx) => {
            const isSelected = selectedId === opt.id;
            const isCorrectChoice = opt.id === question.correctAnswer;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => {
                  handleSelectOption(opt.id);
                  if (canIndividualSpeak) {
                    onSpeakText(opt.label, `opt-${question.id}-${opt.id}`);
                  }
                }}
                className="min-h-[48px] p-2.5 rounded-xl flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer"
                style={{
                  backgroundColor: isSelected
                    ? isCorrectChoice
                      ? 'var(--correct-bg)'
                      : 'var(--wrong-bg)'
                    : 'var(--bg-subtle)',
                  border: isSelected
                    ? `2px solid ${isCorrectChoice ? 'var(--correct-border)' : 'var(--wrong-border)'}`
                    : '1px solid var(--border)',
                  color: 'var(--text-primary)',
                }}
              >
                {settings.showOptionImages && opt.imageId && (
                  <VisualSymbol
                    symbolId={opt.imageId}
                    alt={opt.imageAlt || opt.label}
                    size={compact ? 56 : 72}
                  />
                )}
                <div className="inline-flex items-center gap-1.5">
                  <span className="font-bold text-sm" aria-hidden="true">
                    {isSelected ? '✓' : CIRCLED_NUMBERS[optIdx] || `${optIdx + 1}`}
                  </span>
                  <span className="font-learning font-medium" style={optionStyle}>
                    {opt.label}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Word-Picture / Information Matching Question (정보 연결하기) */}
      {question.type === 'wordPictureMatch' && question.matchPairs && question.matchPairs.length > 0 && (
        <div className="pl-3 pt-1 space-y-2.5">
          <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            왼쪽 낱말을 먼저 누른 뒤, 알맞은 오른쪽 그림·정보를 눌러 짝을 이어 보세요.
          </p>
          <div className="grid grid-cols-2 gap-3">
            {/* Left Column: Words */}
            <div className="space-y-2">
              {question.matchPairs.map((pair, pIdx) => {
                const isPicking = activeMatchWordId === pair.id;
                const linkedTargetId = matchedPairs[pair.id];
                const badgeNum = linkedTargetId ? pIdx + 1 : null;
                return (
                  <button
                    key={`mw-${pair.id}`}
                    type="button"
                    aria-pressed={isPicking}
                    onClick={() => {
                      onActivate();
                      setActiveMatchWordId(isPicking ? null : pair.id);
                      if (canIndividualSpeak) {
                        onSpeakText(pair.word, `mw-${question.id}-${pair.id}`);
                      }
                    }}
                    className="w-full min-h-[54px] px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                    style={{
                      backgroundColor: isPicking
                        ? 'var(--bg-yellow)'
                        : linkedTargetId
                          ? 'var(--bg-sage)'
                          : 'var(--bg-subtle)',
                      border: isPicking
                        ? '2px solid var(--accent)'
                        : linkedTargetId
                          ? '1.5px solid var(--accent)'
                          : '1px solid var(--border)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <span className="font-learning font-bold" style={optionStyle}>
                      {pair.word}
                    </span>
                    <span
                      className="w-6 h-6 rounded-full inline-flex items-center justify-center text-xs font-bold shrink-0 tabular-nums"
                      style={{
                        backgroundColor: badgeNum ? 'var(--accent)' : 'var(--bg-surface)',
                        color: badgeNum ? 'var(--accent-fg)' : 'var(--text-muted)',
                        border: '1.5px solid var(--border-strong)',
                      }}
                    >
                      {badgeNum ?? pIdx + 1}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right Column: Reversed/Shifted Targets for Genuine Matching */}
            <div className="space-y-2">
              {[...question.matchPairs].reverse().map((target) => {
                const linkedWordIdx = question.matchPairs!.findIndex(
                  (w) => matchedPairs[w.id] === target.id
                );
                const isLinked = linkedWordIdx >= 0;
                return (
                  <button
                    key={`mt-${target.id}`}
                    type="button"
                    onClick={() => handleSelectMatchTarget(target.id)}
                    className="w-full min-h-[54px] px-3 py-1.5 rounded-xl flex items-center gap-2.5 text-left transition-colors cursor-pointer"
                    style={{
                      backgroundColor: isLinked
                        ? 'var(--bg-sage)'
                        : activeMatchWordId
                          ? 'var(--bg-surface)'
                          : 'var(--bg-subtle)',
                      border: isLinked
                        ? '1.5px solid var(--accent)'
                        : activeMatchWordId
                          ? '1.5px dashed var(--accent)'
                          : '1px solid var(--border)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <span
                      className="w-6 h-6 rounded-full inline-flex items-center justify-center text-xs font-bold shrink-0 tabular-nums"
                      style={{
                        backgroundColor: isLinked ? 'var(--accent)' : 'var(--bg-surface)',
                        color: isLinked ? 'var(--accent-fg)' : 'var(--text-muted)',
                        border: '1.5px solid var(--border-strong)',
                      }}
                    >
                      {isLinked ? linkedWordIdx + 1 : ''}
                    </span>
                    {settings.showOptionImages && target.imageId && (
                      <VisualSymbol
                        symbolId={target.imageId}
                        alt={target.imageAlt}
                        size={compact ? 36 : 44}
                        className="shrink-0"
                      />
                    )}
                    <span className="font-learning text-sm font-medium flex-1 min-w-0" style={optionStyle}>
                      {target.imageAlt}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {Object.keys(matchedPairs).length > 0 && (
            <button
              type="button"
              onClick={() => {
                setMatchedPairs({});
                setActiveMatchWordId(null);
                setFeedback(null);
              }}
              className="cd-btn-secondary min-h-[34px] px-2.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              다시 연결하기
            </button>
          )}
        </div>
      )}

      {/* Coloring Question */}
      {question.type === 'coloring' && question.coloringConfig && (
        <WorkbookColoring
          shape={question.coloringConfig.shape}
          freeColoring={question.coloringConfig.freeColoring}
          targetColorId={question.coloringConfig.targetColorId}
          targetColorName={question.coloringConfig.targetColorName}
          settings={settings}
          compact={compact}
          alreadyCompleted={Boolean(
            savedAnswer?.answered && (!savedAnswer.isObjective || savedAnswer.isCorrect)
          )}
          hasSavedAnswer={Boolean(savedAnswer)}
          onComplete={handleActivityComplete}
        />
      )}

      {/* Writing / Tracing Question */}
      {question.type === 'writing' && question.writingConfig && (
        <WorkbookWriting
          targetWord={question.writingConfig.targetWord}
          settings={settings}
          compact={compact}
          alreadyCompleted={Boolean(
            savedAnswer?.answered && (!savedAnswer.isObjective || savedAnswer.isCorrect)
          )}
          hasSavedAnswer={Boolean(savedAnswer)}
          onComplete={handleActivityComplete}
        />
      )}

      {/* Compact, Dual-Coded Objective Feedback */}
      {feedback && (
        <p
          role="status"
          aria-live="polite"
          className="pl-4 text-sm font-bold inline-flex items-center gap-1.5"
          style={{ color: feedback.isCorrect ? 'var(--correct-fg)' : 'var(--wrong-fg)' }}
        >
          {feedback.isCorrect ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span>
            {feedback.isCorrect ? '[정답] ' : '[다시 생각] '}
            {feedback.message}
          </span>
        </p>
      )}
    </div>
  );
};
