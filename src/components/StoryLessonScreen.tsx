import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardEdit,
  Columns2,
  ExternalLink,
  Eye,
  Film,
  HelpCircle,
  Home,
  Printer,
  RotateCcw,
  Settings2,
  SkipForward,
  Sliders,
} from 'lucide-react';
import {
  LessonProgressRecord,
  QuestionAnswerRecord,
  TeacherCustomConfigStore,
  TeacherSettings,
} from '../types/literacy';
import { StoryContent } from '../types/story';
import { storyToLessonContent } from '../data/stories';
import { resolveLessonQuestionsWithConfig } from '../utils/questionResolver';
import { speechManager } from '../utils/speech';
import { playFeedbackSound } from '../utils/sound';
import { parseYouTubeInput } from '../utils/youtube';
import { ReadingPage, getSentenceSpeechText } from './ReadingPage';
import { QuestionPage } from './QuestionPage';
import { StoryArtwork } from './StoryArtwork';

export type StoryStep = 1 | 2 | 3 | 4;

interface StoryLessonScreenProps {
  story: StoryContent;
  totalStories: number;
  hasPrevStory: boolean;
  hasNextStory: boolean;
  settings: TeacherSettings;
  teacherConfig: TeacherCustomConfigStore;
  lessonProgress?: LessonProgressRecord;
  onSaveAnswer: (contentId: string, answer: Omit<QuestionAnswerRecord, 'updatedAt'>) => void;
  onMarkCompleted: (contentId: string) => void;
  onResetLessonSession: (contentId: string) => void;
  onGoHome: () => void;
  onBackToHall: () => void;
  onPrevStory: () => void;
  onNextStory: () => void;
  onOpenContrast: () => void;
  onOpenSettings: () => void;
  onOpenTeacherConfig: () => void;
  onOpenStoryManager: () => void;
  onOpenPrint: () => void;
}

const STEP_ITEMS: { step: StoryStep; label: string; shortLabel: string }[] = [
  { step: 1, label: 'STEP 1. 이야기 보기', shortLabel: '1. 보기' },
  { step: 2, label: 'STEP 2. 이야기 읽기', shortLabel: '2. 읽기' },
  { step: 3, label: 'STEP 3. 이야기 이해하기', shortLabel: '3. 이해' },
  { step: 4, label: 'STEP 4. 이야기 활동지', shortLabel: '4. 활동지' },
];

