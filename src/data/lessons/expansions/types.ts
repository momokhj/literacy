import { ChoiceOption, LessonContent, LessonQuestion } from '../../../types/literacy';

export interface LessonQuestionExpansion {
  /** Additional distractors to append to existing choice/mainIdea/fillBlank/pictureChoice questions by questionId */
  extraOptions?: Record<string, ChoiceOption[]>;
  /** Additional distractors to append to existing alternativeQuestion.options by questionId */
  extraAltOptions?: Record<string, ChoiceOption[]>;
  /** Additional questions (Q6~Q10) to bring each lesson pool up to 10 questions */
  extraQuestions: LessonQuestion[];
}

export type LessonExpansionMap = Record<string, LessonQuestionExpansion>;

function mergeUniqueOptions(
  base: ChoiceOption[] | undefined,
  extras: ChoiceOption[] | undefined
): ChoiceOption[] | undefined {
  if (!base) return base;
  if (!extras || extras.length === 0) return base;

  const seenIds = new Set(base.map((opt) => opt.id));
  const seenLabels = new Set(base.map((opt) => opt.label.trim()));
  const merged = [...base];

  for (const extra of extras) {
    const trimmedLabel = extra.label.trim();
    if (!trimmedLabel || seenLabels.has(trimmedLabel)) continue;
    let uniqueId = extra.id;
    let suffix = 1;
    while (seenIds.has(uniqueId)) {
      uniqueId = `${extra.id}_${suffix++}`;
    }
    seenIds.add(uniqueId);
    seenLabels.add(trimmedLabel);
    merged.push({ ...extra, id: uniqueId });
  }

  return merged;
}

export function applyLessonExpansion(
  lesson: LessonContent,
  expansion?: LessonQuestionExpansion
): LessonContent {
  if (!expansion) return lesson;

  const expandedBaseQuestions: LessonQuestion[] = lesson.questions.map((question) => {
    const nextOptions = mergeUniqueOptions(
      question.options,
      expansion.extraOptions?.[question.id]
    );
    const nextAlt =
      question.alternativeQuestion && expansion.extraAltOptions?.[question.id]
        ? {
            ...question.alternativeQuestion,
            options:
              mergeUniqueOptions(
                question.alternativeQuestion.options,
                expansion.extraAltOptions[question.id]
              ) ?? question.alternativeQuestion.options,
          }
        : question.alternativeQuestion;

    if (nextOptions === question.options && nextAlt === question.alternativeQuestion) {
      return question;
    }

    return {
      ...question,
      options: nextOptions,
      alternativeQuestion: nextAlt,
    };
  });

  const seenQuestionIds = new Set(expandedBaseQuestions.map((q) => q.id));
  const uniqueExtraQuestions = expansion.extraQuestions.filter((q) => {
    if (seenQuestionIds.has(q.id)) return false;
    seenQuestionIds.add(q.id);
    return true;
  });

  return {
    ...lesson,
    questions: [...expandedBaseQuestions, ...uniqueExtraQuestions],
  };
}
