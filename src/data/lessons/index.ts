import {
  DEFAULT_TEACHER_CUSTOM_CONFIG,
  LessonContent,
  LessonQuestion,
  TeacherSettings,
} from '../../types/literacy';
import { resolveLessonQuestionsWithConfig } from '../../utils/questionResolver';
import { STAGE1_FAMILY_LESSONS } from './stage1Family';
import { STAGE1_FRIENDS_LESSONS } from './stage1Friends';
import { STAGE1_SCHOOL_LESSONS } from './stage1School';
import { STAGE1_NEIGHBORHOOD_LESSONS } from './stage1Neighborhood';
import { STAGE1_HEALTH_LESSONS } from './stage1Health';
import { STAGE1_SEASONS_LESSONS } from './stage1Seasons';
import { STAGE1_DAILY_JOY_LESSONS } from './stage1DailyJoy';
import { STAGE1_ECONOMY_LESSONS } from './stage1Economy';
import { applyLessonExpansion, LessonExpansionMap } from './expansions/types';
import { FAMILY_EXPANSIONS } from './expansions/expandFamily';
import { FRIENDS_EXPANSIONS } from './expansions/expandFriends';
import { SCHOOL_EXPANSIONS } from './expansions/expandSchool';
import { NEIGHBORHOOD_EXPANSIONS } from './expansions/expandNeighborhood';
import { HEALTH_EXPANSIONS } from './expansions/expandHealth';
import { SEASONS_EXPANSIONS } from './expansions/expandSeasons';

const ALL_LESSON_EXPANSIONS: LessonExpansionMap = {
  ...FAMILY_EXPANSIONS,
  ...FRIENDS_EXPANSIONS,
  ...SCHOOL_EXPANSIONS,
  ...NEIGHBORHOOD_EXPANSIONS,
  ...HEALTH_EXPANSIONS,
  ...SEASONS_EXPANSIONS,
};

const RAW_LESSONS: LessonContent[] = [
  ...STAGE1_FAMILY_LESSONS,
  ...STAGE1_FRIENDS_LESSONS,
  ...STAGE1_SCHOOL_LESSONS,
  ...STAGE1_NEIGHBORHOOD_LESSONS,
  ...STAGE1_HEALTH_LESSONS,
  ...STAGE1_SEASONS_LESSONS,
  ...STAGE1_DAILY_JOY_LESSONS,
  ...STAGE1_ECONOMY_LESSONS,
];

export const ALL_LESSONS: LessonContent[] = RAW_LESSONS.map((lesson) =>
  applyLessonExpansion(lesson, ALL_LESSON_EXPANSIONS[lesson.contentId])
);

export function getLessonsByTheme(themeId: string): LessonContent[] {
  return ALL_LESSONS.filter((lesson) => lesson.themeId === themeId).sort(
    (a, b) => a.lessonNumber - b.lessonNumber
  );
}

export function getLessonById(contentId: string): LessonContent | undefined {
  return ALL_LESSONS.find((lesson) => lesson.contentId === contentId);
}

/**
 * Resolves the active question list for a lesson using default teacher config
 * (backward-compatible wrapper around resolveLessonQuestionsWithConfig).
 */
export function resolveLessonQuestions(
  lesson: LessonContent,
  settings: TeacherSettings
): LessonQuestion[] {
  return resolveLessonQuestionsWithConfig(
    lesson,
    settings,
    DEFAULT_TEACHER_CUSTOM_CONFIG
  ).questions;
}