export const StoryLessonScreen: React.FC<StoryLessonScreenProps> = ({
  story,
  totalStories,
  hasPrevStory,
  hasNextStory,
  settings,
  teacherConfig,
  lessonProgress,
  onSaveAnswer,
  onMarkCompleted,
  onResetLessonSession,
  onGoHome,
  onBackToHall,
  onPrevStory,
  onNextStory,
  onOpenContrast,
  onOpenSettings,
  onOpenTeacherConfig,
  onOpenStoryManager,
  onOpenPrint,
}) => {
  const [step, setStep] = useState<StoryStep>(1);
  const [spreadMode, setSpreadMode] = useState<boolean>(false);
  const [singleSentenceIdx, setSingleSentenceIdx] = useState<number>(0);
  const [activeSpokenId, setActiveSpokenId] = useState<string | null>(null);
  const [hintSentenceId, setHintSentenceId] = useState<string | null>(null);
  const [isReadingPassage, setIsReadingPassage] = useState<boolean>(false);
  const [isReadingQuestions, setIsReadingQuestions] = useState<boolean>(false);
  const [activeQuestionIdx, setActiveQuestionIdx] = useState<number>(0);
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);
  const [justCompleted, setJustCompleted] = useState<boolean>(false);
  const [videoPlaybackError, setVideoPlaybackError] = useState<boolean>(false);

  const hintTimerRef = useRef<number | null>(null);

  const lesson = useMemo(() => storyToLessonContent(story), [story]);
  const parsedVideo = useMemo(() => parseYouTubeInput(story.youtubeUrl), [story.youtubeUrl]);
  const isVideoEnabled = story.videoEnabled !== false;
  const hasValidVideo =
    isVideoEnabled && !parsedVideo.isEmpty && parsedVideo.valid && Boolean(parsedVideo.embedUrl);

  const resolvedResult = useMemo(
    () => resolveLessonQuestionsWithConfig(lesson, settings, teacherConfig),
    [lesson, settings, teacherConfig]
  );
  const questions = resolvedResult.questions;

  const allSentences = useMemo(
    () => lesson.paragraphs.flatMap((p) => p.sentences),
    [lesson.paragraphs]
  );

  // Reset per-story UI state cleanly when switching stories
  useEffect(() => {
    speechManager.stop();
    setStep(1);
    setSpreadMode(false);
    setSingleSentenceIdx(0);
    setActiveSpokenId(null);
    setHintSentenceId(null);
    setIsReadingPassage(false);
    setIsReadingQuestions(false);
    setActiveQuestionIdx(0);
    setActiveQuestionId(questions[0]?.id || null);
    setJustCompleted(false);
    setVideoPlaybackError(typeof navigator !== 'undefined' && navigator.onLine === false);
    return () => {
      speechManager.stop();
      if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    };
  }, [story.contentId, story.youtubeUrl, isVideoEnabled]);

  const answeredCount = questions.filter((q) => lessonProgress?.answers?.[q.id]?.answered).length;
  const allAnswered = questions.length > 0 && answeredCount === questions.length;

  const handleStepChange = (nextStep: StoryStep) => {
    speechManager.stop();
    setIsReadingPassage(false);
    setIsReadingQuestions(false);
    setActiveSpokenId(null);
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleReadPassage = () => {
    if (isReadingPassage) {
      speechManager.stop();
      setIsReadingPassage(false);
      setActiveSpokenId(null);
      return;
    }
    setIsReadingQuestions(false);
    setIsReadingPassage(true);
    const items = allSentences.map((s) => ({
      id: s.id,
      text: getSentenceSpeechText(s),
    }));
    speechManager.speakSequence(items, settings.speechRate, {
      onItemChange: (id) => setActiveSpokenId(id),
      onStateChange: (state) => {
        if (state === 'idle') {
          setIsReadingPassage(false);
          setActiveSpokenId(null);
        }
      },
    });
  };

  const handleToggleReadQuestions = () => {
    if (isReadingQuestions) {
      speechManager.stop();
      setIsReadingQuestions(false);
      return;
    }
    setIsReadingPassage(false);
    setActiveSpokenId(null);
    setIsReadingQuestions(true);
    const items = questions.map((q, idx) => {
      const promptText = settings.questionStyle === 'simple' ? q.simplePrompt : q.prompt;
      const optText =
        q.options && q.options.length > 0
          ? q.options.map((o, i) => `${i + 1}번 ${o.label}`).join('. ')
          : '';
      return {
        id: q.id,
        text: `${idx + 1}번 문제. ${promptText}. ${optText}`,
      };
    });
    speechManager.speakSequence(items, settings.speechRate, {
      onItemChange: (id) => {
        if (id) setActiveQuestionId(id);
      },
      onStateChange: (state) => {
        if (state === 'idle') {
          setIsReadingQuestions(false);
        }
      },
    });
  };

  const handleSpeakSingle = (text: string, itemId: string) => {
    setIsReadingPassage(false);
    setIsReadingQuestions(false);
    setActiveSpokenId(itemId);
    speechManager.speakSingle(text, settings.speechRate, itemId, {
      onItemChange: (id) => setActiveSpokenId(id),
      onStateChange: (state) => {
        if (state === 'idle') {
          setActiveSpokenId(null);
        }
      },
    });
  };

  const handleHighlightEvidence = (sentenceId: string) => {
    setHintSentenceId(sentenceId);
    if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    hintTimerRef.current = window.setTimeout(() => {
      setHintSentenceId(null);
    }, 5000);
  };

  const handleCompleteLesson = () => {
    onMarkCompleted(story.contentId);
    setJustCompleted(true);
    playFeedbackSound('complete', settings.enableSoundEffects);
  };

  const handleRestartStory = () => {
    speechManager.stop();
    onResetLessonSession(story.contentId);
    setJustCompleted(false);
    setActiveQuestionIdx(0);
    setHintSentenceId(null);
  };

  const highlightedSentence = hintSentenceId
    ? allSentences.find((s) => s.id === hintSentenceId)
    : undefined;

  const numLabel = String(story.storyNumber).padStart(2, '0');

  return (
    <div className="max-w-7xl mx-auto space-y-4">
      {/* Slim Single-Row Story Workbook Header */}
      <header
        className="cd-surface rounded-2xl px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2"
        aria-label="이야기 보따리 학습 상단 메뉴"
      >
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onGoHome}
            className="cd-btn-ghost min-h-[40px] px-2.5 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
            aria-label="천천히 문해력 메인 홈으로 이동"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">홈</span>
          </button>

          <button
            type="button"
            onClick={onBackToHall}
            className="cd-btn-secondary min-h-[40px] px-3 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>전래동화편</span>
          </button>

          <div className="min-w-0">
            <div className="text-xs font-bold truncate" style={{ color: 'var(--highlight-color)' }}>
              전래동화편 · {numLabel}/{String(totalStories).padStart(2, '0')}
            </div>
            <h1 className="text-sm sm:text-base font-bold truncate">{story.title}</h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(step === 2 || step === 3) && hasValidVideo && (
            <button
              type="button"
              onClick={() => handleStepChange(1)}
              className="cd-btn-secondary min-h-[40px] px-2.5 sm:px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Film className="w-4 h-4" aria-hidden="true" />
              <span>영상 다시 보기</span>
            </button>
          )}

          {(step === 2 || step === 3) && (
            <button
              type="button"
              aria-pressed={spreadMode}
              onClick={() => setSpreadMode((prev) => !prev)}
              className={`hidden lg:inline-flex min-h-[40px] px-3 rounded-lg text-xs font-bold items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                spreadMode ? 'cd-btn-primary' : 'cd-btn-secondary'
              }`}
            >
              <Columns2 className="w-4 h-4" aria-hidden="true" />
              <span>{spreadMode ? '단계별 보기' : '읽기·문제 펼쳐 보기'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenTeacherConfig}
            className="cd-btn-secondary min-h-[40px] px-2.5 sm:px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            aria-label="맞춤 문제 설정"
          >
            <ClipboardEdit className="w-4 h-4" aria-hidden="true" />
            <span className="hidden md:inline">문제 설정</span>
          </button>

          <button
            type="button"
            onClick={onOpenStoryManager}
            className="cd-btn-secondary min-h-[40px] px-2.5 sm:px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            aria-label="영상 및 동화 내용 편집"
          >
            <Settings2 className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">영상·편집</span>
          </button>

          <button
            type="button"
            onClick={onOpenContrast}
            className="cd-btn-secondary min-h-[40px] px-2.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
            aria-label="화면 대비 설정"
          >
            <Eye className="w-4 h-4" aria-hidden="true" />
            <span className="hidden md:inline">대비</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="cd-btn-secondary min-h-[40px] px-2.5 sm:px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Sliders className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">학습 설정</span>
          </button>

          <button
            type="button"
            onClick={onOpenPrint}
            className="cd-btn-primary min-h-[40px] px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>A4 인쇄</span>
          </button>
        </div>
      </header>

      {/* 4-Step Learning Navigator */}
      <nav
        aria-label="이야기 학습 4단계 이동"
        className="grid grid-cols-2 md:grid-cols-4 gap-2"
      >
        {STEP_ITEMS.map((item) => {
          const isCurrent = step === item.step;
          return (
            <button
              key={item.step}
              type="button"
              aria-current={isCurrent ? 'step' : undefined}
              onClick={() => handleStepChange(item.step)}
              className={`min-h-[46px] px-3 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                isCurrent ? 'cd-btn-primary' : 'cd-btn-secondary'
              }`}
            >
              <span className="hidden sm:inline">{item.label}</span>
              <span className="sm:hidden">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* =========================================================
          STEP 1. 이야기 보기 (YouTube Embed / Safe Unregistered State)
         ========================================================= */}
      {step === 1 && (
        <section
          aria-labelledby="step1-heading"
          className="cd-page rounded-2xl p-5 sm:p-8 max-w-4xl mx-auto space-y-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs sm:text-sm font-bold" style={{ color: 'var(--highlight-color)' }}>
                STEP 1 · 이야기 보기
              </div>
              <h2 id="step1-heading" className="text-2xl sm:text-3xl font-bold">
                {story.title}
              </h2>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                {story.subtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleStepChange(2)}
              className="cd-btn-secondary min-h-[42px] px-3.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <SkipForward className="w-4 h-4" aria-hidden="true" />
              <span>영상 건너뛰고 읽기</span>
            </button>
          </div>

          {hasValidVideo && parsedVideo.embedUrl && parsedVideo.watchUrl ? (
            <div className="space-y-4">
              {!videoPlaybackError ? (
                <div
                  className="w-full aspect-video rounded-xl overflow-hidden bg-black"
                  style={{ border: '1px solid var(--border)' }}
                >
                  <iframe
                    key={parsedVideo.embedUrl}
                    title={`${story.title} 동화 영상`}
                    src={parsedVideo.embedUrl}
                    className="w-full h-full border-0"
                    allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                    onError={() => setVideoPlaybackError(true)}
                  />
                </div>
              ) : (
                <div
                  className="rounded-2xl p-6 sm:p-8 text-center space-y-4"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    border: '1.5px solid var(--border-strong)',
                  }}
                  role="alert"
                >
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full mx-auto" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border)' }}>
                    <AlertCircle className="w-6 h-6" style={{ color: 'var(--highlight-color)' }} aria-hidden="true" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-lg sm:text-xl font-bold">
                      앱에서 영상을 재생할 수 없어요. 유튜브에서 이야기를 볼 수 있어요.
                    </h3>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      외부 삽입 제한이나 네트워크 상태에 따라 앱 내 재생이 어려울 수 있습니다.
                      유튜브에서 보거나, 아래 버튼으로 바로 이야기 읽기와 문제 풀기를 진행할 수 있습니다.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                    <a
                      href={parsedVideo.watchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cd-btn-primary min-h-[44px] px-4 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                      <span>유튜브에서 보기</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleStepChange(2)}
                      className="cd-btn-secondary min-h-[44px] px-4 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4" aria-hidden="true" />
                      <span>이야기 읽으러 가기</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setVideoPlaybackError(false)}
                      className="cd-btn-secondary min-h-[44px] px-3.5 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" aria-hidden="true" />
                      <span>다시 시도</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Primary Action Row Directly Below Video Player */}
              <div className="flex flex-wrap items-center justify-center sm:justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleStepChange(2)}
                    className="cd-btn-primary min-h-[46px] px-5 rounded-xl text-sm sm:text-base font-bold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4" aria-hidden="true" />
                    <span>이야기 읽으러 가기</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <a
                    href={parsedVideo.watchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cd-btn-secondary min-h-[46px] px-4 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    <span>유튜브에서 보기</span>
                  </a>
                </div>

                {!videoPlaybackError && (
                  <button
                    type="button"
                    onClick={() => setVideoPlaybackError(true)}
                    className="text-xs font-semibold underline cursor-pointer"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    영상이 재생되지 않나요?
                  </button>
                )}
              </div>

              <div
                className="rounded-xl px-4 py-3 text-xs sm:text-sm leading-relaxed"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-secondary)',
                }}
              >
                개인정보 보호 강화 모드로 연결되며 자동 재생되지 않습니다. 영상을 끝까지 보지 않아도
                ‘이야기 읽으러 가기’로 바로 독해 학습을 시작할 수 있습니다.
              </div>
            </div>
          ) : (
            <div
              className="rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center gap-6"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                border: '1px solid var(--border)',
              }}
            >
              <div
                className="w-full md:w-64 aspect-[4/3] rounded-xl overflow-hidden shrink-0"
                style={{ border: '1px solid var(--border)' }}
              >
                <StoryArtwork
                  src={story.illustrationPath}
                  alt={story.illustrationAlt}
                  className="w-full h-full"
                  onUploadClick={onOpenStoryManager}
                />
              </div>

              <div className="space-y-3 text-center md:text-left flex-1">
                <div
                  className="inline-flex items-center gap-1.5 text-sm font-bold"
                  style={{ color: 'var(--highlight-color)' }}
                >
                  <Film className="w-4 h-4" aria-hidden="true" />
                  <span>{!isVideoEnabled ? '영상 사용 안 함' : '영상 등록 전'}</span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold">
                  {!isVideoEnabled
                    ? '교사 설정으로 동화 영상이 숨겨져 있습니다'
                    : '아직 연결된 동화 영상이 없습니다'}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {!isVideoEnabled
                    ? '교사 영상·콘텐츠 관리에서 영상 사용 여부를 켜거나 기본 영상으로 복원할 수 있습니다. 지금 바로 이야기 읽기와 문제 풀기를 시작해 보세요.'
                    : '선생님이 유튜브 동화 링크를 등록하면 이 화면에서 바로 시청할 수 있어요. 영상이 없어도 바로 이야기 읽기와 문제 풀기를 진행할 수 있습니다.'}
                </p>

                <div className="pt-1 flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleStepChange(2)}
                    className="cd-btn-primary min-h-[44px] px-4 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4" aria-hidden="true" />
                    <span>이야기 읽으러 가기</span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenStoryManager}
                    className="cd-btn-secondary min-h-[44px] px-4 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <Settings2 className="w-4 h-4" aria-hidden="true" />
                    <span>교사 영상 관리</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Step 1 Footer Actions */}
          <div
            className="pt-4 flex flex-wrap items-center justify-between gap-3"
            style={{ borderTop: '1px solid var(--border)' }}
          >
            <div className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
              핵심 어휘 미리 보기: {story.coreVocabulary.join(' · ')}
            </div>

            <button
              type="button"
              onClick={() => handleStepChange(2)}
              className="cd-btn-primary min-h-[46px] px-5 rounded-xl text-sm sm:text-base font-bold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <span>STEP 2. 이야기 읽기로 이동</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {/* =========================================================
          SPREAD MODE (Desktop optional side-by-side Reading + Questions)
         ========================================================= */}
      {(step === 2 || step === 3) && spreadMode && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
          <ReadingPage
            lesson={lesson}
            settings={settings}
            scaleFactor={0.92}
            compact
            isReadingPassage={isReadingPassage}
            activeSpokenId={activeSpokenId}
            hintSentenceId={hintSentenceId}
            singleSentenceIdx={singleSentenceIdx}
            onChangeSingleSentenceIdx={setSingleSentenceIdx}
            onToggleReadPassage={handleToggleReadPassage}
            onSpeakSingle={handleSpeakSingle}
          />
          <QuestionPage
            lessonId={lesson.contentId}
            questions={questions}
            settings={settings}
            scaleFactor={0.92}
            compact
            answers={lessonProgress?.answers}
            activeQuestionId={activeQuestionId}
            activeQuestionIdx={activeQuestionIdx}
            isReadingQuestions={isReadingQuestions}
            allAnswered={allAnswered}
            shortfallMessage={resolvedResult.shortfallMessage}
            onOpenTeacherConfig={onOpenTeacherConfig}
            onActivateQuestion={setActiveQuestionId}
            onChangeQuestionIdx={setActiveQuestionIdx}
            onToggleReadQuestions={handleToggleReadQuestions}
            onSpeakSingle={handleSpeakSingle}
            onHighlightEvidence={handleHighlightEvidence}
            onRecordAnswer={(rec) => onSaveAnswer(story.contentId, rec)}
            onCompleteLesson={handleCompleteLesson}
          />
        </div>
      )}

      {/* =========================================================
          STEP 2. 이야기 읽기 (Single Focused Reading Page)
         ========================================================= */}
      {step === 2 && !spreadMode && (
        <div className="max-w-3xl mx-auto space-y-4">
          <ReadingPage
            lesson={lesson}
            settings={settings}
            scaleFactor={1}
            compact={false}
            isReadingPassage={isReadingPassage}
            activeSpokenId={activeSpokenId}
            hintSentenceId={hintSentenceId}
            singleSentenceIdx={singleSentenceIdx}
            onChangeSingleSentenceIdx={setSingleSentenceIdx}
            onToggleReadPassage={handleToggleReadPassage}
            onSpeakSingle={handleSpeakSingle}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => handleStepChange(1)}
              className="cd-btn-secondary min-h-[46px] px-4 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Film className="w-4 h-4" aria-hidden="true" />
              <span>{hasValidVideo ? '영상 다시 보기' : 'STEP 1. 이야기 보기'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleStepChange(3)}
              className="cd-btn-primary min-h-[46px] px-5 rounded-xl text-sm sm:text-base font-bold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <span>STEP 3. 이야기 이해하기 ({questions.length}문항)</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* =========================================================
          STEP 3. 이야기 이해하기 (Reading Questions + Red Pencil Grading)
         ========================================================= */}
      {step === 3 && !spreadMode && (
        <div className="max-w-3xl mx-auto space-y-4">
          {/* Evidence sentence callout when student clicks "힌트 보기" in single-page Step 3 */}
          {highlightedSentence && (
            <div
              className="rounded-xl p-4 space-y-1"
              style={{
                backgroundColor: 'var(--sentence-active-bg)',
                border: '1.5px solid var(--sentence-active-border)',
              }}
              role="status"
            >
              <div className="text-xs font-bold inline-flex items-center gap-1.5" style={{ color: 'var(--highlight-color)' }}>
                <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                이야기 속 근거 문장
              </div>
              <p className="text-sm sm:text-base font-medium leading-relaxed">
                “{highlightedSentence.text}”
              </p>
            </div>
          )}

          <QuestionPage
            lessonId={lesson.contentId}
            questions={questions}
            settings={settings}
            scaleFactor={1}
            compact={false}
            answers={lessonProgress?.answers}
            activeQuestionId={activeQuestionId}
            activeQuestionIdx={activeQuestionIdx}
            isReadingQuestions={isReadingQuestions}
            allAnswered={allAnswered}
            shortfallMessage={resolvedResult.shortfallMessage}
            onOpenTeacherConfig={onOpenTeacherConfig}
            onActivateQuestion={setActiveQuestionId}
            onChangeQuestionIdx={setActiveQuestionIdx}
            onToggleReadQuestions={handleToggleReadQuestions}
            onSpeakSingle={handleSpeakSingle}
            onHighlightEvidence={handleHighlightEvidence}
            onRecordAnswer={(rec) => onSaveAnswer(story.contentId, rec)}
            onCompleteLesson={handleCompleteLesson}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              {hasValidVideo && (
                <button
                  type="button"
                  onClick={() => handleStepChange(1)}
                  className="cd-btn-secondary min-h-[46px] px-3.5 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Film className="w-4 h-4" aria-hidden="true" />
                  <span>영상 다시 보기</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => handleStepChange(2)}
                className="cd-btn-secondary min-h-[46px] px-4 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>이야기 다시 읽기</span>
              </button>
              <button
                type="button"
                onClick={handleRestartStory}
                className="cd-btn-secondary min-h-[46px] px-3.5 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>다시 풀기</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleStepChange(4)}
              className="cd-btn-primary min-h-[46px] px-5 rounded-xl text-sm sm:text-base font-bold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <span>STEP 4. 이야기 활동지</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Completion Celebration Banner (shown after finishing STEP 3 in either view) */}
      {(justCompleted || lessonProgress?.completed) && (step === 2 || step === 3) && (
        <div
          className="cd-page rounded-2xl p-4 sm:p-5 max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3"
          style={{ borderWidth: '2px', borderColor: 'var(--accent)' }}
          role="status"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-6 h-6 shrink-0" style={{ color: 'var(--accent)' }} aria-hidden="true" />
            <div>
              <div className="text-sm sm:text-base font-bold">
                ‘{story.title}’ 독해 학습을 멋지게 마쳤어요!
              </div>
              <div className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                A4 이야기 활동지를 인쇄하거나 다음 전래동화로 이어서 학습할 수 있습니다.
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleStepChange(4)}
              className="cd-btn-secondary min-h-[42px] px-3.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              <span>A4 활동지 보기</span>
            </button>
            {hasNextStory && (
              <button
                type="button"
                onClick={onNextStory}
                className="cd-btn-primary min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <span>다음 동화</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* =========================================================
          STEP 4. 이야기 활동지 (A4 2-Page Worksheet Launcher)
         ========================================================= */}
      {step === 4 && (
        <section
          aria-labelledby="step4-heading"
          className="cd-page rounded-2xl p-6 sm:p-8 max-w-4xl mx-auto space-y-6"
        >
          <div className="space-y-1.5">
            <div className="text-xs sm:text-sm font-bold" style={{ color: 'var(--highlight-color)' }}>
              STEP 4 · 이야기 활동지
            </div>
            <h2 id="step4-heading" className="text-2xl sm:text-3xl font-bold">
              ‘{story.title}’ A4 2페이지 인쇄 학습지
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              독해 기초편과 동일한 A4 세로 2페이지 구성으로 출력되며, 영상 플레이어는 인쇄되지 않습니다.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              className="rounded-xl p-5 space-y-2"
              style={{ backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border)' }}
            >
              <div className="text-xs font-bold" style={{ color: 'var(--highlight-color)' }}>
                1페이지 · 이야기 읽기 학습지
              </div>
              <ul className="text-sm space-y-1.5" style={{ color: 'var(--text-primary)' }}>
                <li>· 동화 제목과 날짜·이름 칸</li>
                <li>· 대표 삽화 (포함/제외 선택 가능)</li>
                <li>· 재구성된 전래동화 본문</li>
                <li>· 핵심 어휘 3개와 쉬운 뜻풀이 ({story.coreVocabulary.join(', ')})</li>
                {hasValidVideo && (
                  <li style={{ color: 'var(--accent)' }}>
                    · 선택 옵션: 등록된 동화 영상 바로가기 QR코드
                  </li>
                )}
              </ul>
            </div>

            <div
              className="rounded-xl p-5 space-y-2"
              style={{ backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border)' }}
            >
              <div className="text-xs font-bold" style={{ color: 'var(--highlight-color)' }}>
                2페이지 · 이야기 이해하기 문제지
              </div>
              <ul className="text-sm space-y-1.5" style={{ color: 'var(--text-primary)' }}>
                <li>· 독해 문제 {questions.length}문항</li>
                <li>· 교사 맞춤 선택지 수({resolvedResult.effectiveRule.choiceCount}지선다) 자동 반영</li>
                <li>· 컬러 / 흑백 인쇄 및 확대 인쇄 지원</li>
                <li>· 교사용 정답지 별도 포함 선택 가능</li>
              </ul>
            </div>
          </div>

          <div
            className="rounded-xl p-4 text-xs sm:text-sm"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border)',
              color: 'var(--text-secondary)',
            }}
          >
            {hasValidVideo ? (
              <p>
                이 동화에는 유튜브 영상이 등록되어 있습니다. 인쇄 미리보기 창에서{' '}
                <strong>‘영상 QR코드 포함/제외’</strong>를 자유롭게 선택할 수 있습니다.
              </p>
            ) : (
              <p>
                현재 동화 영상이 등록되지 않은 상태입니다. 영상 없이도 깔끔한 A4 읽기·문제 학습지를
                바로 인쇄할 수 있으며, 필요 시 교사 관리에서 유튜브 링크를 추가하면 QR코드 인쇄 옵션이
                활성화됩니다.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => handleStepChange(3)}
              className="cd-btn-secondary min-h-[46px] px-4 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>STEP 3. 문제로 돌아가기</span>
            </button>

            <button
              type="button"
              onClick={onOpenPrint}
              className="cd-btn-primary min-h-[48px] px-6 rounded-xl text-base font-bold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-5 h-5" aria-hidden="true" />
              <span>A4 활동지 미리보기 · 인쇄하기</span>
            </button>
          </div>
        </section>
      )}

      {/* Bottom Prev / Next Folktale Footer Navigation */}
      <footer
        className="pt-3 flex items-center justify-between gap-3"
        style={{ borderTop: '1px solid var(--border)' }}
      >
        <button
          type="button"
          onClick={onPrevStory}
          disabled={!hasPrevStory}
          className="cd-btn-secondary min-h-[42px] px-3.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>이전 동화</span>
        </button>

        <span className="text-xs sm:text-sm font-semibold tabular-nums" style={{ color: 'var(--text-muted)' }}>
          {story.storyNumber} / {totalStories}편
        </span>

        <button
          type="button"
          onClick={onNextStory}
          disabled={!hasNextStory}
          className="cd-btn-secondary min-h-[42px] px-3.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span>다음 동화</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </footer>
    </div>
  );
};
