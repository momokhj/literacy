import { useCallback, useEffect, useState } from 'react';
import {
  ALL_QUESTION_CATEGORY_FILTERS,
  DEFAULT_TEACHER_CUSTOM_CONFIG,
  DEFAULT_TEACHER_QUESTION_RULE,
  DEFAULT_TEACHER_SETTINGS,
  LearningProgressStore,
  LessonQuestion,
  QuestionAnswerRecord,
  TeacherCustomConfigStore,
  TeacherQuestionRule,
  TeacherSettings,
} from '../types/literacy';

// Preserve existing LocalStorage keys so prior student progress & settings are never lost
const SETTINGS_KEY = 'geulkong_teacher_settings_v1';
const PROGRESS_KEY = 'geulkong_learning_progress_v1';
// Isolated LocalStorage key for Teacher Custom Question Config & Edited Questions
const TEACHER_CONFIG_KEY = 'chadok_teacher_custom_config_v1';

function sanitizeRule(raw?: Partial<TeacherQuestionRule>): TeacherQuestionRule {
  const choiceCount =
    raw?.choiceCount === 2 ||
    raw?.choiceCount === 3 ||
    raw?.choiceCount === 4 ||
    raw?.choiceCount === 5
      ? raw.choiceCount
      : DEFAULT_TEACHER_QUESTION_RULE.choiceCount;

  const questionCount =
    typeof raw?.questionCount === 'number' && Number.isFinite(raw.questionCount)
      ? Math.min(10, Math.max(1, Math.round(raw.questionCount)))
      : DEFAULT_TEACHER_QUESTION_RULE.questionCount;

  const enabledTypes =
    Array.isArray(raw?.enabledTypes) && raw.enabledTypes.length > 0
      ? raw.enabledTypes.filter((t) => ALL_QUESTION_CATEGORY_FILTERS.includes(t))
      : [...DEFAULT_TEACHER_QUESTION_RULE.enabledTypes];

  const optionOrder = raw?.optionOrder === 'random' ? 'random' : 'default';
  const shuffleSeed =
    typeof raw?.shuffleSeed === 'number' && Number.isFinite(raw.shuffleSeed)
      ? raw.shuffleSeed
      : 1;

  return {
    choiceCount,
    questionCount,
    enabledTypes: enabledTypes.length > 0 ? enabledTypes : [...ALL_QUESTION_CATEGORY_FILTERS],
    optionOrder,
    shuffleSeed,
  };
}

function loadSettings(): TeacherSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_TEACHER_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<TeacherSettings>;
    return { ...DEFAULT_TEACHER_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_TEACHER_SETTINGS;
  }
}

function loadProgress(): LearningProgressStore {
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return { lessons: {} };
    const parsed = JSON.parse(raw) as Partial<LearningProgressStore>;
    return { lessons: parsed.lessons || {} };
  } catch {
    return { lessons: {} };
  }
}

function loadTeacherConfig(): TeacherCustomConfigStore {
  try {
    const raw = window.localStorage.getItem(TEACHER_CONFIG_KEY);
    if (!raw) return DEFAULT_TEACHER_CUSTOM_CONFIG;
    const parsed = JSON.parse(raw) as Partial<TeacherCustomConfigStore>;
    return {
      globalRule: sanitizeRule(parsed.globalRule),
      themeRules: parsed.themeRules && typeof parsed.themeRules === 'object' ? parsed.themeRules : {},
      lessonRules:
        parsed.lessonRules && typeof parsed.lessonRules === 'object' ? parsed.lessonRules : {},
      editedQuestions:
        parsed.editedQuestions && typeof parsed.editedQuestions === 'object'
          ? parsed.editedQuestions
          : {},
    };
  } catch {
    return DEFAULT_TEACHER_CUSTOM_CONFIG;
  }
}

