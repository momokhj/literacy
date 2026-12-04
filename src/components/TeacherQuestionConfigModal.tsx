import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ClipboardEdit,
  Minus,
  Plus,
  RotateCcw,
  Shuffle,
  X,
} from 'lucide-react';
import {
  ALL_QUESTION_CATEGORY_FILTERS,
  ChoiceCountOption,
  LessonContent,
  LessonQuestion,
  QUESTION_CATEGORY_META,
  QuestionCategoryFilter,
  TeacherConfigScope,
  TeacherCustomConfigStore,
  TeacherQuestionRule,
  TeacherSettings,
  ThemeItem,
} from '../types/literacy';
import {
  getEffectiveTeacherRule,
  resolveLessonQuestionsWithConfig,
} from '../utils/questionResolver';
import { TeacherQuestionEditorTab } from './TeacherQuestionEditorTab';

interface TeacherQuestionConfigModalProps {
  isOpen: boolean;
  themes: ThemeItem[];
  lessons: LessonContent[];
  studentSettings: TeacherSettings;
  teacherConfig: TeacherCustomConfigStore;
  initialScope?: TeacherConfigScope;
  initialThemeId?: string;
  initialLessonId?: string;
  onUpdateGlobalRule: (patch: Partial<TeacherQuestionRule>) => void;
  onUpdateThemeRule: (themeId: string, patch: Partial<TeacherQuestionRule>) => void;
  onClearThemeRule: (themeId: string) => void;
  onUpdateLessonRule: (contentId: string, patch: Partial<TeacherQuestionRule>) => void;
  onClearLessonRule: (contentId: string) => void;
  onSaveLessonEditedQuestions: (contentId: string, questions: LessonQuestion[]) => void;
  onResetLessonEditedQuestions: (contentId: string) => void;
  onResetAllTeacherConfig: () => void;
  onClose: () => void;
}

type ModalTab = 'rules' | 'editor' | 'summary';

