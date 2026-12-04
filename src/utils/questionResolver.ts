import {
  ALL_QUESTION_CATEGORY_FILTERS,
  ChoiceOption,
  DEFAULT_TEACHER_QUESTION_RULE,
  LessonContent,
  LessonQuestion,
  QuestionCategoryFilter,
  QuestionType,
  ResolvedLessonQuestionsResult,
  TeacherConfigScope,
  TeacherCustomConfigStore,
  TeacherQuestionRule,
  TeacherSettings,
} from '../types/literacy';

export interface VisualSymbolOption {
  id: string;
  label: string;
  category: string;
}

export const VISUAL_SYMBOL_CATALOG: VisualSymbolOption[] = [
  { id: 'family', label: '가족', category: '사람·가족' },
  { id: 'mom', label: '엄마', category: '사람·가족' },
  { id: 'dad', label: '아빠', category: '사람·가족' },
  { id: 'grandma', label: '할머니', category: '사람·가족' },
  { id: 'sibling', label: '형제·자매', category: '사람·가족' },
  { id: 'friends', label: '친구들', category: '사람·가족' },
  { id: 'introduce', label: '인사·소개', category: '사람·가족' },
  { id: 'together', label: '함께하기', category: '사람·가족' },
  { id: 'help', label: '도움', category: '사람·가족' },
  { id: 'school', label: '학교', category: '학교·장소' },
  { id: 'classroom', label: '교실', category: '학교·장소' },
  { id: 'house', label: '집', category: '학교·장소' },
  { id: 'park', label: '공원', category: '학교·장소' },
  { id: 'hospital', label: '병원', category: '학교·장소' },
  { id: 'neighborhood', label: '동네 가게', category: '학교·장소' },
  { id: 'market-stall', label: '시장', category: '학교·장소' },
  { id: 'playground-slide', label: '놀이터', category: '학교·장소' },
  { id: 'bus-stop', label: '버스 정류장', category: '학교·장소' },
  { id: 'crosswalk', label: '횡단보도', category: '학교·장소' },
  { id: 'location-pin', label: '장소 표시', category: '학교·장소' },
  { id: 'backpack', label: '가방', category: '물건·생활' },
  { id: 'pencil', label: '연필', category: '물건·생활' },
  { id: 'eraser', label: '지우개', category: '물건·생활' },
  { id: 'notebook', label: '공책', category: '물건·생활' },
  { id: 'reading-book', label: '책 읽기', category: '물건·생활' },
  { id: 'slippers', label: '실내화', category: '물건·생활' },
  { id: 'name-tag', label: '이름표', category: '물건·생활' },
  { id: 'gift-box', label: '선물 상자', category: '물건·생활' },
  { id: 'letter-envelope', label: '편지', category: '물건·생활' },
  { id: 'mailbox', label: '우체통', category: '물건·생활' },
  { id: 'basket', label: '바구니', category: '물건·생활' },
  { id: 'towel', label: '수건', category: '물건·생활' },
  { id: 'fridge', label: '냉장고', category: '물건·생활' },
  { id: 'paper', label: '종이', category: '물건·생활' },
  { id: 'clothes-shirt', label: '옷', category: '물건·생활' },
  { id: 'winter-gloves', label: '장갑', category: '물건·생활' },
  { id: 'umbrella', label: '우산', category: '물건·생활' },
  { id: 'blocks', label: '블록 놀이', category: '놀이·활동' },
  { id: 'soccer', label: '축구공', category: '놀이·활동' },
  { id: 'drawing', label: '그림 그리기', category: '놀이·활동' },
  { id: 'singing', label: '노래하기', category: '놀이·활동' },
  { id: 'swimming', label: '수영', category: '놀이·활동' },
  { id: 'jump-rope', label: '줄넘기', category: '놀이·활동' },
  { id: 'walk', label: '산책', category: '놀이·활동' },
  { id: 'celebrate', label: '축하', category: '놀이·활동' },
  { id: 'treasure-box', label: '보물 상자', category: '놀이·활동' },
  { id: 'map-scroll', label: '지도', category: '놀이·활동' },
  { id: 'clue-magnifier', label: '돋보기', category: '놀이·활동' },
  { id: 'cake-age', label: '케이크', category: '음식' },
  { id: 'sandwich', label: '샌드위치', category: '음식' },
  { id: 'noodles', label: '국수', category: '음식' },
  { id: 'gimbap', label: '김밥', category: '음식' },
  { id: 'strawberry', label: '딸기', category: '음식' },
  { id: 'apple', label: '사과', category: '음식' },
  { id: 'watermelon', label: '수박', category: '음식' },
  { id: 'baker-bread', label: '빵', category: '음식' },
  { id: 'meal-tray', label: '급식판', category: '음식' },
  { id: 'nutrition-bowl', label: '영양 밥그릇', category: '음식' },
  { id: 'fresh-fruit', label: '과일 바구니', category: '음식' },
  { id: 'soap-bubbles', label: '비누·거품', category: '건강·안전' },
  { id: 'water-drop', label: '물방울', category: '건강·안전' },
  { id: 'tooth-brush', label: '양치질', category: '건강·안전' },
  { id: 'traffic-light', label: '신호등', category: '건강·안전' },
  { id: 'safety-shield', label: '안전 방패', category: '건강·안전' },
  { id: 'moon-sleep', label: '잠·밤하늘', category: '건강·안전' },
  { id: 'order-line', label: '줄 서기', category: '건강·안전' },
  { id: 'health', label: '구급상자', category: '건강·안전' },
  { id: 'sprout', label: '새싹', category: '자연·계절' },
  { id: 'plant-stem', label: '화분·줄기', category: '자연·계절' },
  { id: 'flower-bud', label: '꽃봉오리', category: '자연·계절' },
  { id: 'big-tree', label: '큰 나무', category: '자연·계절' },
  { id: 'sun-warm', label: '따뜻한 해', category: '자연·계절' },
  { id: 'breeze-wind', label: '바람', category: '자연·계절' },
  { id: 'thermometer', label: '온도계', category: '자연·계절' },
  { id: 'maple-leaf', label: '단풍잎', category: '자연·계절' },
  { id: 'acorn', label: '도토리', category: '자연·계절' },
  { id: 'snowflake', label: '눈송이', category: '자연·계절' },
  { id: 'snowman', label: '눈사람', category: '자연·계절' },
  { id: 'animals', label: '강아지·고양이', category: '자연·계절' },
  { id: 'calendar-date', label: '달력', category: '시간·기호' },
  { id: 'clock-morning', label: '아침 시계', category: '시간·기호' },
  { id: 'clock-afternoon', label: '오후 시계', category: '시간·기호' },
  { id: 'love', label: '하트·사랑', category: '시간·기호' },
  { id: 'star', label: '별', category: '시간·기호' },
  { id: 'check-confirm', label: '확인 체크', category: '시간·기호' },
  { id: 'experience-bus', label: '체험 버스', category: '시간·기호' },
  { id: 'car', label: '자동차', category: '시간·기호' },
  { id: 'delivery-bike', label: '배달 자전거', category: '시간·기호' },
];

