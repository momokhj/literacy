import { useCallback, useEffect, useMemo, useState } from 'react';
import { ClipboardEdit, Eye, Sliders } from 'lucide-react';
import { THEMES } from './data/themes';
import { ALL_LESSONS, getLessonById, getLessonsByTheme } from './data/lessons';
import { BASE_STORIES, STORY_CATEGORIES, storyToLessonContent } from './data/stories';
import { useAppStorage } from './hooks/useAppStorage';
import { useStoryStorage } from './hooks/useStoryStorage';
import { speechManager } from './utils/speech';
import { parseYouTubeInput } from './utils/youtube';
import { TeacherConfigScope, ThemeItem } from './types/literacy';
import { ChadokLogo } from './components/ChadokLogo';
import { HomeScreen } from './components/HomeScreen';
import { BasicHallScreen } from './components/BasicHallScreen';
import { ThemeLessonsScreen } from './components/ThemeLessonsScreen';
import { ReadingLessonScreen } from './components/ReadingLessonScreen';
import { StoryHallScreen } from './components/StoryHallScreen';
import { StoryLessonScreen } from './components/StoryLessonScreen';
import { StoryManagerModal } from './components/StoryManagerModal';
import { ContrastQuickModal } from './components/ContrastQuickModal';
import { TeacherSettingsModal } from './components/TeacherSettingsModal';
import { TeacherQuestionConfigModal } from './components/TeacherQuestionConfigModal';
import { ProgressModal } from './components/ProgressModal';
import { PrintWorksheetModal } from './components/PrintWorksheetModal';

type AppView =
  | { kind: 'home' }
  | { kind: 'basic-hall' }
  | { kind: 'theme'; themeId: string }
  | { kind: 'lesson'; contentId: string }
  | { kind: 'story-hall' }
  | { kind: 'story-lesson'; contentId: string };

interface TeacherConfigOpenTarget {
  scope: TeacherConfigScope;
  themeId?: string;
  lessonId?: string;
}

function viewToHash(view: AppView): string {
  switch (view.kind) {
    case 'home':
      return '#/';
    case 'basic-hall':
      return '#/basic';
    case 'theme':
      return `#/basic/theme/${encodeURIComponent(view.themeId)}`;
    case 'lesson':
      return `#/basic/lesson/${encodeURIComponent(view.contentId)}`;
    case 'story-hall':
      return '#/folktale';
    case 'story-lesson':
      return `#/folktale/${encodeURIComponent(view.contentId)}`;
  }
}

