export type StageLevel = 1 | 2 | 3;

export type CourseTrackId = 'basic' | 'standard' | 'advanced';

export type FontFamilyOption = 'gothic' | 'batang' | 'rounded' | 'handwriting';
export type SpacingOption = 'normal' | 'wide' | 'extraWide';
export type HighlightStyleOption = 'none' | 'bold' | 'boldColor' | 'marker' | 'underline';
export type ContrastModeOption = 'default' | 'hc1' | 'hc2' | 'hc3';
export type ReadingModeOption = 'full' | 'sentence';
export type SpeechRateOption = 'slow' | 'normal' | 'fast';
export type QuestionStyleOption = 'standard' | 'simple';
export type QuestionDisplayOption = 'oneByOne' | 'all';

export interface TeacherSettings {
  fontFamily: FontFamilyOption;
  fontSizePt: number; // 14 ~ 40, default 22
  lineHeight: SpacingOption;
  letterSpacing: SpacingOption;
  highlightStyle: HighlightStyleOption;
  contrastMode: ContrastModeOption;
  showPassageIllustration: boolean;
  showVocabImages: boolean;
  showOptionImages: boolean;
  readingMode: ReadingModeOption;
  highlightCurrentSentence: boolean;
  enableTTS: boolean;
  enableIndividualTTS: boolean; // 개별 읽어주기 (문장/단어/문제 클릭 시 읽기)
  speechRate: SpeechRateOption;
  enableQuestionTTS: boolean;
  enableSoundEffects: boolean;
  questionCount: 3 | 4 | 5;
  questionStyle: QuestionStyleOption;
  questionDisplayMode: QuestionDisplayOption;
  enableHints: boolean;
  enableWriting: boolean;
  enableColoring: boolean;
  enablePictureCues: boolean;
  enableHandDrawnGrading: boolean;
  enableGradingAnimation: boolean;
}

export const DEFAULT_TEACHER_SETTINGS: TeacherSettings = {
  fontFamily: 'gothic',
  fontSizePt: 22,
  lineHeight: 'normal',
  letterSpacing: 'normal',
  highlightStyle: 'boldColor',
  contrastMode: 'default',
  showPassageIllustration: true,
  showVocabImages: false,
  showOptionImages: true,
  readingMode: 'full',
  highlightCurrentSentence: true,
  enableTTS: true,
  enableIndividualTTS: false,
  speechRate: 'normal',
  enableQuestionTTS: true,
  enableSoundEffects: true,
  questionCount: 5,
  questionStyle: 'standard',
  questionDisplayMode: 'all',
  enableHints: true,
  enableWriting: true,
  enableColoring: true,
  enablePictureCues: false,
  enableHandDrawnGrading: true,
  enableGradingAnimation: true,
};

export interface ThemeItem {
  id: string;
  order: number;
  title: string;
  description: string;
  active: boolean;
  coverImage?: string;
  coverAlt?: string;
  iconKey: string;
  plannedLessonCount: number;
}

export type TextGenre =
  | 'essay'
  | 'informational'
  | 'invitation'
  | 'story'
  | 'dialogue'
  | 'letter'
  | 'menuTable'
  | 'notice'
  | 'diary'
  | 'mapInfo'
  | 'transitInfo'
  | 'process'
  | 'poem'
  | 'weather'
  | 'howto'
  | 'program'
  | 'priceTable'
  | 'recordTable'
  | 'receipt';

export type PassageBlockKind =
  | 'lineByLine'
  | 'paragraph'
  | 'heading'
  | 'greeting'
  | 'infoList'
  | 'dialogueLine'
  | 'date'
  | 'closing'
  | 'diaryMeta'
  | 'table'
  | 'stepList'
  | 'mapBlock'
  | 'poemStanza'
  | 'receiptSummary'
  | 'footnote';

export interface HighlightTarget {
  text: string;
  kind: 'vocab' | 'keyInfo';
}

export interface MapPlaceNode {
  id: string;
  label: string;
  row: number; // 0-indexed grid row (0..2)
  col: number; // 0-indexed grid col (0..2)
  accent?: 'sage' | 'butter' | 'coral' | 'blue' | 'pink' | 'cream';
  sublabel?: string;
}