export function getQuestionCategory(type: QuestionType): QuestionCategoryFilter {
  if (type === 'mainIdea') return 'choice';
  return type;
}

export function getDefaultPrintFormat(type: QuestionType): LessonQuestion['printFormat'] {
  switch (type) {
    case 'pictureChoice':
      return 'pictureCheckbox';
    case 'wordPictureMatch':
      return 'matchLines';
    case 'coloring':
      return 'coloringShape';
    case 'writing':
      return 'tracingGrid';
    case 'ox':
      return 'oxChoice';
    case 'fillBlank':
      return 'fillBlank';
    case 'orderSequence':
      return 'orderBoxes';
    case 'wordInput':
      return 'shortInput';
    case 'choice':
    case 'mainIdea':
    default:
      return 'checkbox';
  }
}

/**
 * Deterministic 32-bit FNV-1a string hash.
 */
function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Deterministic Mulberry32 PRNG.
 */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deterministic Fisher-Yates shuffle so option order stays completely stable
 * across re-renders and identical between learning screen and print worksheet.
 */
export function deterministicShuffle<T>(items: T[], seedKey: string): T[] {
  const result = [...items];
  const rand = mulberry32(hashString(seedKey));
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Resolves the effective TeacherQuestionRule for a given lesson following strict precedence:
 * Individual Lesson > Theme > Global > Default.
 */
export function getEffectiveTeacherRule(
  lesson: Pick<LessonContent, 'contentId' | 'themeId'>,
  config: TeacherCustomConfigStore
): { rule: TeacherQuestionRule; scopeSource: TeacherConfigScope } {
  const themeOverride = config.themeRules[lesson.themeId];
  const lessonOverride = config.lessonRules[lesson.contentId];

  const hasThemeOverride = Boolean(themeOverride && Object.keys(themeOverride).length > 0);
  const hasLessonOverride = Boolean(lessonOverride && Object.keys(lessonOverride).length > 0);

  const merged: TeacherQuestionRule = {
    ...DEFAULT_TEACHER_QUESTION_RULE,
    ...config.globalRule,
    ...(hasThemeOverride ? themeOverride : {}),
    ...(hasLessonOverride ? lessonOverride : {}),
  };

  const safeEnabledTypes =
    merged.enabledTypes && merged.enabledTypes.length > 0
      ? merged.enabledTypes
      : [...ALL_QUESTION_CATEGORY_FILTERS];

  const rule: TeacherQuestionRule = {
    choiceCount:
      merged.choiceCount === 2 ||
      merged.choiceCount === 3 ||
      merged.choiceCount === 4 ||
      merged.choiceCount === 5
        ? merged.choiceCount
        : 2,
    questionCount: Math.min(10, Math.max(1, Math.round(merged.questionCount || 5))),
    enabledTypes: safeEnabledTypes,
    optionOrder: merged.optionOrder === 'random' ? 'random' : 'default',
    shuffleSeed: merged.shuffleSeed || 1,
  };

  const scopeSource: TeacherConfigScope = hasLessonOverride
    ? 'lesson'
    : hasThemeOverride
      ? 'theme'
      : 'global';

  return { rule, scopeSource };
}

/**
 * Selects options for a question guaranteeing:
 * - Correct answer is NEVER dropped.
 * - Duplicate option labels are filtered out.
 * - OX questions remain strictly 2 choices.
 * - pictureChoice expands only up to options that have picture assets (`imageId`).
 * - Applies deterministic order (`default` preserves original relative order; `random` shuffles stably).
 */
export function resolveQuestionOptions(
  question: LessonQuestion,
  rule: TeacherQuestionRule,
  lessonId: string
): LessonQuestion {
  if (question.type === 'ox') {
    return question;
  }

  if (
    question.type !== 'choice' &&
    question.type !== 'mainIdea' &&
    question.type !== 'fillBlank' &&
    question.type !== 'pictureChoice'
  ) {
    return question;
  }

  const rawOptions = question.options || [];
  if (rawOptions.length === 0) return question;

  // Deduplicate by normalized label while keeping the correct option first if collision occurs
  const correctOpt =
    rawOptions.find((o) => o.id === question.correctAnswer) || rawOptions[0];
  const seenLabels = new Set<string>();
  const seenIds = new Set<string>();
  const normalizedLabel = (s: string) => s.replace(/\s+/g, '').toLowerCase();

  // For pictureChoice, only consider options that actually have picture assets
  const candidatePool: ChoiceOption[] =
    question.type === 'pictureChoice'
      ? rawOptions.filter((o) => Boolean(o.imageId) || o.id === correctOpt.id)
      : rawOptions;

  // Reserve the correct answer so it is never lost
  seenIds.add(correctOpt.id);
  seenLabels.add(normalizedLabel(correctOpt.label));

  const targetCount = Math.min(rule.choiceCount, candidatePool.length);
  const selectedIds = new Set<string>([correctOpt.id]);

  for (const opt of candidatePool) {
    if (selectedIds.size >= targetCount) break;
    if (seenIds.has(opt.id)) continue;
    const norm = normalizedLabel(opt.label);
    if (!norm || seenLabels.has(norm)) continue;
    seenIds.add(opt.id);
    seenLabels.add(norm);
    selectedIds.add(opt.id);
  }

  // Keep original relative order first
  let finalOptions = candidatePool.filter((o) => selectedIds.has(o.id));

  if (rule.optionOrder === 'random' && finalOptions.length > 1) {
    finalOptions = deterministicShuffle(
      finalOptions,
      `${lessonId}:${question.id}:${rule.choiceCount}:${rule.shuffleSeed}`
    );
  }

  return {
    ...question,
    options: finalOptions,
    correctAnswer: correctOpt.id,
  };
}

/**
 * Full teacher-customized question resolution pipeline used identically
 * by ReadingLessonScreen, PrintableWorkbook, and Editor Preview.
 */
export function resolveLessonQuestionsWithConfig(
  lesson: LessonContent,
  studentSettings: TeacherSettings,
  teacherConfig: TeacherCustomConfigStore
): ResolvedLessonQuestionsResult {
  const { rule: effectiveRule, scopeSource } = getEffectiveTeacherRule(lesson, teacherConfig);
  const hasLessonEdits = Boolean(teacherConfig.editedQuestions[lesson.contentId]);
  const baseQuestions = hasLessonEdits
    ? teacherConfig.editedQuestions[lesson.contentId]
    : lesson.questions;

  const totalPoolCount = baseQuestions.length;
  const enabledBase = baseQuestions.filter((q) => q.enabled !== false);
  const totalEnabledCount = enabledBase.length;

  const choiceAllowed = effectiveRule.enabledTypes.includes('choice');

  // Apply student accessibility substitutions (writing/coloring -> alternative choice)
  // only when choice is allowed in teacher filter so an explicit writing-only/coloring-only filter still works.
  const substituted: LessonQuestion[] = enabledBase.map((q) => {
    if (
      q.type === 'writing' &&
      !studentSettings.enableWriting &&
      choiceAllowed &&
      !hasLessonEdits &&
      q.alternativeQuestion
    ) {
      return {
        ...q,
        type: 'choice',
        domain: 'vocabulary',
        prompt: q.alternativeQuestion.prompt,
        simplePrompt: q.alternativeQuestion.simplePrompt,
        options: q.alternativeQuestion.options,
        correctAnswer: q.alternativeQuestion.correctAnswer,
        evidenceSentenceId: q.alternativeQuestion.evidenceSentenceId,
        hint: q.alternativeQuestion.hint,
        printFormat: q.alternativeQuestion.printFormat,
      };
    }
    if (
      q.type === 'coloring' &&
      !studentSettings.enableColoring &&
      choiceAllowed &&
      !hasLessonEdits &&
      q.alternativeQuestion
    ) {
      return {
        ...q,
        type: 'choice',
        domain: 'factual',
        prompt: q.alternativeQuestion.prompt,
        simplePrompt: q.alternativeQuestion.simplePrompt,
        options: q.alternativeQuestion.options,
        correctAnswer: q.alternativeQuestion.correctAnswer,
        evidenceSentenceId: q.alternativeQuestion.evidenceSentenceId,
        hint: q.alternativeQuestion.hint,
        printFormat: q.alternativeQuestion.printFormat,
      };
    }
    return q;
  });

  // Filter by teacher-enabled question categories
  const filteredByType = substituted.filter((q) =>
    effectiveRule.enabledTypes.includes(getQuestionCategory(q.type))
  );
  const matchingTypeCount = filteredByType.length;

  // Determine selected subset up to effectiveRule.questionCount (never duplicate!)
  let selectedQuestions: LessonQuestion[];
  if (filteredByType.length <= effectiveRule.questionCount) {
    selectedQuestions = filteredByType;
  } else if (hasLessonEdits) {
    // Respect teacher's custom order directly
    selectedQuestions = filteredByType.slice(0, effectiveRule.questionCount);
  } else {
    // For default content, preserve the mainIdea question if present when slicing down
    const mainIdeaQ = filteredByType.find((q) => q.type === 'mainIdea' || q.domain === 'mainIdea');
    if (mainIdeaQ && effectiveRule.questionCount >= 2) {
      const others = filteredByType.filter((q) => q !== mainIdeaQ);
      const keepOthers = others.slice(0, effectiveRule.questionCount - 1);
      selectedQuestions = [...keepOthers, mainIdeaQ];
    } else {
      selectedQuestions = filteredByType.slice(0, effectiveRule.questionCount);
    }
  }

  // Apply choice count & option order deterministically
  const resolvedQuestions = selectedQuestions.map((q) =>
    resolveQuestionOptions(q, effectiveRule, lesson.contentId)
  );

  // Compute max choice count actually supported in this lesson's MC questions
  const maxChoiceCountInLesson = enabledBase.reduce((max, q) => {
    if (q.type === 'choice' || q.type === 'mainIdea' || q.type === 'fillBlank') {
      return Math.max(max, q.options?.length || 0);
    }
    return max;
  }, 2);

  let shortfallMessage: string | null = null;
  if (resolvedQuestions.length === 0) {
    shortfallMessage =
      '선택한 문제 유형에 해당하는 문항이 이 차시에 없습니다. 교사 맞춤 설정에서 다른 유형을 함께 선택해 주세요.';
  } else if (resolvedQuestions.length < effectiveRule.questionCount) {
    if (matchingTypeCount < totalEnabledCount) {
      shortfallMessage = `설정된 ${effectiveRule.questionCount}문항 중 선택한 문제 유형으로 제공 가능한 ${resolvedQuestions.length}문항을 표시하고 있습니다.`;
    } else {
      shortfallMessage = `이 차시에 준비된 ${resolvedQuestions.length}문항을 모두 표시하고 있습니다. (설정: ${effectiveRule.questionCount}문항)`;
    }
  }

  return {
    questions: resolvedQuestions,
    effectiveRule,
    scopeSource,
    hasLessonEdits,
    totalPoolCount,
    totalEnabledCount,
    matchingTypeCount,
    maxChoiceCountInLesson,
    shortfallMessage,
  };
}