function hashToView(hash: string): AppView {
  const cleaned = hash.replace(/^#/, '').replace(/\/+$/, '') || '/';
  if (cleaned === '/' || cleaned === '') return { kind: 'home' };
  if (cleaned === '/basic') return { kind: 'basic-hall' };
  if (cleaned === '/folktale') return { kind: 'story-hall' };

  const themeMatch = cleaned.match(/^\/basic\/theme\/([^/]+)$/);
  if (themeMatch) {
    const themeId = decodeURIComponent(themeMatch[1]);
    if (THEMES.some((t) => t.id === themeId && t.active)) {
      return { kind: 'theme', themeId };
    }
    return { kind: 'basic-hall' };
  }

  const lessonMatch = cleaned.match(/^\/basic\/lesson\/([^/]+)$/);
  if (lessonMatch) {
    const contentId = decodeURIComponent(lessonMatch[1]);
    if (getLessonById(contentId)) {
      return { kind: 'lesson', contentId };
    }
    return { kind: 'basic-hall' };
  }

  const storyMatch = cleaned.match(/^\/folktale\/([^/]+)$/);
  if (storyMatch) {
    const contentId = decodeURIComponent(storyMatch[1]);
    if (BASE_STORIES.some((s) => s.contentId === contentId)) {
      return { kind: 'story-lesson', contentId };
    }
    return { kind: 'story-hall' };
  }

  return { kind: 'home' };
}

export default function App() {
  const {
    settings,
    progress,
    teacherConfig,
    updateSettings,
    resetSettings,
    updateGlobalTeacherRule,
    updateThemeTeacherRule,
    clearThemeTeacherRule,
    updateLessonTeacherRule,
    clearLessonTeacherRule,
    saveLessonEditedQuestions,
    resetLessonEditedQuestions,
    resetAllTeacherConfig,
    saveQuestionAnswer,
    markLessonCompleted,
    resetLessonSession,
    resetAllProgress,
  } = useAppStorage();

  const {
    storyStore,
    saveStoryOverride,
    resetStoryOverride,
    resetAllStoryOverrides,
    exportStoryOverridesJson,
    importStoryOverridesJson,
    getMergedStory,
  } = useStoryStorage();

  const [view, setView] = useState<AppView>(() =>
    typeof window !== 'undefined' ? hashToView(window.location.hash) : { kind: 'home' }
  );
  const [isContrastOpen, setIsContrastOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [teacherConfigTarget, setTeacherConfigTarget] =
    useState<TeacherConfigOpenTarget | null>(null);
  const [isProgressOpen, setIsProgressOpen] = useState(false);
  const [printTargetId, setPrintTargetId] = useState<string | null>(null);
  const [storyManagerTargetId, setStoryManagerTargetId] = useState<string | null>(null);
  const [isStoryManagerOpen, setIsStoryManagerOpen] = useState(false);

  // Sync browser Back / Forward navigation with view state
  useEffect(() => {
    const handlePopState = () => {
      speechManager.stop();
      setView(hashToView(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = useCallback((nextView: AppView) => {
    speechManager.stop();
    setView(nextView);
    const nextHash = viewToHash(nextView);
    if (typeof window !== 'undefined' && window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const mergedStories = useMemo(
    () => BASE_STORIES.map((base) => getMergedStory(base)),
    [getMergedStory]
  );

  const adaptedStoryLessons = useMemo(
    () => mergedStories.map((story) => storyToLessonContent(story)),
    [mergedStories]
  );

  const teacherConfigThemes = useMemo<ThemeItem[]>(
    () => [
      ...THEMES,
      {
        id: 'story-korean-folktale',
        order: 13,
        title: '전래동화편 · 이야기 보따리',
        description: '영상과 함께 읽는 한국 전래동화 12편',
        active: true,
        iconKey: 'korea',
        plannedLessonCount: mergedStories.length,
      },
    ],
    [mergedStories.length]
  );

  const teacherConfigLessons = useMemo(
    () => [...ALL_LESSONS, ...adaptedStoryLessons],
    [adaptedStoryLessons]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (printTargetId) setPrintTargetId(null);
        else if (isStoryManagerOpen) setIsStoryManagerOpen(false);
        else if (teacherConfigTarget) setTeacherConfigTarget(null);
        else if (isSettingsOpen) setIsSettingsOpen(false);
        else if (isContrastOpen) setIsContrastOpen(false);
        else if (isProgressOpen) setIsProgressOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    printTargetId,
    isStoryManagerOpen,
    teacherConfigTarget,
    isSettingsOpen,
    isContrastOpen,
    isProgressOpen,
  ]);

  const activeLesson = view.kind === 'lesson' ? getLessonById(view.contentId) : undefined;
  const activeTheme =
    view.kind === 'theme'
      ? THEMES.find((t) => t.id === view.themeId) || THEMES[0]
      : THEMES[0];
  const activeThemeLessons = useMemo(
    () => getLessonsByTheme(activeLesson ? activeLesson.themeId : activeTheme.id),
    [activeLesson, activeTheme.id]
  );

  const activeStory =
    view.kind === 'story-lesson'
      ? mergedStories.find((s) => s.contentId === view.contentId)
      : undefined;
  const activeStoryIndex = activeStory
    ? mergedStories.findIndex((s) => s.contentId === activeStory.contentId)
    : -1;

  // Print target can be either a Basic Reading lesson OR a Folktale story
  const printPayload = useMemo(() => {
    if (!printTargetId) return null;
    const basicLesson = getLessonById(printTargetId);
    if (basicLesson) {
      return { lesson: basicLesson, storyVideoUrl: undefined };
    }
    const foundStory = mergedStories.find((s) => s.contentId === printTargetId);
    if (foundStory) {
      const parsed = parseYouTubeInput(foundStory.youtubeUrl);
      const isEnabled = foundStory.videoEnabled !== false;
      return {
        lesson: storyToLessonContent(foundStory),
        storyVideoUrl:
          isEnabled && !parsed.isEmpty && parsed.valid && parsed.watchUrl
            ? parsed.watchUrl
            : undefined,
      };
    }
    return null;
  }, [printTargetId, mergedStories]);

  const openStoryManager = (storyId?: string) => {
    setStoryManagerTargetId(storyId || mergedStories[0]?.contentId || 'story-folk-01');
    setIsStoryManagerOpen(true);
  };

  const openContextualTeacherConfig = (override?: TeacherConfigOpenTarget) => {
    if (override) {
      setTeacherConfigTarget(override);
      return;
    }
    if (view.kind === 'lesson' && activeLesson) {
      setTeacherConfigTarget({
        scope: 'lesson',
        themeId: activeLesson.themeId,
        lessonId: activeLesson.contentId,
      });
    } else if (view.kind === 'story-lesson' && activeStory) {
      setTeacherConfigTarget({
        scope: 'lesson',
        themeId: 'story-korean-folktale',
        lessonId: activeStory.contentId,
      });
    } else if (view.kind === 'story-hall') {
      setTeacherConfigTarget({
        scope: 'theme',
        themeId: 'story-korean-folktale',
      });
    } else if (view.kind === 'theme') {
      setTeacherConfigTarget({ scope: 'theme', themeId: view.themeId });
    } else {
      setTeacherConfigTarget({ scope: 'global' });
    }
  };

  const currentLessonIndex = activeLesson
    ? activeThemeLessons.findIndex((l) => l.contentId === activeLesson.contentId)
    : -1;

  const isHomeView = view.kind === 'home';
  const isFocusedWorkbookView = view.kind === 'lesson' || view.kind === 'story-lesson';

  return (
    <div className="min-h-screen flex flex-col">
      <a href="#main-content" className="skip-link no-print">
        본문으로 바로 가기
      </a>

      {/* Clean Minimal Global Header */}
      {!isFocusedWorkbookView && (
        <header
          className="no-print sticky top-0 z-30"
          style={{
            backgroundColor: isHomeView ? 'var(--bg-canvas)' : 'var(--bg-surface)',
            borderBottom: isHomeView ? '1px solid transparent' : '1px solid var(--border)',
          }}
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-[60px] flex items-center justify-between gap-3">
            {/* Left: Chadok Logo (Always returns to Main Home) */}
            <button
              type="button"
              onClick={() => navigateTo({ kind: 'home' })}
              className="flex items-center gap-2 min-h-[44px] px-1 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="천천히 문해력 메인 홈으로 이동"
            >
              <ChadokLogo size={32} />
              <span className="text-xl font-bold tracking-tight">천천히 문해력</span>
            </button>

            {/* Right: Minimal Icon-First Controls on Home; Compact Controls on Subpages */}
            {isHomeView ? (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openContextualTeacherConfig({ scope: 'global' })}
                  className="cd-btn-ghost min-w-[44px] min-h-[44px] px-2.5 rounded-xl inline-flex items-center justify-center gap-1.5 text-xs font-bold whitespace-nowrap cursor-pointer"
                  aria-label="교사 설정 열기"
                  title="교사 설정"
                >
                  <ClipboardEdit className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span className="sr-only">교사 설정</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsSettingsOpen(true)}
                  className="cd-btn-ghost min-w-[44px] min-h-[44px] px-2.5 rounded-xl inline-flex items-center justify-center gap-1.5 text-xs font-bold whitespace-nowrap cursor-pointer"
                  aria-label="학습 설정 열기"
                  title="학습 설정"
                >
                  <Sliders className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span className="sr-only">학습 설정</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsContrastOpen(true)}
                  className="cd-btn-secondary min-h-[40px] px-2.5 sm:px-3 rounded-lg font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  aria-label="화면 대비 설정 열기"
                >
                  <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">화면 대비</span>
                </button>
                <button
                  type="button"
                  onClick={() => openContextualTeacherConfig()}
                  className="cd-btn-secondary min-h-[40px] px-2.5 sm:px-3 rounded-lg font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  aria-label="교사 설정 열기"
                >
                  <ClipboardEdit className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">교사 설정</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsSettingsOpen(true)}
                  className="cd-btn-primary min-h-[40px] px-3 rounded-lg font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Sliders className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>학습 설정</span>
                </button>
              </div>
            )}
          </div>
        </header>
      )}

      {/* Main Content */}
      <main
        id="main-content"
        className={`no-print flex-1 w-full mx-auto ${
          isFocusedWorkbookView
            ? 'px-2 sm:px-4 py-3'
            : isHomeView
              ? 'px-4 sm:px-6 py-4 sm:py-6 flex items-center justify-center'
              : 'px-4 sm:px-6 py-6 sm:py-8'
        }`}
      >
        {view.kind === 'home' && (
          <HomeScreen
            contrastMode={settings.contrastMode}
            onEnterBasicHall={() => navigateTo({ kind: 'basic-hall' })}
            onEnterFolktaleHall={() => navigateTo({ kind: 'story-hall' })}
          />
        )}

        {view.kind === 'basic-hall' && (
          <BasicHallScreen
            themes={THEMES}
            allLessons={ALL_LESSONS}
            progress={progress}
            onBackHome={() => navigateTo({ kind: 'home' })}
            onSelectTheme={(themeId) => navigateTo({ kind: 'theme', themeId })}
            onOpenProgress={() => setIsProgressOpen(true)}
            onOpenTeacherConfig={() => openContextualTeacherConfig({ scope: 'global' })}
          />
        )}

        {view.kind === 'theme' && (
          <ThemeLessonsScreen
            theme={activeTheme}
            lessons={activeThemeLessons}
            progress={progress}
            teacherConfig={teacherConfig}
            onBackToBasicHall={() => navigateTo({ kind: 'basic-hall' })}
            onSelectLesson={(contentId) => navigateTo({ kind: 'lesson', contentId })}
            onPrintLesson={(contentId) => setPrintTargetId(contentId)}
            onOpenThemeConfig={() =>
              openContextualTeacherConfig({ scope: 'theme', themeId: activeTheme.id })
            }
          />
        )}

        {view.kind === 'lesson' && activeLesson && (
          <ReadingLessonScreen
            lesson={activeLesson}
            totalLessonsInTheme={activeThemeLessons.length}
            hasPrevLesson={currentLessonIndex > 0}
            hasNextLesson={
              currentLessonIndex >= 0 && currentLessonIndex < activeThemeLessons.length - 1
            }
            settings={settings}
            teacherConfig={teacherConfig}
            lessonProgress={progress.lessons[activeLesson.contentId]}
            onSaveAnswer={saveQuestionAnswer}
            onMarkCompleted={markLessonCompleted}
            onResetLessonSession={resetLessonSession}
            onGoHome={() => navigateTo({ kind: 'home' })}
            onBackToTheme={() => navigateTo({ kind: 'theme', themeId: activeLesson.themeId })}
            onPrevLesson={() => {
              if (currentLessonIndex > 0) {
                navigateTo({
                  kind: 'lesson',
                  contentId: activeThemeLessons[currentLessonIndex - 1].contentId,
                });
              }
            }}
            onNextLesson={() => {
              if (currentLessonIndex >= 0 && currentLessonIndex < activeThemeLessons.length - 1) {
                navigateTo({
                  kind: 'lesson',
                  contentId: activeThemeLessons[currentLessonIndex + 1].contentId,
                });
              }
            }}
            onOpenContrast={() => setIsContrastOpen(true)}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onOpenTeacherConfig={() =>
              openContextualTeacherConfig({
                scope: 'lesson',
                themeId: activeLesson.themeId,
                lessonId: activeLesson.contentId,
              })
            }
            onOpenPrint={() => setPrintTargetId(activeLesson.contentId)}
          />
        )}

        {view.kind === 'story-hall' && (
          <StoryHallScreen
            categories={STORY_CATEGORIES}
            stories={mergedStories}
            overrides={storyStore.overrides}
            progress={progress}
            onBackHome={() => navigateTo({ kind: 'home' })}
            onSelectStory={(contentId) => navigateTo({ kind: 'story-lesson', contentId })}
            onPrintStory={(contentId) => setPrintTargetId(contentId)}
            onOpenStoryManager={(contentId) => openStoryManager(contentId)}
          />
        )}

        {view.kind === 'story-lesson' && activeStory && (
          <StoryLessonScreen
            story={activeStory}
            totalStories={mergedStories.length}
            hasPrevStory={activeStoryIndex > 0}
            hasNextStory={activeStoryIndex >= 0 && activeStoryIndex < mergedStories.length - 1}
            settings={settings}
            teacherConfig={teacherConfig}
            lessonProgress={progress.lessons[activeStory.contentId]}
            onSaveAnswer={saveQuestionAnswer}
            onMarkCompleted={markLessonCompleted}
            onResetLessonSession={resetLessonSession}
            onGoHome={() => navigateTo({ kind: 'home' })}
            onBackToHall={() => navigateTo({ kind: 'story-hall' })}
            onPrevStory={() => {
              if (activeStoryIndex > 0) {
                navigateTo({
                  kind: 'story-lesson',
                  contentId: mergedStories[activeStoryIndex - 1].contentId,
                });
              }
            }}
            onNextStory={() => {
              if (activeStoryIndex >= 0 && activeStoryIndex < mergedStories.length - 1) {
                navigateTo({
                  kind: 'story-lesson',
                  contentId: mergedStories[activeStoryIndex + 1].contentId,
                });
              }
            }}
            onOpenContrast={() => setIsContrastOpen(true)}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onOpenTeacherConfig={() =>
              openContextualTeacherConfig({
                scope: 'lesson',
                themeId: 'story-korean-folktale',
                lessonId: activeStory.contentId,
              })
            }
            onOpenStoryManager={() => openStoryManager(activeStory.contentId)}
            onOpenPrint={() => setPrintTargetId(activeStory.contentId)}
          />
        )}
      </main>

      {/* Quiet Footer on Subpages Only (Main Home stays purely 3-part and above the fold) */}
      {!isFocusedWorkbookView && !isHomeView && (
        <footer
          className="no-print mt-10 py-5 px-4 sm:px-6"
          style={{ borderTop: '1px solid var(--border)' }}
        >
          <div
            className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm"
            style={{ color: 'var(--text-secondary)' }}
          >
            <span>천천히 문해력 — 누구나 함께하는 단계별 문해력 학습</span>
            <span>학습 기록과 교사 설정은 현재 브라우저에만 저장됩니다.</span>
          </div>
        </footer>
      )}

      {/* Modals */}
      <ContrastQuickModal
        isOpen={isContrastOpen}
        currentMode={settings.contrastMode}
        onSelect={(mode) => updateSettings({ contrastMode: mode })}
        onClose={() => setIsContrastOpen(false)}
      />

      <TeacherSettingsModal
        isOpen={isSettingsOpen}
        settings={settings}
        onUpdate={updateSettings}
        onReset={resetSettings}
        onOpenTeacherQuestionConfig={() => {
          setIsSettingsOpen(false);
          openContextualTeacherConfig();
        }}
        onClose={() => setIsSettingsOpen(false)}
      />

      <TeacherQuestionConfigModal
        isOpen={Boolean(teacherConfigTarget)}
        themes={teacherConfigThemes}
        lessons={teacherConfigLessons}
        studentSettings={settings}
        teacherConfig={teacherConfig}
        initialScope={teacherConfigTarget?.scope || 'global'}
        initialThemeId={teacherConfigTarget?.themeId}
        initialLessonId={teacherConfigTarget?.lessonId}
        onUpdateGlobalRule={updateGlobalTeacherRule}
        onUpdateThemeRule={updateThemeTeacherRule}
        onClearThemeRule={clearThemeTeacherRule}
        onUpdateLessonRule={updateLessonTeacherRule}
        onClearLessonRule={clearLessonTeacherRule}
        onSaveLessonEditedQuestions={saveLessonEditedQuestions}
        onResetLessonEditedQuestions={resetLessonEditedQuestions}
        onResetAllTeacherConfig={resetAllTeacherConfig}
        onClose={() => setTeacherConfigTarget(null)}
      />

      <StoryManagerModal
        isOpen={isStoryManagerOpen}
        baseStories={BASE_STORIES}
        overrides={storyStore.overrides}
        initialStoryId={storyManagerTargetId || undefined}
        onSaveOverride={saveStoryOverride}
        onResetStoryOverride={resetStoryOverride}
        onResetAllOverrides={resetAllStoryOverrides}
        onExportJson={exportStoryOverridesJson}
        onImportJson={importStoryOverridesJson}
        onClose={() => setIsStoryManagerOpen(false)}
      />

      <ProgressModal
        isOpen={isProgressOpen}
        themes={THEMES}
        lessons={ALL_LESSONS}
        progress={progress}
        onSelectLesson={(contentId) => navigateTo({ kind: 'lesson', contentId })}
        onResetAllProgress={resetAllProgress}
        onClose={() => setIsProgressOpen(false)}
      />

      {printPayload && (
        <PrintWorksheetModal
          isOpen={Boolean(printPayload)}
          lesson={printPayload.lesson}
          settings={settings}
          teacherConfig={teacherConfig}
          storyVideoUrl={printPayload.storyVideoUrl}
          onClose={() => setPrintTargetId(null)}
        />
      )}
    </div>
  );
}
