import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import {
  ChoiceOption,
  LessonContent,
  LessonQuestion,
  MatchPair,
  QuestionType,
  SequenceStepItem,
  TeacherQuestionRule,
  TeacherSettings,
} from '../types/literacy';
import {
  getDefaultPrintFormat,
  resolveQuestionOptions,
  VISUAL_SYMBOL_CATALOG,
} from '../utils/questionResolver';
import { VisualSymbol } from './VisualSymbols';
import { WorkbookQuestionItem } from './WorkbookQuestionItem';

interface TeacherQuestionEditorTabProps {
  lesson: LessonContent;
  baseQuestions: LessonQuestion[];
  hasSavedEdits: boolean;
  effectiveRule: TeacherQuestionRule;
  studentSettings: TeacherSettings;
  onSaveQuestions: (contentId: string, questions: LessonQuestion[]) => void;
  onResetLessonEdits: (contentId: string) => void;
}

const QUESTION_TYPE_OPTIONS: { value: QuestionType; label: string }[] = [
  { value: 'choice', label: '객관식 (내용·어휘)' },
  { value: 'mainIdea', label: '객관식 (중심 내용)' },
  { value: 'pictureChoice', label: '그림 선택형' },
  { value: 'ox', label: 'OX 문제' },
  { value: 'fillBlank', label: '빈칸 채우기' },
  { value: 'wordInput', label: '낱말 입력하기' },
  { value: 'writing', label: '따라 쓰기' },
  { value: 'coloring', label: '색칠하기' },
  { value: 'orderSequence', label: '순서 배열하기' },
  { value: 'wordPictureMatch', label: '정보 연결하기' },
];

const COLORING_TARGETS = [
  { id: 'blue', name: '파란색' },
  { id: 'red', name: '빨간색' },
  { id: 'yellow', name: '노란색' },
  { id: 'green', name: '초록색' },
  { id: 'brown', name: '갈색' },
];

function cloneQuestions(list: LessonQuestion[]): LessonQuestion[] {
  return JSON.parse(JSON.stringify(list)) as LessonQuestion[];
}

function validateQuestionList(questions: LessonQuestion[]): string[] {
  const errors: string[] = [];
  const activeCount = questions.filter((q) => q.enabled !== false).length;
  if (activeCount === 0) {
    errors.push('최소 1개 이상의 문항을 사용 상태로 남겨 두어야 합니다.');
  }
  if (activeCount > 10) {
    errors.push('한 차시에서 사용 가능한 활성 문항은 최대 10문항입니다.');
  }

  questions.forEach((q, idx) => {
    const num = idx + 1;
    if (!q.prompt.trim()) {
      errors.push(`${num}번 문항의 문제 지문이 비어 있습니다.`);
    }
    if (
      q.type === 'choice' ||
      q.type === 'mainIdea' ||
      q.type === 'fillBlank' ||
      q.type === 'pictureChoice'
    ) {
      const opts = q.options || [];
      if (opts.length < 2 || opts.length > 5) {
        errors.push(`${num}번 문항의 선택지는 2개에서 5개 사이여야 합니다.`);
      }
      const emptyOpt = opts.find((o) => !o.label.trim());
      if (emptyOpt) {
        errors.push(`${num}번 문항에 비어 있는 선택지가 있습니다.`);
      }
      const normSet = new Set<string>();
      for (const o of opts) {
        const key = o.label.replace(/\s+/g, '').toLowerCase();
        if (key && normSet.has(key)) {
          errors.push(`${num}번 문항에 중복된 선택지(‘${o.label}’)가 있습니다.`);
          break;
        }
        normSet.add(key);
      }
      if (!opts.some((o) => o.id === q.correctAnswer)) {
        errors.push(`${num}번 문항의 정답 선택지가 지정되지 않았습니다.`);
      }
      if (q.type === 'fillBlank' && (!q.blankSentence || !q.blankSentence.includes('____'))) {
        errors.push(`${num}번 빈칸 채우기 문장에 빈칸 표시(____)를 넣어 주세요.`);
      }
    }
    if (q.type === 'ox' && q.correctAnswer !== 'O' && q.correctAnswer !== 'X') {
      errors.push(`${num}번 OX 문항의 정답을 O 또는 X로 선택해 주세요.`);
    }
    if (q.type === 'writing' && !q.writingConfig?.targetWord.trim()) {
      errors.push(`${num}번 따라 쓰기 문항의 낱말을 입력해 주세요.`);
    }
    if (q.type === 'wordInput' && !q.inputConfig?.answer.trim()) {
      errors.push(`${num}번 낱말 입력 문항의 정답을 입력해 주세요.`);
    }
    if (q.type === 'orderSequence') {
      const items = q.sequenceItems || [];
      if (items.length < 2) {
        errors.push(`${num}번 순서 배열 문항은 최소 2개 단계가 필요합니다.`);
      }
      if (items.some((it) => !it.label.trim())) {
        errors.push(`${num}번 순서 배열 문항에 비어 있는 단계가 있습니다.`);
      }
    }
    if (q.type === 'wordPictureMatch') {
      const pairs = q.matchPairs || [];
      if (pairs.length < 2) {
        errors.push(`${num}번 정보 연결하기 문항은 최소 2개 짝이 필요합니다.`);
      }
      if (pairs.some((p) => !p.word.trim() || !p.imageAlt.trim())) {
        errors.push(`${num}번 정보 연결하기 문항에 비어 있는 낱말 또는 설명이 있습니다.`);
      }
    }
  });

  return errors;
}