export interface PassageSentence {
  id: string;
  text: string;
  highlights: HighlightTarget[];
  speaker?: string;
  label?: string;
  cells?: string[];
  stepNumber?: number;
}

export interface PassageParagraph {
  id: string;
  kind?: PassageBlockKind;
  tableHeaders?: string[];
  mapTitle?: string;
  mapNodes?: MapPlaceNode[];
  mapRoadLabel?: string;
  sentences: PassageSentence[];
}

export interface VocabularyItem {
  id: string;
  word: string;
  definition: string;
  symbolId: string;
  symbolAlt: string;
}

export type QuestionType =
  | 'choice'
  | 'pictureChoice'
  | 'wordPictureMatch'
  | 'coloring'
  | 'writing'
  | 'mainIdea'
  | 'ox'
  | 'fillBlank'
  | 'orderSequence'
  | 'wordInput';

export interface ChoiceOption {
  id: string;
  label: string;
  imageId?: string;
  imageAlt?: string;
}

export interface MatchPair {
  id: string;
  word: string;
  imageId: string;
  imageAlt: string;
}

export interface SequenceStepItem {
  id: string;
  label: string;
}

export interface AlternativeChoiceQuestion {
  type: 'choice';
  prompt: string;
  simplePrompt: string;
  options: ChoiceOption[];
  correctAnswer: string;
  evidenceSentenceId: string;
  hint: string;
  printFormat: 'checkbox';
}

export interface LessonQuestion {
  id: string;
  domain: 'factual' | 'vocabulary' | 'writing' | 'mainIdea' | 'expression';
  type: QuestionType;
  prompt: string;
  simplePrompt: string;
  options?: ChoiceOption[];
  correctAnswer?: string;
  matchPairs?: MatchPair[];
  blankSentence?: string; // Uses '____' placeholder for fillBlank questions
  sequenceItems?: SequenceStepItem[]; // Displayed choices to order
  correctOrder?: string[]; // Expected ordered sequence of item IDs
  inputConfig?: {
    answer: string;
    acceptedAnswers?: string[];
    placeholder?: string;
    hintLabel?: string;
  };
  coloringConfig?: {
    shape: 'circle' | 'heart' | 'bench';
    freeColoring: boolean;
    targetColorId?: string;
    targetColorName?: string;
  };
  writingConfig?: {
    targetWord: string;
    maxChars?: number;
  };
  evidenceSentenceId: string;
  hint: string;
  alternativeQuestion?: AlternativeChoiceQuestion;
  enabled?: boolean;
  isCustom?: boolean;
  printFormat:
    | 'checkbox'
    | 'pictureCheckbox'
    | 'coloringShape'
    | 'tracingGrid'
    | 'matchLines'
    | 'oxChoice'
    | 'fillBlank'
    | 'orderBoxes'
    | 'shortInput';
}

export type ChoiceCountOption = 2 | 3 | 4 | 5;
export type OptionOrderMode = 'default' | 'random';
export type QuestionCategoryFilter =
  | 'choice'
  | 'pictureChoice'
  | 'ox'
  | 'writing'
  | 'wordInput'
  | 'fillBlank'
  | 'coloring'
  | 'orderSequence'
  | 'wordPictureMatch';

export const ALL_QUESTION_CATEGORY_FILTERS: QuestionCategoryFilter[] = [
  'choice',
  'pictureChoice',
  'ox',
  'fillBlank',
  'wordInput',
  'writing',
  'coloring',
  'orderSequence',
  'wordPictureMatch',
];

export const QUESTION_CATEGORY_META: Record<
  QuestionCategoryFilter,
  { label: string; shortLabel: string; description: string }
