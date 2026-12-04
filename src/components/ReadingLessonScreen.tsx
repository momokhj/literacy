import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ClipboardEdit,
  Eye,
  Home,
  Maximize2,
  Printer,
  Sliders,
} from 'lucide-react';
import {
  LessonContent,
  LessonProgressRecord,
  QuestionAnswerRecord,
  TeacherCustomConfigStore,
  TeacherSettings,
} from '../types/literacy';
import { resolveLessonQuestionsWithConfig } from '../utils/questionResolver';
import { speechManager } from '../utils/speech';
import { playFeedbackSound } from '../utils/sound';
import { ReadingPage } from './ReadingPage';
import { QuestionPage } from './QuestionPage';
import { CompletionView } from './CompletionView';

interface ReadingLessonScreenProps {
  lesson: LessonContent;
  totalLessonsInTheme: number;
  hasPrevLesson: boolean;
  hasNextLesson: boolean;
  settings: TeacherSettings;
  teacherConfig: TeacherCustomConfigStore;
  lessonProgress?: LessonProgressRecord;
  onSaveAnswer: (contentId: string, record: Omit<QuestionAnswerRecord, 'updatedAt'>) => void;
  onMarkCompleted: (contentId: string) => void;
  onResetLessonSession: (contentId: string) => void;
  onGoHome: () => void;
  onBackToTheme?: () => void;
  onPrevLesson: () => void;
  onNextLesson: () => void;
  onOpenContrast: () => void;
  onOpenSettings: () => void;
  onOpenTeacherConfig: () => void;
  onOpenPrint: () => void;
}

