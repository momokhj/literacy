import { LessonContent } from '../../types/literacy';
import { StoryCategory, StoryContent } from '../../types/story';
import { KOREAN_FOLKTALES_PART_1 } from './koreanFolktalesPart1';
import { KOREAN_FOLKTALES_PART_2 } from './koreanFolktalesPart2';

export const STORY_CATEGORIES: StoryCategory[] = [
  {
    id: 'korean-folktale',
    title: '한국 전래동화',
    subtitle: '우리 옛이야기 12편',
    description: '오래도록 사랑받아 온 전래동화를 보고, 읽고, 생각하며 문해력을 키워요.',
    active: true,
    plannedCount: 12,
  },
  {
    id: 'world-classic',
    title: '세계 명작동화',
    subtitle: '준비 중',
    description: '세계 여러 나라의 따뜻한 명작동화가 곧 추가될 예정이에요.',
    active: false,
    plannedCount: 12,
  },
  {
    id: 'aesop',
    title: '이솝우화',
    subtitle: '준비 중',
    description: '짧고 지혜로운 동물 이야기로 생각을 넓히는 우화 코너가 준비 중이에요.',
    active: false,
    plannedCount: 12,
  },
  {
    id: 'original',
    title: '창작동화',
    subtitle: '준비 중',
    description: '어린이의 일상과 상상력을 담은 새로운 창작동화가 준비 중이에요.',
    active: false,
    plannedCount: 12,
  },
];

export const BASE_STORIES: StoryContent[] = [
  ...KOREAN_FOLKTALES_PART_1,
  ...KOREAN_FOLKTALES_PART_2,
];

export function getBaseStoryById(contentId: string): StoryContent | undefined {
  return BASE_STORIES.find((s) => s.contentId === contentId);
}

/**
 * Pure adapter converting a StoryContent into Chadok's standard LessonContent
 * so ReadingPage, QuestionPage, PrintableWorkbook, TTS, grading, and teacher
 * custom question settings work seamlessly without duplicating components.
 */
export function storyToLessonContent(story: StoryContent): LessonContent {
  return {
    contentId: story.contentId,
    themeId: `story-${story.categoryId}`,
    themeName: `이야기 보따리 · ${story.categoryName}`,
    stage: 1,
    lessonNumber: story.storyNumber,
    title: story.title,
    textType: 'story',
    textTypeLabel: '전래동화',
    illustrationPath: story.illustrationPath,
    illustrationAlt: story.illustrationAlt,
    paragraphs: story.paragraphs,
    coreVocabulary: story.coreVocabulary,
    keyInformation: story.keyInformation,
    vocabularyItems: story.vocabularyItems,
    questions: story.questions,
  };
}