> = {
  choice: {
    label: '객관식',
    shortLabel: '객관식',
    description: '내용 이해·어휘·중심 내용 선택형 문제',
  },
  pictureChoice: {
    label: '그림 선택형',
    shortLabel: '그림 선택',
    description: '그림과 단어를 함께 보고 고르는 문제',
  },
  ox: {
    label: 'OX 문제',
    shortLabel: 'OX',
    description: '글의 내용과 맞는지 O·X로 판단하는 문제',
  },
  fillBlank: {
    label: '빈칸 채우기',
    shortLabel: '빈칸',
    description: '문장의 빈칸에 알맞은 낱말을 고르는 문제',
  },
  wordInput: {
    label: '낱말 입력하기',
    shortLabel: '낱말 입력',
    description: '핵심 낱말이나 정보를 직접 입력하는 문제',
  },
  writing: {
    label: '따라 쓰기',
    shortLabel: '따라 쓰기',
    description: '핵심 어휘를 칸에 맞추어 써 보는 활동',
  },
  coloring: {
    label: '색칠하기',
    shortLabel: '색칠하기',
    description: '글의 내용을 바탕으로 색칠하는 표현 활동',
  },
  orderSequence: {
    label: '순서 배열하기',
    shortLabel: '순서 배열',
    description: '글에서 일어난 일을 차례대로 배열하는 문제',
  },
  wordPictureMatch: {
    label: '정보 연결하기',
    shortLabel: '정보 연결',
    description: '낱말과 알맞은 그림·정보를 짝짓는 문제',
  },
};

export interface TeacherQuestionRule {
  choiceCount: ChoiceCountOption;
  questionCount: number; // 1 ~ 10
  enabledTypes: QuestionCategoryFilter[];
  optionOrder: OptionOrderMode;
  shuffleSeed: number;
}

export const DEFAULT_TEACHER_QUESTION_RULE: TeacherQuestionRule = {
  choiceCount: 2,
  questionCount: 5,
  enabledTypes: [...ALL_QUESTION_CATEGORY_FILTERS],
  optionOrder: 'default',
  shuffleSeed: 1,
};

export type TeacherConfigScope = 'global' | 'theme' | 'lesson';

export interface TeacherCustomConfigStore {
  globalRule: TeacherQuestionRule;
  themeRules: Record<string, Partial<TeacherQuestionRule>>;
  lessonRules: Record<string, Partial<TeacherQuestionRule>>;
  editedQuestions: Record<string, LessonQuestion[]>;
}

export const DEFAULT_TEACHER_CUSTOM_CONFIG: TeacherCustomConfigStore = {
  globalRule: { ...DEFAULT_TEACHER_QUESTION_RULE },
  themeRules: {},
  lessonRules: {},
  editedQuestions: {},
};

export interface ResolvedLessonQuestionsResult {
  questions: LessonQuestion[];
  effectiveRule: TeacherQuestionRule;
  scopeSource: TeacherConfigScope;
  hasLessonEdits: boolean;
  totalPoolCount: number;
  totalEnabledCount: number;
  matchingTypeCount: number;
  maxChoiceCountInLesson: number;
  shortfallMessage: string | null;
}

export interface LessonContent {
  contentId: string;
  themeId: string;
  themeName: string;
  stage: StageLevel;
  lessonNumber: number;
  title: string;
  textType?: TextGenre;
  textTypeLabel?: string;
  illustrationPath: string;
  illustrationAlt: string;
  paragraphs: PassageParagraph[];
  coreVocabulary: string[];
  keyInformation: string[];
  vocabularyItems: VocabularyItem[];
  questions: LessonQuestion[];
}

export interface QuestionAnswerRecord {
  questionId: string;
  answered: boolean;
  isObjective: boolean;
  isCorrect?: boolean;
  selectedValue?: string;
  updatedAt: string;
}

export interface LessonProgressRecord {
  contentId: string;
  completed: boolean;
  completedDates: string[];
  lastStudiedAt: string;
  answers: Record<string, QuestionAnswerRecord>;
}

export interface LearningProgressStore {
  lessons: Record<string, LessonProgressRecord>;
}

export interface PrintOptions {
  colorMode: 'color' | 'bw';
  includeIllustration: boolean;
  includeHighlights: boolean;
  includeAnswerKey: boolean;
  scaleMode: 'standard' | 'enlarged';
  includeVideoQr?: boolean;
}