export const ReadingLessonScreen: React.FC<ReadingLessonScreenProps> = ({
  lesson,
  totalLessonsInTheme,
  hasPrevLesson,
  hasNextLesson,
  settings,
  teacherConfig,
  lessonProgress,
  onSaveAnswer,
  onMarkCompleted,
  onResetLessonSession,
  onGoHome,
  onBackToTheme,
  onPrevLesson,
  onNextLesson,
  onOpenContrast,
  onOpenSettings,
  onOpenTeacherConfig,
  onOpenPrint,
}) => {
  const [viewMode, setViewMode] = useState<'spread' | 'zoom'>('spread');
  const [mobilePage, setMobilePage] = useState<'reading' | 'questions'>('reading');
  const [speechChannel, setSpeechChannel] = useState<'none' | 'passage' | 'questions' | 'single'>(
    'none'
  );
  const [activeSpokenId, setActiveSpokenId] = useState<string | null>(null);
  const [hintSentenceId, setHintSentenceId] = useState<string | null>(null);
  const [singleSentenceIdx, setSingleSentenceIdx] = useState(0);
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [showCompletion, setShowCompletion] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);

  const completionMarkedRef = useRef(false);

  const allSentences = useMemo(
    () => lesson.paragraphs.flatMap((p) => p.sentences),
    [lesson.paragraphs]
  );

  const resolvedQuestions = useMemo(
    () => resolveLessonQuestionsWithConfig(lesson, settings, teacherConfig),
    [lesson, settings, teacherConfig]
  );
  const activeQuestions = resolvedQuestions.questions;

  useEffect(() => {
    speechManager.stop();
    setSpeechChannel('none');
    setActiveSpokenId(null);
    setHintSentenceId(null);
    setSingleSentenceIdx(0);
    setActiveQuestionId(activeQuestions[0]?.id || null);
    setActiveQuestionIdx(0);
    setShowCompletion(false);
    setMobilePage('reading');
    setSpeechError(null);
    completionMarkedRef.current = false;

    return () => {
      speechManager.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.contentId]);

  useEffect(() => {
    if (activeQuestionIdx >= activeQuestions.length) {
      setActiveQuestionIdx(Math.max(0, activeQuestions.length - 1));
    }
  }, [activeQuestions.length, activeQuestionIdx]);

  const answeredCount = activeQuestions.filter(
    (q) => lessonProgress?.answers?.[q.id]?.answered
  ).length;
  const allAnswered = activeQuestions.length > 0 && answeredCount >= activeQuestions.length;

  useEffect(() => {
    if (allAnswered && !completionMarkedRef.current) {
      completionMarkedRef.current = true;
      onMarkCompleted(lesson.contentId);
      playFeedbackSound('complete', settings.enableSoundEffects);
    }
  }, [allAnswered, lesson.contentId, onMarkCompleted, settings.enableSoundEffects]);

  const verifySpeechSupported = () => {
    if (!speechManager.isSupported()) {
      setSpeechError('이 브라우저에서는 한국어 음성 읽어주기를 지원하지 않습니다.');
      return false;
    }
    setSpeechError(null);
    return true;
  };

  const handleToggleReadPassage = () => {
    if (speechChannel === 'passage') {
      speechManager.stop();
      setSpeechChannel('none');
      return;
    }
    if (!verifySpeechSupported()) return;

    const items = allSentences.map((s) => ({
      id: s.id,
      text: s.speaker
        ? `${s.speaker}. ${s.text}`
        : s.label
          ? `${s.label}. ${s.text}`
          : s.stepNumber
            ? `${s.stepNumber}단계. ${s.text}`
            : s.text,
    }));
    setSpeechChannel('passage');
    speechManager.speakSequence(items, settings.speechRate, {
      onItemChange: (id) => {
        setActiveSpokenId(id);
        if (id && settings.readingMode === 'sentence') {
          const idx = allSentences.findIndex((s) => s.id === id);
          if (idx >= 0) setSingleSentenceIdx(idx);
        }
      },
      onStateChange: (state) => {
        if (state === 'idle') setSpeechChannel('none');
      },
    });
  };

  const handleToggleReadQuestions = () => {
    if (speechChannel === 'questions') {
      speechManager.stop();
      setSpeechChannel('none');
      return;
    }
    if (!verifySpeechSupported()) return;

    const items = activeQuestions.map((q, idx) => {
      const prompt = settings.questionStyle === 'simple' ? q.simplePrompt : q.prompt;
      const optionLabels =
        q.options && q.options.length > 0
          ? ' ' + q.options.map((o, oIdx) => `${oIdx + 1}번 ${o.label}`).join(', ')
          : '';
      return {
        id: `q-${q.id}`,
        text: `${idx + 1}번 문제. ${prompt}.${optionLabels}`,
      };
    });

    setSpeechChannel('questions');
    speechManager.speakSequence(items, settings.speechRate, {
      onItemChange: setActiveSpokenId,
      onStateChange: (state) => {
        if (state === 'idle') setSpeechChannel('none');
      },
    });
  };

  const handleSpeakSingle = (text: string, itemId: string) => {
    if (!verifySpeechSupported()) return;
    setSpeechChannel('single');
    speechManager.speakSingle(text, settings.speechRate, itemId, {
      onItemChange: setActiveSpokenId,
      onStateChange: (state) => {
        if (state === 'idle') setSpeechChannel('none');
      },
    });
  };

  const handleHighlightEvidence = (sentenceId: string) => {
    setHintSentenceId(sentenceId);
    if (settings.readingMode === 'sentence') {
      const idx = allSentences.findIndex((s) => s.id === sentenceId);
      if (idx >= 0) setSingleSentenceIdx(idx);
    }
  };

  const handleRetryLesson = () => {
    speechManager.stop();
    onResetLessonSession(lesson.contentId);
    completionMarkedRef.current = false;
    setShowCompletion(false);
    setActiveQuestionIdx(0);
    setHintSentenceId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (showCompletion) {
    return (
      <CompletionView
        lesson={lesson}
        hasNextLesson={hasNextLesson}
        onRetry={handleRetryLesson}
        onNextLesson={onNextLesson}
        onGoHome={onGoHome}
        onOpenPrint={onOpenPrint}
      />
    );
  }

  const isCompactSpread = viewMode === 'spread';
  const scaleFactor = isCompactSpread ? 0.72 : 1.0;

  return (
    <div className="space-y-3">
      {/* Slim Single-Row Workbook Top Bar */}
      <nav
        aria-label="학습 상단 메뉴"
        className="cd-surface rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2"
      >
        {/* Left: Home + Track + Prev / Current / Next */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onGoHome}
            className="cd-btn-ghost min-h-[42px] px-2.5 rounded-lg text-sm font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
            aria-label="천천히 문해력 메인 홈으로 이동"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">홈</span>
          </button>

          {onBackToTheme && (
            <button
              type="button"
              onClick={onBackToTheme}
              className="cd-btn-secondary min-h-[40px] px-2.5 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
              aria-label={`${lesson.themeName} 목록으로 돌아가기`}
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span>{lesson.themeName}</span>
            </button>
          )}

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onPrevLesson}
              disabled={!hasPrevLesson}
              className="cd-btn-secondary min-h-[42px] px-2.5 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-0.5 whitespace-nowrap disabled:opacity-35 cursor-pointer"
              aria-label="이전 학습"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">이전</span>
            </button>

            <span
              className="px-2 text-xs sm:text-sm font-bold tabular-nums whitespace-nowrap"
              aria-label={`현재 ${lesson.lessonNumber}차시, 전체 ${totalLessonsInTheme}차시`}
            >
              {String(lesson.lessonNumber).padStart(2, '0')} /{' '}
              {String(totalLessonsInTheme).padStart(2, '0')}
            </span>

            <button
              type="button"
              onClick={onNextLesson}
              disabled={!hasNextLesson}
              className="cd-btn-secondary min-h-[42px] px-2.5 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-0.5 whitespace-nowrap disabled:opacity-35 cursor-pointer"
              aria-label="다음 학습"
            >
              <span className="hidden sm:inline">다음</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Right: Spread/Zoom Toggle + Contrast + Print + Learning Settings */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setViewMode((m) => (m === 'spread' ? 'zoom' : 'spread'))}
            className="hidden lg:inline-flex cd-btn-secondary min-h-[42px] px-3 rounded-lg text-xs font-bold items-center gap-1.5 whitespace-nowrap cursor-pointer"
            aria-label={viewMode === 'spread' ? '확대 보기로 전환' : '책 전체 보기로 전환'}
          >
            {viewMode === 'spread' ? (
              <>
                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                확대 보기
              </>
            ) : (
              <>
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                책 전체 보기
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenContrast}
            className="cd-btn-secondary min-h-[42px] px-2.5 sm:px-3 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            aria-label="화면 대비 설정"
          >
            <Eye className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">화면 대비</span>
          </button>

          <button
            type="button"
            onClick={onOpenPrint}
            className="cd-btn-secondary min-h-[42px] px-2.5 sm:px-3 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            aria-label="A4 학습지 인쇄"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">인쇄</span>
          </button>

          <button
            type="button"
            onClick={onOpenTeacherConfig}
            className="cd-btn-secondary min-h-[42px] px-2.5 sm:px-3 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            aria-label="교사 맞춤 문제 설정 열기"
          >
            <ClipboardEdit className="w-4 h-4" aria-hidden="true" />
            <span className="hidden md:inline">교사 설정</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="cd-btn-primary min-h-[42px] px-3 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            aria-label="학습 설정 열기"
          >
            <Sliders className="w-4 h-4" aria-hidden="true" />
            <span>학습 설정</span>
          </button>
        </div>
      </nav>

      {/* Unsupported Speech Notice (Only shown if browser lacks Speech Synthesis) */}
      {speechError && (
        <div
          role="alert"
          className="cd-surface rounded-xl px-4 py-2.5 text-sm font-bold flex items-center gap-2"
          style={{ backgroundColor: 'var(--bg-yellow)' }}
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{speechError}</span>
        </div>
      )}

      {/* Mobile / Portrait Tablet Single-Page Switcher */}
      <div
        className="lg:hidden grid grid-cols-2 gap-2"
        role="tablist"
        aria-label="페이지 선택"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mobilePage === 'reading'}
          onClick={() => setMobilePage('reading')}
          className={`min-h-[46px] rounded-xl font-bold text-sm cursor-pointer ${
            mobilePage === 'reading' ? 'cd-btn-primary' : 'cd-btn-secondary'
          }`}
        >
          1. 읽기 페이지
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobilePage === 'questions'}
          onClick={() => setMobilePage('questions')}
          className={`min-h-[46px] rounded-xl font-bold text-sm cursor-pointer ${
            mobilePage === 'questions' ? 'cd-btn-primary' : 'cd-btn-secondary'
          }`}
        >
          2. 문제 페이지 ({answeredCount}/{activeQuestions.length})
        </button>
      </div>

      {/* 2-Page Open Book Spread (PC & Landscape Tablet) / Single Page (Mobile) */}
      <div
        className={`grid grid-cols-1 lg:grid-cols-2 items-stretch gap-0 lg:gap-1.5 mx-auto ${
          viewMode === 'spread' ? 'max-w-[1320px]' : 'max-w-[1440px]'
        }`}
      >
        {/* Left Page: 읽기 페이지 */}
        <div className={`${mobilePage === 'reading' ? 'block' : 'hidden'} lg:flex lg:flex-col`}>
          <div className="flex-1 flex flex-col [&>section]:flex-1 [&>section]:lg:rounded-l-2xl [&>section]:rounded-xl [&>section]:lg:rounded-r-sm">
            <ReadingPage
              lesson={lesson}
              settings={settings}
              scaleFactor={scaleFactor}
              compact={isCompactSpread}
              isReadingPassage={speechChannel === 'passage'}
              activeSpokenId={activeSpokenId}
              hintSentenceId={hintSentenceId}
              singleSentenceIdx={singleSentenceIdx}
              onChangeSingleSentenceIdx={setSingleSentenceIdx}
              onToggleReadPassage={handleToggleReadPassage}
              onSpeakSingle={handleSpeakSingle}
            />
          </div>
        </div>

        {/* Right Page: 문제 페이지 */}
        <div className={`${mobilePage === 'questions' ? 'block' : 'hidden'} lg:flex lg:flex-col`}>
          <div className="flex-1 flex flex-col [&>section]:flex-1 [&>section]:lg:rounded-r-2xl [&>section]:rounded-xl [&>section]:lg:rounded-l-sm">
            <QuestionPage
              lessonId={lesson.contentId}
              questions={activeQuestions}
              settings={settings}
              scaleFactor={scaleFactor}
              compact={isCompactSpread}
              answers={lessonProgress?.answers}
              activeQuestionId={activeQuestionId}
              activeQuestionIdx={activeQuestionIdx}
              isReadingQuestions={speechChannel === 'questions'}
              allAnswered={allAnswered}
              shortfallMessage={resolvedQuestions.shortfallMessage}
              onOpenTeacherConfig={onOpenTeacherConfig}
              onActivateQuestion={setActiveQuestionId}
              onChangeQuestionIdx={setActiveQuestionIdx}
              onToggleReadQuestions={handleToggleReadQuestions}
              onSpeakSingle={handleSpeakSingle}
              onHighlightEvidence={handleHighlightEvidence}
              onRecordAnswer={(record) => onSaveAnswer(lesson.contentId, record)}
              onCompleteLesson={() => {
                onMarkCompleted(lesson.contentId);
                setShowCompletion(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
