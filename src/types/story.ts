import {
  LessonQuestion,
  PassageParagraph,
  VocabularyItem,
} from './literacy';

export type StoryCategoryId =
  | 'korean-folktale'
  | 'world-classic'
  | 'aesop'
  | 'original';

export interface StoryCategory {
  id: StoryCategoryId;
  title: string;
  subtitle: string;
  description: string;
  active: boolean;
  plannedCount: number;
}

export interface StoryContent {
  contentId: string;
  categoryId: StoryCategoryId;
  categoryName: string;
  storyNumber: number;
  title: string;
  subtitle: string;
  /** Default YouTube watch URL registered in base story data */
  youtubeUrl: string;
  /** Whether the video player is enabled for this story (defaults to true) */
  videoEnabled?: boolean;
  /** Static asset URL, custom image URL/Data URL, or built-in 'svg:story-folk-XX' artwork ID */
  illustrationPath: string;
  illustrationAlt: string;
  paragraphs: PassageParagraph[];
  coreVocabulary: string[];
  keyInformation: string[];
  vocabularyItems: VocabularyItem[];
  questions: LessonQuestion[];
}

export interface StoryOverride {
  title?: string;
  subtitle?: string;
  youtubeUrl?: string;
  videoEnabled?: boolean;
  illustrationPath?: string;
  illustrationAlt?: string;
  /** Stored as plain multi-paragraph text when teacher edits passage directly */
  customPassageText?: string;
  vocabularyItems?: VocabularyItem[];
  questions?: LessonQuestion[];
  updatedAt: string;
}

export interface StoryBundleStore {
  version: 1;
  overrides: Record<string, StoryOverride>;
}

export const DEFAULT_STORY_BUNDLE_STORE: StoryBundleStore = {
  version: 1,
  overrides: {},
};

export interface StoryExportPayload {
  app: 'chadok-story-bundle';
  version: 1;
  exportedAt: string;
  overrides: Record<string, StoryOverride>;
}