export function useAppStorage() {
  const [settings, setSettings] = useState<TeacherSettings>(() => loadSettings());
  const [progress, setProgress] = useState<LearningProgressStore>(() => loadProgress());
  const [teacherConfig, setTeacherConfig] = useState<TeacherCustomConfigStore>(() =>
    loadTeacherConfig()
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [settings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [progress]);

  useEffect(() => {
    try {
      window.localStorage.setItem(TEACHER_CONFIG_KEY, JSON.stringify(teacherConfig));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [teacherConfig]);

  useEffect(() => {
    document.documentElement.setAttribute('data-contrast', settings.contrastMode);
    document.documentElement.setAttribute('data-font', settings.fontFamily);
  }, [settings.contrastMode, settings.fontFamily]);

  const updateSettings = useCallback((patch: Partial<TeacherSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_TEACHER_SETTINGS);
  }, []);

  const updateGlobalTeacherRule = useCallback((patch: Partial<TeacherQuestionRule>) => {
    setTeacherConfig((prev) => ({
      ...prev,
      globalRule: sanitizeRule({ ...prev.globalRule, ...patch }),
    }));
  }, []);

  const updateThemeTeacherRule = useCallback(
    (themeId: string, patch: Partial<TeacherQuestionRule>) => {
      setTeacherConfig((prev) => ({
        ...prev,
        themeRules: {
          ...prev.themeRules,
          [themeId]: {
            ...(prev.themeRules[themeId] || {}),
            ...patch,
          },
        },
      }));
    },
    []
  );

  const clearThemeTeacherRule = useCallback((themeId: string) => {
    setTeacherConfig((prev) => {
      const next = { ...prev.themeRules };
      delete next[themeId];
      return { ...prev, themeRules: next };
    });
  }, []);

  const updateLessonTeacherRule = useCallback(
    (contentId: string, patch: Partial<TeacherQuestionRule>) => {
      setTeacherConfig((prev) => ({
        ...prev,
        lessonRules: {
          ...prev.lessonRules,
          [contentId]: {
            ...(prev.lessonRules[contentId] || {}),
            ...patch,
          },
        },
      }));
    },
    []
  );

  const clearLessonTeacherRule = useCallback((contentId: string) => {
    setTeacherConfig((prev) => {
      const next = { ...prev.lessonRules };
      delete next[contentId];
      return { ...prev, lessonRules: next };
    });
  }, []);

  const saveLessonEditedQuestions = useCallback((contentId: string, questions: LessonQuestion[]) => {
    setTeacherConfig((prev) => ({
      ...prev,
      editedQuestions: {
        ...prev.editedQuestions,
        [contentId]: questions,
      },
    }));
  }, []);

  const resetLessonEditedQuestions = useCallback((contentId: string) => {
    setTeacherConfig((prev) => {
      const next = { ...prev.editedQuestions };
      delete next[contentId];
      return { ...prev, editedQuestions: next };
    });
  }, []);

  const resetAllTeacherConfig = useCallback(() => {
    setTeacherConfig({
      globalRule: { ...DEFAULT_TEACHER_QUESTION_RULE },
      themeRules: {},
      lessonRules: {},
      editedQuestions: {},
    });
  }, []);

  const saveQuestionAnswer = useCallback(
    (contentId: string, record: Omit<QuestionAnswerRecord, 'updatedAt'>) => {
      const now = new Date().toISOString();
      setProgress((prev) => {
        const existing = prev.lessons[contentId] || {
          contentId,
          completed: false,
          completedDates: [],
          lastStudiedAt: now,
          answers: {},
        };
        return {
          lessons: {
            ...prev.lessons,
            [contentId]: {
              ...existing,
              lastStudiedAt: now,
              answers: {
                ...existing.answers,
                [record.questionId]: {
                  ...record,
                  updatedAt: now,
                },
              },
            },
          },
        };
      });
    },
    []
  );

  const markLessonCompleted = useCallback((contentId: string) => {
    const now = new Date().toISOString();
    const todayStr = now.slice(0, 10);
    setProgress((prev) => {
      const existing = prev.lessons[contentId] || {
        contentId,
        completed: false,
        completedDates: [],
        lastStudiedAt: now,
        answers: {},
      };
      const dates = existing.completedDates.includes(todayStr)
        ? existing.completedDates
        : [...existing.completedDates, todayStr];
      return {
        lessons: {
          ...prev.lessons,
          [contentId]: {
            ...existing,
            completed: true,
            completedDates: dates,
            lastStudiedAt: now,
          },
        },
      };
    });
  }, []);

  const resetLessonSession = useCallback((contentId: string) => {
    setProgress((prev) => {
      const existing = prev.lessons[contentId];
      if (!existing) return prev;
      return {
        lessons: {
          ...prev.lessons,
          [contentId]: {
            ...existing,
            answers: {},
          },
        },
      };
    });
  }, []);

  const resetAllProgress = useCallback(() => {
    setProgress({ lessons: {} });
  }, []);

  return {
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
  };
}