export const TeacherQuestionEditorTab: React.FC<TeacherQuestionEditorTabProps> = ({
  lesson,
  baseQuestions,
  hasSavedEdits,
  effectiveRule,
  studentSettings,
  onSaveQuestions,
  onResetLessonEdits,
}) => {
  const [draft, setDraft] = useState<LessonQuestion[]>(() => cloneQuestions(baseQuestions));
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [showPreview, setShowPreview] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [confirmRestore, setConfirmRestore] = useState(false);

  // Sync draft when switching lesson or resetting to defaults
  useEffect(() => {
    setDraft(cloneQuestions(baseQuestions));
    setSelectedIdx(0);
    setSaveSuccess(false);
    setConfirmRestore(false);
  }, [lesson.contentId, baseQuestions]);

  const allSentences = useMemo(
    () => lesson.paragraphs.flatMap((p) => p.sentences),
    [lesson.paragraphs]
  );

  const safeIdx = Math.min(selectedIdx, Math.max(0, draft.length - 1));
  const currentQ = draft[safeIdx];
  const validationErrors = useMemo(() => validateQuestionList(draft), [draft]);
  const activeCount = draft.filter((q) => q.enabled !== false).length;

  const updateCurrentQuestion = (updater: (q: LessonQuestion) => LessonQuestion) => {
    setSaveSuccess(false);
    setDraft((prev) => prev.map((item, idx) => (idx === safeIdx ? updater(item) : item)));
  };

  const handleChangeType = (nextType: QuestionType) => {
    updateCurrentQuestion((q) => {
      const next: LessonQuestion = {
        ...q,
        type: nextType,
        domain:
          nextType === 'mainIdea'
            ? 'mainIdea'
            : nextType === 'writing'
              ? 'writing'
              : nextType === 'coloring'
                ? 'expression'
                : q.domain,
        printFormat: getDefaultPrintFormat(nextType),
      };

      if (
        nextType === 'choice' ||
        nextType === 'mainIdea' ||
        nextType === 'fillBlank' ||
        nextType === 'pictureChoice'
      ) {
        const existingOpts =
          q.options && q.options.length >= 2
            ? q.options
            : [
                {
                  id: 'a',
                  label: lesson.coreVocabulary[0] || '첫 번째 보기',
                  imageId: nextType === 'pictureChoice' ? lesson.vocabularyItems[0]?.symbolId || 'star' : undefined,
                  imageAlt: lesson.coreVocabulary[0] || '첫 번째 보기',
                },
                {
                  id: 'b',
                  label: lesson.coreVocabulary[1] || '두 번째 보기',
                  imageId: nextType === 'pictureChoice' ? lesson.vocabularyItems[1]?.symbolId || 'apple' : undefined,
                  imageAlt: lesson.coreVocabulary[1] || '두 번째 보기',
                },
              ];
        next.options =
          nextType === 'pictureChoice'
            ? existingOpts.map((o, i) => ({
                ...o,
                imageId: o.imageId || VISUAL_SYMBOL_CATALOG[i % VISUAL_SYMBOL_CATALOG.length].id,
                imageAlt: o.imageAlt || o.label,
              }))
            : existingOpts;
        next.correctAnswer = next.options.some((o) => o.id === q.correctAnswer)
          ? q.correctAnswer
          : next.options[0].id;
        if (nextType === 'fillBlank' && !next.blankSentence) {
          next.blankSentence = '글의 내용에 알맞은 말은 ____입니다.';
        }
      } else if (nextType === 'ox') {
        next.correctAnswer = q.correctAnswer === 'X' ? 'X' : 'O';
      } else if (nextType === 'writing') {
        next.writingConfig = q.writingConfig || {
          targetWord: lesson.coreVocabulary[0] || '독해',
        };
      } else if (nextType === 'wordInput') {
        next.inputConfig = q.inputConfig || {
          answer: lesson.coreVocabulary[0] || '',
          acceptedAnswers: [],
          placeholder: '정답을 입력해 보세요',
        };
      } else if (nextType === 'coloring') {
        next.coloringConfig = q.coloringConfig || {
          shape: 'heart',
          freeColoring: true,
        };
      } else if (nextType === 'orderSequence') {
        const items: SequenceStepItem[] =
          q.sequenceItems && q.sequenceItems.length >= 2
            ? q.sequenceItems
            : [
                { id: 's1', label: '첫 번째로 일어난 일' },
                { id: 's2', label: '두 번째로 일어난 일' },
                { id: 's3', label: '마지막에 일어난 일' },
              ];
        next.sequenceItems = items;
        next.correctOrder = items.map((it) => it.id);
      } else if (nextType === 'wordPictureMatch') {
        const pairs: MatchPair[] =
          q.matchPairs && q.matchPairs.length >= 2
            ? q.matchPairs
            : lesson.vocabularyItems.slice(0, 3).map((v, i) => ({
                id: `m${i + 1}`,
                word: v.word,
                imageId: v.symbolId || 'star',
                imageAlt: v.definition,
              }));
        next.matchPairs = pairs;
      }

      return next;
    });
  };

  const handleAddQuestion = () => {
    if (draft.length >= 10) return;
    setSaveSuccess(false);
    const newId = `${lesson.contentId}-custom-${Date.now().toString(36)}`;
    const newQ: LessonQuestion = {
      id: newId,
      domain: 'factual',
      type: 'choice',
      prompt: '글의 내용으로 알맞은 것은 무엇인가요?',
      simplePrompt: '알맞은 것을 고르세요.',
      options: [
        { id: 'a', label: lesson.coreVocabulary[0] || '보기 1' },
        { id: 'b', label: lesson.coreVocabulary[1] || '보기 2' },
        { id: 'c', label: lesson.coreVocabulary[2] || '보기 3' },
      ],
      correctAnswer: 'a',
      evidenceSentenceId: allSentences[0]?.id || '',
      hint: '글의 첫 부분에 정답의 힌트가 있어요.',
      enabled: true,
      isCustom: true,
      printFormat: 'checkbox',
    };
    setDraft((prev) => [...prev, newQ]);
    setSelectedIdx(draft.length);
  };

  const handleMoveQuestion = (idx: number, direction: -1 | 1) => {
    const target = idx + direction;
    if (target < 0 || target >= draft.length) return;
    setSaveSuccess(false);
    setDraft((prev) => {
      const copy = [...prev];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
    if (selectedIdx === idx) setSelectedIdx(target);
    else if (selectedIdx === target) setSelectedIdx(idx);
  };

  const handleDeleteQuestion = (idx: number) => {
    if (draft.length <= 1) return;
    setSaveSuccess(false);
    setDraft((prev) => prev.filter((_, i) => i !== idx));
    setSelectedIdx((prev) => Math.max(0, prev >= idx ? prev - 1 : prev));
  };

  const handleSave = () => {
    if (validationErrors.length > 0) return;
    onSaveQuestions(lesson.contentId, cloneQuestions(draft));
    setSaveSuccess(true);
  };

  const previewQuestion = useMemo(() => {
    if (!currentQ) return null;
    return resolveQuestionOptions(currentQ, effectiveRule, lesson.contentId);
  }, [currentQ, effectiveRule, lesson.contentId]);

  return (
    <div className="space-y-4">
      {/* Editor Toolbar */}
      <div className="cd-subtle rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-sm sm:text-base">
              {String(lesson.lessonNumber).padStart(2, '0')}. {lesson.title}
            </span>
            <span
              className="text-xs font-bold tabular-nums px-2 py-0.5 rounded-md"
              style={{ backgroundColor: 'var(--bg-sage)', color: 'var(--highlight-color)' }}
            >
              활성 {activeCount} / 최대 10문항
            </span>
            {hasSavedEdits && (
              <span
                className="text-xs font-bold px-2 py-0.5 rounded-md"
                style={{ backgroundColor: 'var(--bg-yellow)', color: 'var(--text-primary)' }}
              >
                교사 편집 적용 중
              </span>
            )}
          </div>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            문항 순서, 유형, 선택지(2~5개), 정답, 힌트를 직접 수정하고 학생 화면 미리보기로 확인할 수 있습니다.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className={`min-h-[40px] px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
              showPreview ? 'cd-btn-primary' : 'cd-btn-secondary'
            }`}
          >
            {showPreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            학생 화면 미리보기
          </button>

          {!confirmRestore ? (
            <button
              type="button"
              disabled={!hasSavedEdits}
              onClick={() => setConfirmRestore(true)}
              className="cd-btn-secondary min-h-[40px] px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              기본 콘텐츠로 복원
            </button>
          ) : (
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onResetLessonEdits(lesson.contentId);
                  setConfirmRestore(false);
                }}
                className="cd-btn-primary min-h-[38px] px-3 rounded-lg text-xs font-bold cursor-pointer"
              >
                복원 확인
              </button>
              <button
                type="button"
                onClick={() => setConfirmRestore(false)}
                className="cd-btn-secondary min-h-[38px] px-2.5 rounded-lg text-xs font-bold cursor-pointer"
              >
                취소
              </button>
            </div>
          )}

          <button
            type="button"
            disabled={validationErrors.length > 0}
            onClick={handleSave}
            className="cd-btn-primary min-h-[40px] px-4 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            편집 내용 저장
          </button>
        </div>
      </div>

      {/* Validation / Saved Status Messages */}
      {validationErrors.length > 0 && (
        <div
          role="alert"
          className="rounded-xl p-3 space-y-1 text-xs font-bold"
          style={{
            backgroundColor: 'var(--wrong-bg)',
            border: '1px solid var(--wrong-border)',
            color: 'var(--wrong-fg)',
          }}
        >
          <div className="flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>저장 전 아래 항목을 확인해 주세요:</span>
          </div>
          <ul className="list-disc pl-5 space-y-0.5 font-medium">
            {validationErrors.slice(0, 4).map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {saveSuccess && validationErrors.length === 0 && (
        <div
          role="status"
          className="rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold flex items-center gap-2"
          style={{
            backgroundColor: 'var(--correct-bg)',
            border: '1px solid var(--correct-border)',
            color: 'var(--correct-fg)',
          }}
        >
          <Check className="w-4 h-4 shrink-0" />
          <span>편집한 문제 구성이 저장되어 학습 화면과 A4 인쇄 학습지에 반영되었습니다.</span>
        </div>
      )}

      {/* Split Layout: Left Question List | Right Question Detail Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Question List */}
        <div className="lg:col-span-4 cd-subtle rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between pb-1.5" style={{ borderBottom: '1px solid var(--border)' }}>
            <span className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
              문항 목록 ({draft.length}/10)
            </span>
            <button
              type="button"
              disabled={draft.length >= 10}
              onClick={handleAddQuestion}
              className="cd-btn-secondary min-h-[34px] px-2.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              문항 추가
            </button>
          </div>

          <div className="space-y-1.5 max-h-[470px] overflow-y-auto pr-0.5">
            {draft.map((q, idx) => {
              const isSelected = idx === safeIdx;
              const isEnabled = q.enabled !== false;
              const typeLabel =
                QUESTION_TYPE_OPTIONS.find((t) => t.value === q.type)?.label || q.type;
              return (
                <div
                  key={q.id}
                  className="rounded-lg p-2.5 space-y-1.5 transition-colors"
                  style={{
                    backgroundColor: isSelected ? 'var(--bg-sage)' : 'var(--bg-surface)',
                    border: isSelected ? '1.5px solid var(--accent)' : '1px solid var(--border)',
                    opacity: isEnabled ? 1 : 0.6,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    className="w-full text-left space-y-0.5 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-1 text-[11px] font-bold">
                      <span style={{ color: 'var(--highlight-color)' }}>
                        {idx + 1}번 · {typeLabel}
                      </span>
                      <span style={{ color: isEnabled ? 'var(--correct-fg)' : 'var(--text-muted)' }}>
                        {isEnabled ? '사용' : '숨김'}
                      </span>
                    </div>
                    <p className="text-xs font-bold line-clamp-2">{q.prompt || '(지문 없음)'}</p>
                  </button>

                  <div className="flex items-center justify-between gap-1 pt-1" style={{ borderTop: '1px solid var(--border)' }}>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMoveQuestion(idx, -1)}
                        className="cd-btn-secondary w-7 h-7 rounded flex items-center justify-center disabled:opacity-30 cursor-pointer"
                        aria-label={`${idx + 1}번 문항 위로 이동`}
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === draft.length - 1}
                        onClick={() => handleMoveQuestion(idx, 1)}
                        className="cd-btn-secondary w-7 h-7 rounded flex items-center justify-center disabled:opacity-30 cursor-pointer"
                        aria-label={`${idx + 1}번 문항 아래로 이동`}
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setSaveSuccess(false);
                          setDraft((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, enabled: item.enabled === false } : item
                            )
                          );
                        }}
                        className="cd-btn-secondary h-7 px-2 rounded text-[11px] font-bold cursor-pointer"
                      >
                        {isEnabled ? '숨기기' : '사용하기'}
                      </button>
                      <button
                        type="button"
                        disabled={draft.length <= 1}
                        onClick={() => handleDeleteQuestion(idx)}
                        className="cd-btn-secondary w-7 h-7 rounded flex items-center justify-center disabled:opacity-30 cursor-pointer"
                        aria-label={`${idx + 1}번 문항 삭제`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Selected Question Detail Editor + Optional Student Preview */}
        {currentQ && (
          <div className="lg:col-span-8 space-y-4">
            {showPreview && previewQuestion && (
              <div
                className="cd-page rounded-xl p-4 sm:p-5 space-y-2.5"
                style={{ borderWidth: '2px', borderColor: 'var(--accent)' }}
              >
                <div className="flex items-center justify-between text-xs font-bold" style={{ color: 'var(--highlight-color)' }}>
                  <span>학생 학습 화면 미리보기 (현재 설정: {effectiveRule.choiceCount}지선다 · {effectiveRule.optionOrder === 'random' ? '무작위 순서' : '기본 순서'})</span>
                  <span>{safeIdx + 1}번 문항</span>
                </div>
                <WorkbookQuestionItem
                  key={`preview-${previewQuestion.id}-${previewQuestion.type}-${JSON.stringify(previewQuestion.options)}-${JSON.stringify(previewQuestion.matchPairs)}`}
                  question={previewQuestion}
                  index={safeIdx}
                  settings={studentSettings}
                  scaleFactor={0.82}
                  compact
                  isActive
                  onActivate={() => {}}
                  onSpeakText={() => {}}
                  onHighlightEvidence={() => {}}
                  onRecordAnswer={() => {}}
                />
              </div>
            )}

            <div className="cd-surface rounded-xl p-4 sm:p-5 space-y-4">
              {/* Row 1: Type & Evidence Sentence */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="ed-q-type" className="text-xs font-bold block">
                    문제 유형
                  </label>
                  <select
                    id="ed-q-type"
                    value={currentQ.type}
                    onChange={(e) => handleChangeType(e.target.value as QuestionType)}
                    className="w-full min-h-[40px] px-3 rounded-lg text-sm font-bold"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      border: '1px solid var(--border-strong)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {QUESTION_TYPE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="ed-q-evidence" className="text-xs font-bold block">
                    근거 문장 (힌트 강조 위치)
                  </label>
                  <select
                    id="ed-q-evidence"
                    value={currentQ.evidenceSentenceId}
                    onChange={(e) =>
                      updateCurrentQuestion((q) => ({ ...q, evidenceSentenceId: e.target.value }))
                    }
                    className="w-full min-h-[40px] px-3 rounded-lg text-xs sm:text-sm"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      border: '1px solid var(--border-strong)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <option value="">선택 안 함</option>
                    {allSentences.map((s, sIdx) => (
                      <option key={s.id} value={s.id}>
                        {sIdx + 1}. {s.text.slice(0, 34)}
                        {s.text.length > 34 ? '…' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Prompts */}
              <div className="space-y-3">
                <div className="space-y-1">
                  <label htmlFor="ed-q-prompt" className="text-xs font-bold block">
                    기본 문제 지문
                  </label>
                  <input
                    id="ed-q-prompt"
                    type="text"
                    value={currentQ.prompt}
                    onChange={(e) =>
                      updateCurrentQuestion((q) => ({ ...q, prompt: e.target.value }))
                    }
                    className="w-full min-h-[42px] px-3 rounded-lg text-sm font-medium"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1.5px solid var(--border-strong)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label htmlFor="ed-q-simple" className="text-xs font-bold block">
                      간단형 문제 지문
                    </label>
                    <input
                      id="ed-q-simple"
                      type="text"
                      value={currentQ.simplePrompt}
                      onChange={(e) =>
                        updateCurrentQuestion((q) => ({ ...q, simplePrompt: e.target.value }))
                      }
                      className="w-full min-h-[40px] px-3 rounded-lg text-sm"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-strong)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="ed-q-hint" className="text-xs font-bold block">
                      학생 힌트 안내
                    </label>
                    <input
                      id="ed-q-hint"
                      type="text"
                      value={currentQ.hint}
                      onChange={(e) =>
                        updateCurrentQuestion((q) => ({ ...q, hint: e.target.value }))
                      }
                      className="w-full min-h-[40px] px-3 rounded-lg text-sm"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-strong)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Fill-in-blank sentence input */}
              {currentQ.type === 'fillBlank' && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label htmlFor="ed-q-blank" className="text-xs font-bold">
                      빈칸 문장 (빈칸 위치에 ____ 입력)
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        updateCurrentQuestion((q) => ({
                          ...q,
                          blankSentence: `${q.blankSentence || ''}____`,
                        }))
                      }
                      className="text-xs font-bold underline cursor-pointer"
                      style={{ color: 'var(--highlight-color)' }}
                    >
                      + 빈칸(____) 넣기
                    </button>
                  </div>
                  <input
                    id="ed-q-blank"
                    type="text"
                    value={currentQ.blankSentence || ''}
                    onChange={(e) =>
                      updateCurrentQuestion((q) => ({ ...q, blankSentence: e.target.value }))
                    }
                    className="w-full min-h-[40px] px-3 rounded-lg text-sm"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-strong)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>
              )}

              {/* Choice / MainIdea / FillBlank / PictureChoice Options Editor */}
              {(currentQ.type === 'choice' ||
                currentQ.type === 'mainIdea' ||
                currentQ.type === 'fillBlank' ||
                currentQ.type === 'pictureChoice') && (
                <div className="space-y-2.5 pt-2" style={{ borderTop: '1px solid var(--border)' }}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">
                      선택지 편집 ({(currentQ.options || []).length}개 · 최소 2개 ~ 최대 5개)
                    </span>
                    <button
                      type="button"
                      disabled={(currentQ.options || []).length >= 5}
                      onClick={() =>
                        updateCurrentQuestion((q) => {
                          const opts = q.options || [];
                          const nextLetter = ['a', 'b', 'c', 'd', 'e'].find(
                            (id) => !opts.some((o) => o.id === id)
                          ) || `opt-${Date.now().toString(36)}`;
                          const nextOpt: ChoiceOption = {
                            id: nextLetter,
                            label: `새 선택지 ${opts.length + 1}`,
                            imageId:
                              q.type === 'pictureChoice'
                                ? VISUAL_SYMBOL_CATALOG[opts.length % VISUAL_SYMBOL_CATALOG.length].id
                                : undefined,
                            imageAlt: `새 선택지 ${opts.length + 1}`,
                          };
                          return { ...q, options: [...opts, nextOpt] };
                        })
                      }
                      className="cd-btn-secondary min-h-[34px] px-2.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      선택지 추가
                    </button>
                  </div>

                  <div className="space-y-2">
                    {(currentQ.options || []).map((opt, optIdx) => {
                      const isCorrect = currentQ.correctAnswer === opt.id;
                      return (
                        <div
                          key={opt.id}
                          className="rounded-lg p-2.5 flex flex-wrap items-center gap-2"
                          style={{
                            backgroundColor: isCorrect ? 'var(--correct-bg)' : 'var(--bg-subtle)',
                            border: isCorrect
                              ? '1.5px solid var(--correct-border)'
                              : '1px solid var(--border)',
                          }}
                        >
                          <button
                            type="button"
                            aria-pressed={isCorrect}
                            onClick={() =>
                              updateCurrentQuestion((q) => ({ ...q, correctAnswer: opt.id }))
                            }
                            className={`min-h-[34px] px-2.5 rounded-md text-xs font-bold whitespace-nowrap cursor-pointer ${
                              isCorrect ? 'cd-btn-primary' : 'cd-btn-secondary'
                            }`}
                          >
                            {isCorrect ? '정답 ✓' : `${optIdx + 1}번`}
                          </button>

                          <input
                            type="text"
                            value={opt.label}
                            aria-label={`${optIdx + 1}번 선택지 내용`}
                            onChange={(e) => {
                              const val = e.target.value;
                              updateCurrentQuestion((q) => ({
                                ...q,
                                options: (q.options || []).map((item) =>
                                  item.id === opt.id
                                    ? { ...item, label: val, imageAlt: val }
                                    : item
                                ),
                              }));
                            }}
                            className="flex-1 min-w-[140px] min-h-[36px] px-2.5 rounded-md text-sm"
                            style={{
                              backgroundColor: 'var(--bg-surface)',
                              border: '1px solid var(--border-strong)',
                              color: 'var(--text-primary)',
                            }}
                          />

                          {/* Optional VisualSymbol picker */}
                          <div className="flex items-center gap-1.5">
                            {opt.imageId && (
                              <VisualSymbol
                                symbolId={opt.imageId}
                                alt={opt.imageAlt || opt.label}
                                size={28}
                              />
                            )}
                            <select
                              aria-label={`${optIdx + 1}번 선택지 그림`}
                              value={opt.imageId || ''}
                              onChange={(e) => {
                                const sym = e.target.value || undefined;
                                updateCurrentQuestion((q) => ({
                                  ...q,
                                  options: (q.options || []).map((item) =>
                                    item.id === opt.id
                                      ? { ...item, imageId: sym, imageAlt: item.label }
                                      : item
                                  ),
                                }));
                              }}
                              className="min-h-[36px] px-2 rounded-md text-xs max-w-[130px]"
                              style={{
                                backgroundColor: 'var(--bg-surface)',
                                border: '1px solid var(--border-strong)',
                                color: 'var(--text-primary)',
                              }}
                            >
                              <option value="">그림 없음</option>
                              {VISUAL_SYMBOL_CATALOG.map((sym) => (
                                <option key={sym.id} value={sym.id}>
                                  {sym.label}
                                </option>
                              ))}
                            </select>
                          </div>

                          <button
                            type="button"
                            disabled={(currentQ.options || []).length <= 2}
                            onClick={() =>
                              updateCurrentQuestion((q) => {
                                const remaining = (q.options || []).filter((o) => o.id !== opt.id);
                                const nextCorrect =
                                  q.correctAnswer === opt.id
                                    ? remaining[0]?.id || ''
                                    : q.correctAnswer;
                                return {
                                  ...q,
                                  options: remaining,
                                  correctAnswer: nextCorrect,
                                };
                              })
                            }
                            className="cd-btn-secondary w-8 h-8 rounded-md flex items-center justify-center disabled:opacity-30 cursor-pointer"
                            aria-label={`${optIdx + 1}번 선택지 삭제`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* OX Answer Selector */}
              {currentQ.type === 'ox' && (
                <div className="space-y-2 pt-2" style={{ borderTop: '1px solid var(--border)' }}>
                  <span className="text-xs font-bold block">정답 선택 (OX 문제는 2지선다 고정)</span>
                  <div className="flex items-center gap-2">
                    {(['O', 'X'] as const).map((ans) => (
                      <button
                        key={ans}
                        type="button"
                        aria-pressed={currentQ.correctAnswer === ans}
                        onClick={() =>
                          updateCurrentQuestion((q) => ({ ...q, correctAnswer: ans }))
                        }
                        className={`min-h-[42px] px-5 rounded-lg text-sm font-bold cursor-pointer ${
                          currentQ.correctAnswer === ans ? 'cd-btn-primary' : 'cd-btn-secondary'
                        }`}
                      >
                        {ans === 'O' ? 'O (맞아요)' : 'X (아니에요)'}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Writing Target Word */}
              {currentQ.type === 'writing' && (
                <div className="space-y-1.5 pt-2" style={{ borderTop: '1px solid var(--border)' }}>
                  <label htmlFor="ed-q-writing" className="text-xs font-bold block">
                    따라 쓸 낱말
                  </label>
                  <input
                    id="ed-q-writing"
                    type="text"
                    value={currentQ.writingConfig?.targetWord || ''}
                    onChange={(e) =>
                      updateCurrentQuestion((q) => ({
                        ...q,
                        writingConfig: { ...(q.writingConfig || {}), targetWord: e.target.value },
                      }))
                    }
                    className="w-full max-w-xs min-h-[40px] px-3 rounded-lg text-sm font-bold"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-strong)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>
              )}

              {/* Word Input Answer */}
              {currentQ.type === 'wordInput' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2" style={{ borderTop: '1px solid var(--border)' }}>
                  <div className="space-y-1">
                    <label htmlFor="ed-q-wi-ans" className="text-xs font-bold block">
                      대표 정답 낱말
                    </label>
                    <input
                      id="ed-q-wi-ans"
                      type="text"
                      value={currentQ.inputConfig?.answer || ''}
                      onChange={(e) =>
                        updateCurrentQuestion((q) => ({
                          ...q,
                          inputConfig: {
                            ...(q.inputConfig || { answer: '' }),
                            answer: e.target.value,
                          },
                        }))
                      }
                      className="w-full min-h-[40px] px-3 rounded-lg text-sm font-bold"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-strong)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="ed-q-wi-acc" className="text-xs font-bold block">
                      추가 인정 답안 (쉼표로 구분)
                    </label>
                    <input
                      id="ed-q-wi-acc"
                      type="text"
                      value={(currentQ.inputConfig?.acceptedAnswers || []).join(', ')}
                      onChange={(e) =>
                        updateCurrentQuestion((q) => ({
                          ...q,
                          inputConfig: {
                            ...(q.inputConfig || { answer: '' }),
                            acceptedAnswers: e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          },
                        }))
                      }
                      className="w-full min-h-[40px] px-3 rounded-lg text-sm"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-strong)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Coloring Config */}
              {currentQ.type === 'coloring' && currentQ.coloringConfig && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2" style={{ borderTop: '1px solid var(--border)' }}>
                  <div className="space-y-1">
                    <label htmlFor="ed-q-col-shape" className="text-xs font-bold block">
                      도형 모양
                    </label>
                    <select
                      id="ed-q-col-shape"
                      value={currentQ.coloringConfig.shape}
                      onChange={(e) =>
                        updateCurrentQuestion((q) => ({
                          ...q,
                          coloringConfig: {
                            ...(q.coloringConfig || { shape: 'heart', freeColoring: true }),
                            shape: e.target.value as 'circle' | 'heart' | 'bench',
                          },
                        }))
                      }
                      className="w-full min-h-[40px] px-3 rounded-lg text-sm"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-strong)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <option value="circle">동그라미</option>
                      <option value="heart">하트</option>
                      <option value="bench">벤치</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <span className="text-xs font-bold block">색칠 방식</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateCurrentQuestion((q) => ({
                          ...q,
                          coloringConfig: {
                            ...(q.coloringConfig || { shape: 'heart', freeColoring: true }),
                            freeColoring: !q.coloringConfig?.freeColoring,
                            targetColorId: q.coloringConfig?.targetColorId || 'blue',
                            targetColorName: q.coloringConfig?.targetColorName || '파란색',
                          },
                        }))
                      }
                      className="cd-btn-secondary w-full min-h-[40px] px-3 rounded-lg text-xs font-bold cursor-pointer"
                    >
                      {currentQ.coloringConfig.freeColoring ? '자유 색칠하기' : '지정 색칠하기'}
                    </button>
                  </div>

                  {!currentQ.coloringConfig.freeColoring && (
                    <div className="space-y-1">
                      <label htmlFor="ed-q-col-target" className="text-xs font-bold block">
                        정답 색깔
                      </label>
                      <select
                        id="ed-q-col-target"
                        value={currentQ.coloringConfig.targetColorId || 'blue'}
                        onChange={(e) => {
                          const found = COLORING_TARGETS.find((c) => c.id === e.target.value);
                          updateCurrentQuestion((q) => ({
                            ...q,
                            coloringConfig: {
                              ...(q.coloringConfig || { shape: 'circle', freeColoring: false }),
                              targetColorId: found?.id || 'blue',
                              targetColorName: found?.name || '파란색',
                            },
                          }));
                        }}
                        className="w-full min-h-[40px] px-3 rounded-lg text-sm"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border-strong)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {COLORING_TARGETS.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              )}

              {/* Order Sequence Editor */}
              {currentQ.type === 'orderSequence' && (
                <div className="space-y-2 pt-2" style={{ borderTop: '1px solid var(--border)' }}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">
                      순서 단계 편집 (위에서 아래 순서가 정답 순서로 저장됩니다)
                    </span>
                    <button
                      type="button"
                      disabled={(currentQ.sequenceItems || []).length >= 5}
                      onClick={() =>
                        updateCurrentQuestion((q) => {
                          const items = q.sequenceItems || [];
                          const nextItem: SequenceStepItem = {
                            id: `s${Date.now().toString(36)}`,
                            label: `${items.length + 1}단계 내용`,
                          };
                          const updated = [...items, nextItem];
                          return {
                            ...q,
                            sequenceItems: updated,
                            correctOrder: updated.map((it) => it.id),
                          };
                        })
                      }
                      className="cd-btn-secondary min-h-[34px] px-2.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      단계 추가
                    </button>
                  </div>
                  {(currentQ.sequenceItems || []).map((item, sIdx) => (
                    <div key={item.id} className="flex items-center gap-2">
                      <span className="text-xs font-bold w-6 text-center tabular-nums">
                        {sIdx + 1}
                      </span>
                      <input
                        type="text"
                        value={item.label}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateCurrentQuestion((q) => {
                            const updated = (q.sequenceItems || []).map((it) =>
                              it.id === item.id ? { ...it, label: val } : it
                            );
                            return {
                              ...q,
                              sequenceItems: updated,
                              correctOrder: updated.map((it) => it.id),
                            };
                          });
                        }}
                        className="flex-1 min-h-[38px] px-2.5 rounded-md text-sm"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border-strong)',
                          color: 'var(--text-primary)',
                        }}
                      />
                      <button
                        type="button"
                        disabled={(currentQ.sequenceItems || []).length <= 2}
                        onClick={() =>
                          updateCurrentQuestion((q) => {
                            const updated = (q.sequenceItems || []).filter(
                              (it) => it.id !== item.id
                            );
                            return {
                              ...q,
                              sequenceItems: updated,
                              correctOrder: updated.map((it) => it.id),
                            };
                          })
                        }
                        className="cd-btn-secondary w-8 h-8 rounded-md flex items-center justify-center disabled:opacity-30 cursor-pointer"
                        aria-label={`${sIdx + 1}단계 삭제`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Word-Picture Match Editor */}
              {currentQ.type === 'wordPictureMatch' && (
                <div className="space-y-2 pt-2" style={{ borderTop: '1px solid var(--border)' }}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">정보 연결 짝 편집 (2~4쌍)</span>
                    <button
                      type="button"
                      disabled={(currentQ.matchPairs || []).length >= 4}
                      onClick={() =>
                        updateCurrentQuestion((q) => {
                          const pairs = q.matchPairs || [];
                          const nextPair: MatchPair = {
                            id: `m${Date.now().toString(36)}`,
                            word: `낱말 ${pairs.length + 1}`,
                            imageId: VISUAL_SYMBOL_CATALOG[pairs.length % VISUAL_SYMBOL_CATALOG.length].id,
                            imageAlt: `설명 ${pairs.length + 1}`,
                          };
                          return { ...q, matchPairs: [...pairs, nextPair] };
                        })
                      }
                      className="cd-btn-secondary min-h-[34px] px-2.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      짝 추가
                    </button>
                  </div>

                  {(currentQ.matchPairs || []).map((pair, pIdx) => (
                    <div
                      key={pair.id}
                      className="rounded-lg p-2.5 flex flex-wrap items-center gap-2"
                      style={{ backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border)' }}
                    >
                      <input
                        type="text"
                        value={pair.word}
                        placeholder="왼쪽 낱말"
                        onChange={(e) =>
                          updateCurrentQuestion((q) => ({
                            ...q,
                            matchPairs: (q.matchPairs || []).map((item) =>
                              item.id === pair.id ? { ...item, word: e.target.value } : item
                            ),
                          }))
                        }
                        className="w-28 min-h-[36px] px-2.5 rounded-md text-sm font-bold"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border-strong)',
                          color: 'var(--text-primary)',
                        }}
                      />
                      <span className="text-xs font-bold">↔</span>
                      <VisualSymbol symbolId={pair.imageId} alt={pair.imageAlt} size={28} />
                      <select
                        value={pair.imageId}
                        onChange={(e) =>
                          updateCurrentQuestion((q) => ({
                            ...q,
                            matchPairs: (q.matchPairs || []).map((item) =>
                              item.id === pair.id ? { ...item, imageId: e.target.value } : item
                            ),
                          }))
                        }
                        className="min-h-[36px] px-2 rounded-md text-xs max-w-[120px]"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border-strong)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {VISUAL_SYMBOL_CATALOG.map((sym) => (
                          <option key={sym.id} value={sym.id}>
                            {sym.label}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={pair.imageAlt}
                        placeholder="오른쪽 설명"
                        onChange={(e) =>
                          updateCurrentQuestion((q) => ({
                            ...q,
                            matchPairs: (q.matchPairs || []).map((item) =>
                              item.id === pair.id ? { ...item, imageAlt: e.target.value } : item
                            ),
                          }))
                        }
                        className="flex-1 min-w-[130px] min-h-[36px] px-2.5 rounded-md text-sm"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border-strong)',
                          color: 'var(--text-primary)',
                        }}
                      />
                      <button
                        type="button"
                        disabled={(currentQ.matchPairs || []).length <= 2}
                        onClick={() =>
                          updateCurrentQuestion((q) => ({
                            ...q,
                            matchPairs: (q.matchPairs || []).filter((item) => item.id !== pair.id),
                          }))
                        }
                        className="cd-btn-secondary w-8 h-8 rounded-md flex items-center justify-center disabled:opacity-30 cursor-pointer"
                        aria-label={`${pIdx + 1}번째 짝 삭제`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