export const TeacherQuestionConfigModal: React.FC<TeacherQuestionConfigModalProps> = ({
  isOpen,
  themes,
  lessons,
  studentSettings,
  teacherConfig,
  initialScope = 'global',
  initialThemeId,
  initialLessonId,
  onUpdateGlobalRule,
  onUpdateThemeRule,
  onClearThemeRule,
  onUpdateLessonRule,
  onClearLessonRule,
  onSaveLessonEditedQuestions,
  onResetLessonEditedQuestions,
  onResetAllTeacherConfig,
  onClose,
}) => {
  const activeThemes = useMemo(() => themes.filter((t) => t.active), [themes]);
  const [activeTab, setActiveTab] = useState<ModalTab>('rules');
  const [scope, setScope] = useState<TeacherConfigScope>(initialScope);
  const [selectedThemeId, setSelectedThemeId] = useState<string>(
    initialThemeId || activeThemes[0]?.id || ''
  );
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    initialLessonId || lessons[0]?.contentId || ''
  );
  const [confirmResetAll, setConfirmResetAll] = useState(false);

  // Sync scope/theme/lesson whenever modal opens from a specific context
  useEffect(() => {
    if (!isOpen) return;
    setScope(initialScope);
    if (initialLessonId) {
      const found = lessons.find((l) => l.contentId === initialLessonId);
      if (found) {
        setSelectedThemeId(found.themeId);
        setSelectedLessonId(found.contentId);
        return;
      }
    }
    if (initialThemeId) {
      setSelectedThemeId(initialThemeId);
      const firstInTheme = lessons.find((l) => l.themeId === initialThemeId);
      if (firstInTheme) setSelectedLessonId(firstInTheme.contentId);
    }
  }, [isOpen, initialScope, initialThemeId, initialLessonId, lessons]);

  const lessonsInSelectedTheme = useMemo(
    () =>
      lessons
        .filter((l) => l.themeId === selectedThemeId)
        .sort((a, b) => a.lessonNumber - b.lessonNumber),
    [lessons, selectedThemeId]
  );

  const selectedLesson = useMemo(
    () =>
      lessons.find((l) => l.contentId === selectedLessonId) ||
      lessonsInSelectedTheme[0] ||
      lessons[0],
    [lessons, lessonsInSelectedTheme, selectedLessonId]
  );

  const selectedTheme = useMemo(
    () => activeThemes.find((t) => t.id === selectedThemeId) || activeThemes[0],
    [activeThemes, selectedThemeId]
  );

  if (!isOpen || !selectedLesson) return null;

  // Determine the displayed rule values for the active scope
  const hasThemeOverride = Boolean(
    teacherConfig.themeRules[selectedThemeId] &&
      Object.keys(teacherConfig.themeRules[selectedThemeId]).length > 0
  );
  const hasLessonOverride = Boolean(
    teacherConfig.lessonRules[selectedLesson.contentId] &&
      Object.keys(teacherConfig.lessonRules[selectedLesson.contentId]).length > 0
  );

  const effectiveForSelectedLesson = getEffectiveTeacherRule(selectedLesson, teacherConfig);
  const currentRule: TeacherQuestionRule =
    scope === 'global'
      ? teacherConfig.globalRule
      : scope === 'theme'
        ? {
            ...teacherConfig.globalRule,
            ...(teacherConfig.themeRules[selectedThemeId] || {}),
          }
        : effectiveForSelectedLesson.rule;

  const resolvedPreview = resolveLessonQuestionsWithConfig(
    selectedLesson,
    studentSettings,
    teacherConfig
  );

  const applyPatchToCurrentScope = (patch: Partial<TeacherQuestionRule>) => {
    if (scope === 'global') {
      onUpdateGlobalRule(patch);
    } else if (scope === 'theme') {
      onUpdateThemeRule(selectedThemeId, patch);
    } else {
      onUpdateLessonRule(selectedLesson.contentId, patch);
    }
  };

  const handleToggleType = (category: QuestionCategoryFilter) => {
    const exists = currentRule.enabledTypes.includes(category);
    if (exists && currentRule.enabledTypes.length <= 1) {
      return; // Always keep at least 1 question type selected
    }
    const nextTypes = exists
      ? currentRule.enabledTypes.filter((t) => t !== category)
      : [...currentRule.enabledTypes, category];
    applyPatchToCurrentScope({ enabledTypes: nextTypes });
  };

  const customizedThemeIds = Object.keys(teacherConfig.themeRules).filter(
    (id) => Object.keys(teacherConfig.themeRules[id] || {}).length > 0
  );
  const customizedLessonIds = Object.keys(teacherConfig.lessonRules).filter(
    (id) => Object.keys(teacherConfig.lessonRules[id] || {}).length > 0
  );
  const editedLessonIds = Object.keys(teacherConfig.editedQuestions);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 no-print"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.58)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="teacher-custom-config-title"
    >
      <div className="cd-page w-full max-w-6xl max-h-[94vh] rounded-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div
          className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4"
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          <div className="flex items-center gap-2.5">
            <ClipboardEdit className="w-5 h-5 shrink-0" style={{ color: 'var(--highlight-color)' }} />
            <div>
              <h2 id="teacher-custom-config-title" className="text-lg sm:text-xl font-bold">
                교사 맞춤 문제 설정
              </h2>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                학습자의 수준에 맞춰 선택지 수(2~5지선다), 문항 수(1~10문항), 문제 유형, 문항 내용을
                자유롭게 구성합니다.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cd-btn-secondary min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center cursor-pointer"
            aria-label="교사 맞춤 문제 설정 닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div
          className="px-5 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2"
          style={{ backgroundColor: 'var(--bg-subtle)', borderBottom: '1px solid var(--border)' }}
        >
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="교사 설정 탭">
            {(
              [
                { id: 'rules' as const, label: '1. 문제 구성 설정' },
                { id: 'editor' as const, label: '2. 문제 직접 편집' },
                {
                  id: 'summary' as const,
                  label: `3. 적용 현황 (${customizedThemeIds.length + customizedLessonIds.length + editedLessonIds.length})`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[40px] px-4 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer ${
                  activeTab === tab.id ? 'cd-btn-primary' : 'cd-btn-secondary'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            우선순위: 개별 콘텐츠 &gt; 대주제 &gt; 전체 기본
          </span>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* =========================================================
              TAB 1: 문제 구성 설정
             ========================================================= */}
          {activeTab === 'rules' && (
            <div className="space-y-5">
              {/* Scope Selector */}
              <div className="cd-subtle rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold">설정 적용 범위</span>
                  <div className="flex flex-wrap gap-1.5" role="group" aria-label="설정 적용 범위 선택">
                    {(
                      [
                        { id: 'global' as const, label: '전체 콘텐츠' },
                        { id: 'theme' as const, label: '특정 대주제' },
                        { id: 'lesson' as const, label: '개별 학습 콘텐츠' },
                      ] as const
                    ).map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        aria-pressed={scope === s.id}
                        onClick={() => setScope(s.id)}
                        className={`min-h-[38px] px-3.5 rounded-lg text-xs sm:text-sm font-bold cursor-pointer ${
                          scope === s.id ? 'cd-btn-primary' : 'cd-btn-secondary'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                {scope === 'theme' && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2" style={{ borderTop: '1px solid var(--border)' }}>
                    <div className="flex items-center gap-2 flex-wrap">
                      <label htmlFor="scope-theme-select" className="text-xs font-bold">
                        대상 대주제:
                      </label>
                      <select
                        id="scope-theme-select"
                        value={selectedThemeId}
                        onChange={(e) => {
                          setSelectedThemeId(e.target.value);
                          const first = lessons.find((l) => l.themeId === e.target.value);
                          if (first) setSelectedLessonId(first.contentId);
                        }}
                        className="min-h-[38px] px-3 rounded-lg text-sm font-bold"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border-strong)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {activeThemes.map((t) => (
                          <option key={t.id} value={t.id}>
                            {String(t.order).padStart(2, '0')}. {t.title}
                            {teacherConfig.themeRules[t.id] ? ' (개별 설정 중)' : ''}
                          </option>
                        ))}
                      </select>
                    </div>

                    {hasThemeOverride ? (
                      <button
                        type="button"
                        onClick={() => onClearThemeRule(selectedThemeId)}
                        className="cd-btn-secondary min-h-[36px] px-3 rounded-lg text-xs font-bold cursor-pointer"
                      >
                        전체 설정 따르기 (해제)
                      </button>
                    ) : (
                      <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                        현재 전체 기본 설정을 따르고 있습니다. 아래 항목을 변경하면 이 대주제에만 적용됩니다.
                      </span>
                    )}
                  </div>
                )}

                {scope === 'lesson' && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2" style={{ borderTop: '1px solid var(--border)' }}>
                    <div className="flex items-center gap-2 flex-wrap">
                      <select
                        aria-label="대주제 필터"
                        value={selectedThemeId}
                        onChange={(e) => {
                          setSelectedThemeId(e.target.value);
                          const first = lessons.find((l) => l.themeId === e.target.value);
                          if (first) setSelectedLessonId(first.contentId);
                        }}
                        className="min-h-[38px] px-2.5 rounded-lg text-xs sm:text-sm font-bold"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border-strong)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {activeThemes.map((t) => (
                          <option key={t.id} value={t.id}>
                            {String(t.order).padStart(2, '0')}. {t.title}
                          </option>
                        ))}
                      </select>

                      <select
                        aria-label="개별 학습 콘텐츠 선택"
                        value={selectedLesson.contentId}
                        onChange={(e) => setSelectedLessonId(e.target.value)}
                        className="min-h-[38px] px-2.5 rounded-lg text-xs sm:text-sm font-bold"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border-strong)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {lessonsInSelectedTheme.map((l) => (
                          <option key={l.contentId} value={l.contentId}>
                            {String(l.lessonNumber).padStart(2, '0')}. {l.title}
                            {teacherConfig.lessonRules[l.contentId] ? ' (개별 설정 중)' : ''}
                          </option>
                        ))}
                      </select>
                    </div>

                    {hasLessonOverride ? (
                      <button
                        type="button"
                        onClick={() => onClearLessonRule(selectedLesson.contentId)}
                        className="cd-btn-secondary min-h-[36px] px-3 rounded-lg text-xs font-bold cursor-pointer"
                      >
                        상위 설정 따르기 (해제)
                      </button>
                    ) : (
                      <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                        현재 {effectiveForSelectedLesson.scopeSource === 'theme' ? '대주제' : '전체'} 설정을 따르고 있습니다.
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* 2-Column Main Settings Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 space-y-5">
                  {/* 1. Multiple-Choice Option Count */}
                  <fieldset className="cd-surface rounded-xl p-4 space-y-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <legend className="font-bold text-sm sm:text-base">
                        객관식 선택지 수
                      </legend>
                      <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                        기본: 2지선다형 · OX는 2개 고정
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {([2, 3, 4, 5] as ChoiceCountOption[]).map((cnt) => (
                        <button
                          key={cnt}
                          type="button"
                          aria-pressed={currentRule.choiceCount === cnt}
                          onClick={() => applyPatchToCurrentScope({ choiceCount: cnt })}
                          className={`min-h-[46px] px-3 rounded-lg font-bold text-sm tabular-nums cursor-pointer ${
                            currentRule.choiceCount === cnt ? 'cd-btn-primary' : 'cd-btn-secondary'
                          }`}
                        >
                          {cnt}지선다형{cnt === 2 ? ' (기본)' : ''}
                        </button>
                      ))}
                    </div>

                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      선택지 수를 줄여도 정답 1개는 항상 유지되며, 그림 선택형은 그림 자료가 준비된
                      범위 내에서 자동으로 확장됩니다.
                    </p>
                  </fieldset>

                  {/* 2. Question Count (1 ~ 10) */}
                  <div className="cd-surface rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="teacher-question-count" className="font-bold text-sm sm:text-base">
                        학습 문제 수 (1 ~ 10문항)
                      </label>
                      <span
                        className="text-base font-bold tabular-nums px-2.5 py-0.5 rounded-md"
                        style={{ backgroundColor: 'var(--bg-sage)', color: 'var(--highlight-color)' }}
                      >
                        {currentRule.questionCount}문항
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        disabled={currentRule.questionCount <= 1}
                        onClick={() =>
                          applyPatchToCurrentScope({
                            questionCount: Math.max(1, currentRule.questionCount - 1),
                          })
                        }
                        className="cd-btn-secondary min-w-[42px] min-h-[42px] rounded-lg flex items-center justify-center disabled:opacity-40 cursor-pointer"
                        aria-label="문제 수 1문항 줄이기"
                      >
                        <Minus className="w-4 h-4" />
                      </button>

                      <input
                        id="teacher-question-count"
                        type="range"
                        min={1}
                        max={10}
                        step={1}
                        value={currentRule.questionCount}
                        onChange={(e) =>
                          applyPatchToCurrentScope({ questionCount: Number(e.target.value) })
                        }
                        className="flex-1 h-2.5 cursor-pointer"
                      />

                      <button
                        type="button"
                        disabled={currentRule.questionCount >= 10}
                        onClick={() =>
                          applyPatchToCurrentScope({
                            questionCount: Math.min(10, currentRule.questionCount + 1),
                          })
                        }
                        className="cd-btn-secondary min-w-[42px] min-h-[42px] rounded-lg flex items-center justify-center disabled:opacity-40 cursor-pointer"
                        aria-label="문제 수 1문항 늘리기"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {[1, 3, 5, 7, 10].map((quick) => (
                        <button
                          key={quick}
                          type="button"
                          onClick={() => applyPatchToCurrentScope({ questionCount: quick })}
                          className={`min-h-[34px] px-3 rounded-lg text-xs font-bold tabular-nums cursor-pointer ${
                            currentRule.questionCount === quick ? 'cd-btn-primary' : 'cd-btn-secondary'
                          }`}
                        >
                          {quick}문항{quick === 5 ? ' (기본)' : ''}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 3. Option Order */}
                  <fieldset className="cd-surface rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <legend className="font-bold text-sm sm:text-base">선택지 배치 순서</legend>
                      {currentRule.optionOrder === 'random' && (
                        <button
                          type="button"
                          onClick={() =>
                            applyPatchToCurrentScope({
                              shuffleSeed: (currentRule.shuffleSeed || 1) + 1,
                            })
                          }
                          className="cd-btn-secondary min-h-[34px] px-2.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Shuffle className="w-3.5 h-3.5" />
                          배치 새로 섞기
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        aria-pressed={currentRule.optionOrder === 'default'}
                        onClick={() => applyPatchToCurrentScope({ optionOrder: 'default' })}
                        className={`min-h-[44px] px-3 rounded-lg font-bold text-sm cursor-pointer ${
                          currentRule.optionOrder === 'default' ? 'cd-btn-primary' : 'cd-btn-secondary'
                        }`}
                      >
                        기본 순서 유지
                      </button>
                      <button
                        type="button"
                        aria-pressed={currentRule.optionOrder === 'random'}
                        onClick={() => applyPatchToCurrentScope({ optionOrder: 'random' })}
                        className={`min-h-[44px] px-3 rounded-lg font-bold text-sm cursor-pointer ${
                          currentRule.optionOrder === 'random' ? 'cd-btn-primary' : 'cd-btn-secondary'
                        }`}
                      >
                        무작위 순서 배치
                      </button>
                    </div>

                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      무작위 순서 배치 시에도 학습 화면과 A4 인쇄 학습지·정답지의 선택지 순서가
                      안정적으로 동일하게 유지됩니다.
                    </p>
                  </fieldset>
                </div>

                {/* Right Column: Question Types Filter + Live Resolution Summary */}
                <div className="lg:col-span-5 space-y-4">
                  <fieldset className="cd-surface rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <legend className="font-bold text-sm sm:text-base">
                        문제 유형 선택 ({currentRule.enabledTypes.length}/9)
                      </legend>
                      <button
                        type="button"
                        onClick={() =>
                          applyPatchToCurrentScope({
                            enabledTypes: [...ALL_QUESTION_CATEGORY_FILTERS],
                          })
                        }
                        className="text-xs font-bold underline cursor-pointer"
                        style={{ color: 'var(--highlight-color)' }}
                      >
                        전체 선택
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5">
                      {ALL_QUESTION_CATEGORY_FILTERS.map((cat) => {
                        const checked = currentRule.enabledTypes.includes(cat);
                        const meta = QUESTION_CATEGORY_META[cat];
                        return (
                          <button
                            key={cat}
                            type="button"
                            role="checkbox"
                            aria-checked={checked}
                            onClick={() => handleToggleType(cat)}
                            className="min-h-[42px] px-3 py-1.5 rounded-lg flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                            style={{
                              backgroundColor: checked ? 'var(--bg-sage)' : 'var(--bg-subtle)',
                              border: checked ? '1.5px solid var(--accent)' : '1px solid var(--border)',
                            }}
                          >
                            <div>
                              <div className="text-xs sm:text-sm font-bold">{meta.label}</div>
                              <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                                {meta.description}
                              </div>
                            </div>
                            <span
                              className="w-5 h-5 rounded inline-flex items-center justify-center shrink-0"
                              style={{
                                backgroundColor: checked ? 'var(--accent)' : 'var(--bg-surface)',
                                color: checked ? 'var(--accent-fg)' : 'transparent',
                                border: '1.5px solid var(--border-strong)',
                              }}
                            >
                              <Check className="w-3.5 h-3.5" />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Live Applied Preview Card for Selected Lesson */}
                  <div className="cd-subtle rounded-xl p-4 space-y-2">
                    <div className="text-xs font-bold" style={{ color: 'var(--highlight-color)' }}>
                      적용 결과 미리보기 ({selectedTheme?.title} · {selectedLesson.lessonNumber}차시)
                    </div>
                    <div className="text-xs sm:text-sm space-y-1">
                      <p>
                        • 준비된 전체 문항: <strong>{resolvedPreview.totalPoolCount}문항</strong> (최대{' '}
                        <strong>{resolvedPreview.maxChoiceCountInLesson}지선다</strong> 지원)
                      </p>
                      <p>
                        • 실제 출제 문항: <strong>{resolvedPreview.questions.length}문항</strong> (요청{' '}
                        {resolvedPreview.effectiveRule.questionCount}문항)
                      </p>
                      <p>
                        • 적용된 선택지 수: <strong>{resolvedPreview.effectiveRule.choiceCount}지선다</strong> ·{' '}
                        <strong>
                          {resolvedPreview.effectiveRule.optionOrder === 'random'
                            ? '무작위 순서'
                            : '기본 순서'}
                        </strong>
                      </p>
                    </div>
                    {resolvedPreview.shortfallMessage && (
                      <p className="text-xs font-medium pt-1" style={{ color: 'var(--wrong-fg)' }}>
                        ※ {resolvedPreview.shortfallMessage}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================
              TAB 2: 문제 직접 편집
             ========================================================= */}
          {activeTab === 'editor' && (
            <div className="space-y-4">
              {/* Lesson Selector for Editor */}
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                  편집할 콘텐츠 선택:
                </span>
                <select
                  aria-label="편집할 대주제 선택"
                  value={selectedThemeId}
                  onChange={(e) => {
                    setSelectedThemeId(e.target.value);
                    const first = lessons.find((l) => l.themeId === e.target.value);
                    if (first) setSelectedLessonId(first.contentId);
                  }}
                  className="min-h-[40px] px-3 rounded-lg text-sm font-bold"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    border: '1px solid var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {activeThemes.map((t) => (
                    <option key={t.id} value={t.id}>
                      {String(t.order).padStart(2, '0')}. {t.title}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="편집할 차시 선택"
                  value={selectedLesson.contentId}
                  onChange={(e) => setSelectedLessonId(e.target.value)}
                  className="min-h-[40px] px-3 rounded-lg text-sm font-bold"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    border: '1px solid var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {lessonsInSelectedTheme.map((l) => (
                    <option key={l.contentId} value={l.contentId}>
                      {String(l.lessonNumber).padStart(2, '0')}. {l.title}
                      {teacherConfig.editedQuestions[l.contentId] ? ' (편집됨)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <TeacherQuestionEditorTab
                lesson={selectedLesson}
                baseQuestions={
                  teacherConfig.editedQuestions[selectedLesson.contentId] ||
                  selectedLesson.questions
                }
                hasSavedEdits={Boolean(teacherConfig.editedQuestions[selectedLesson.contentId])}
                effectiveRule={effectiveForSelectedLesson.rule}
                studentSettings={studentSettings}
                onSaveQuestions={onSaveLessonEditedQuestions}
                onResetLessonEdits={onResetLessonEditedQuestions}
              />
            </div>
          )}

          {/* =========================================================
              TAB 3: 적용 현황
             ========================================================= */}
          {activeTab === 'summary' && (
            <div className="space-y-5">
              {/* Global Rule Summary */}
              <div className="cd-subtle rounded-xl p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-sm sm:text-base">전체 기본 설정</h3>
                  <button
                    type="button"
                    onClick={() => {
                      setScope('global');
                      setActiveTab('rules');
                    }}
                    className="cd-btn-secondary min-h-[34px] px-3 rounded-lg text-xs font-bold cursor-pointer"
                  >
                    수정하기
                  </button>
                </div>
                <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                  선택지 <strong>{teacherConfig.globalRule.choiceCount}지선다형</strong> · 문제 수{' '}
                  <strong>{teacherConfig.globalRule.questionCount}문항</strong> · 선택지 순서{' '}
                  <strong>
                    {teacherConfig.globalRule.optionOrder === 'random' ? '무작위' : '기본 순서'}
                  </strong>{' '}
                  · 선택 유형 <strong>{teacherConfig.globalRule.enabledTypes.length}개</strong>
                </p>
              </div>

              {/* Theme Overrides */}
              <div className="space-y-2">
                <h3 className="font-bold text-sm">
                  대주제별 개별 설정 ({customizedThemeIds.length})
                </h3>
                {customizedThemeIds.length === 0 ? (
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    개별 설정된 대주제가 없습니다. 모든 대주제가 전체 기본 설정을 따르고 있습니다.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {customizedThemeIds.map((tId) => {
                      const t = themes.find((item) => item.id === tId);
                      const r = teacherConfig.themeRules[tId];
                      return (
                        <div
                          key={tId}
                          className="cd-surface rounded-xl p-3 flex flex-wrap items-center justify-between gap-2"
                        >
                          <div className="text-xs sm:text-sm">
                            <strong>{t?.title || tId}</strong>
                            <span style={{ color: 'var(--text-secondary)' }}>
                              {' '}
                              · {r.choiceCount ? `${r.choiceCount}지선다` : '선택지 상속'} ·{' '}
                              {r.questionCount ? `${r.questionCount}문항` : '문항 수 상속'}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setScope('theme');
                                setSelectedThemeId(tId);
                                setActiveTab('rules');
                              }}
                              className="cd-btn-secondary min-h-[34px] px-2.5 rounded-lg text-xs font-bold cursor-pointer"
                            >
                              수정
                            </button>
                            <button
                              type="button"
                              onClick={() => onClearThemeRule(tId)}
                              className="cd-btn-secondary min-h-[34px] px-2.5 rounded-lg text-xs font-bold cursor-pointer"
                            >
                              해제
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Lesson Overrides & Edited Questions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h3 className="font-bold text-sm">
                    개별 콘텐츠 설정 ({customizedLessonIds.length})
                  </h3>
                  {customizedLessonIds.length === 0 ? (
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      개별 설정된 학습 콘텐츠가 없습니다.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {customizedLessonIds.map((cId) => {
                        const l = lessons.find((item) => item.contentId === cId);
                        return (
                          <div
                            key={cId}
                            className="cd-surface rounded-xl p-3 flex items-center justify-between gap-2 text-xs sm:text-sm"
                          >
                            <span className="font-bold">
                              {l ? `${l.themeName} ${l.lessonNumber}차시 · ${l.title}` : cId}
                            </span>
                            <button
                              type="button"
                              onClick={() => onClearLessonRule(cId)}
                              className="cd-btn-secondary min-h-[32px] px-2.5 rounded-lg text-xs font-bold cursor-pointer"
                            >
                              해제
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <h3 className="font-bold text-sm">
                    문제 직접 편집 콘텐츠 ({editedLessonIds.length})
                  </h3>
                  {editedLessonIds.length === 0 ? (
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      직접 편집된 학습 콘텐츠가 없습니다.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {editedLessonIds.map((cId) => {
                        const l = lessons.find((item) => item.contentId === cId);
                        return (
                          <div
                            key={cId}
                            className="cd-surface rounded-xl p-3 flex items-center justify-between gap-2 text-xs sm:text-sm"
                          >
                            <span className="font-bold">
                              {l ? `${l.themeName} ${l.lessonNumber}차시 · ${l.title}` : cId}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  if (l) setSelectedThemeId(l.themeId);
                                  setSelectedLessonId(cId);
                                  setActiveTab('editor');
                                }}
                                className="cd-btn-secondary min-h-[32px] px-2.5 rounded-lg text-xs font-bold cursor-pointer"
                              >
                                편집
                              </button>
                              <button
                                type="button"
                                onClick={() => onResetLessonEditedQuestions(cId)}
                                className="cd-btn-secondary min-h-[32px] px-2.5 rounded-lg text-xs font-bold cursor-pointer"
                              >
                                복원
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-6 py-3.5"
          style={{ borderTop: '1px solid var(--border)' }}
        >
          <div>
            {!confirmResetAll ? (
              <button
                type="button"
                onClick={() => setConfirmResetAll(true)}
                className="cd-btn-secondary min-h-[42px] px-3.5 rounded-lg font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                교사 맞춤 설정 전체 초기화
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-bold">
                  모든 교사 맞춤 설정과 편집 내용을 기본값으로 복원할까요?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onResetAllTeacherConfig();
                    setConfirmResetAll(false);
                  }}
                  className="cd-btn-primary min-h-[38px] px-3 rounded-lg text-xs font-bold cursor-pointer"
                >
                  초기화
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResetAll(false)}
                  className="cd-btn-secondary min-h-[38px] px-3 rounded-lg text-xs font-bold cursor-pointer"
                >
                  취소
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cd-btn-primary min-h-[44px] px-5 rounded-lg font-bold text-sm cursor-pointer"
          >
            적용하고 닫기
          </button>
        </div>
      </div>
    </div>
  );
};
