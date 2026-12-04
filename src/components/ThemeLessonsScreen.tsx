import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardEdit, Printer } from 'lucide-react';
import {
  LearningProgressStore,
  LessonContent,
  TeacherCustomConfigStore,
  ThemeItem,
} from '../types/literacy';
import { getEffectiveTeacherRule } from '../utils/questionResolver';

interface ThemeLessonsScreenProps {
  theme: ThemeItem;
  lessons: LessonContent[];
  progress: LearningProgressStore;
  teacherConfig: TeacherCustomConfigStore;
  onBackToBasicHall: () => void;
  onSelectLesson: (contentId: string) => void;
  onPrintLesson: (contentId: string) => void;
  onOpenThemeConfig: () => void;
}

export const ThemeLessonsScreen: React.FC<ThemeLessonsScreenProps> = ({
  theme,
  lessons,
  progress,
  teacherConfig,
  onBackToBasicHall,
  onSelectLesson,
  onPrintLesson,
  onOpenThemeConfig,
}) => {
  const completedCount = lessons.filter((l) => progress.lessons[l.contentId]?.completed).length;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={onBackToBasicHall}
            className="cd-btn-secondary min-h-[44px] px-3.5 rounded-xl font-bold text-sm inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>독해 기초편</span>
          </button>
          <span className="text-xs sm:text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
            홈 · 독해 기초편 · {theme.title}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-sm font-bold tabular-nums" style={{ color: 'var(--text-secondary)' }}>
            {completedCount} / {lessons.length} 완료
          </span>
          <button
            type="button"
            onClick={onOpenThemeConfig}
            className="cd-btn-secondary min-h-[40px] px-3 rounded-xl font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <ClipboardEdit className="w-4 h-4" aria-hidden="true" />
            이 대주제 문제 설정
          </button>
        </div>
      </div>

      <div className="space-y-1 pb-3" style={{ borderBottom: '1px solid var(--border)' }}>
        <h1 className="text-2xl sm:text-3xl font-bold">{theme.title}</h1>
        <p className="text-sm sm:text-base" style={{ color: 'var(--text-secondary)' }}>
          {theme.description} 원하는 차시를 선택해 학습하거나 인쇄할 수 있어요.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {lessons.map((lesson) => {
          const record = progress.lessons[lesson.contentId];
          const isCompleted = Boolean(record?.completed);
          const numLabel = String(lesson.lessonNumber).padStart(2, '0');
          const { rule } = getEffectiveTeacherRule(lesson, teacherConfig);
          const hasEdits = Boolean(teacherConfig.editedQuestions[lesson.contentId]);

          return (
            <article
              key={lesson.contentId}
              className="cd-page rounded-2xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div
                  className="w-full aspect-[4/3] overflow-hidden"
                  style={{ backgroundColor: 'var(--bg-subtle)' }}
                >
                  <img
                    src={lesson.illustrationPath}
                    alt={lesson.illustrationAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold tabular-nums">
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {numLabel}차시
                      {lesson.textTypeLabel ? ` · ${lesson.textTypeLabel}` : ''}
                    </span>
                    {isCompleted ? (
                      <span
                        className="inline-flex items-center gap-1"
                        style={{ color: 'var(--correct-fg)' }}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        완료
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)' }}>학습 전</span>
                    )}
                  </div>

                  <h2 className="text-lg font-bold">
                    {numLabel}. {lesson.title}
                  </h2>

                  <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                    주요 단어 · {lesson.coreVocabulary.join(', ')}
                  </p>

                  <p className="text-[11px] font-medium tabular-nums" style={{ color: 'var(--text-muted)' }}>
                    {rule.questionCount}문항 · {rule.choiceCount}지선다
                    {hasEdits ? ' · 교사 편집됨' : ''}
                  </p>
                </div>
              </div>

              <div className="px-4 pb-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSelectLesson(lesson.contentId)}
                  className="cd-btn-primary flex-1 min-h-[46px] px-4 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <span>{isCompleted ? '다시 학습하기' : '학습하기'}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onPrintLesson(lesson.contentId)}
                  className="cd-btn-secondary min-w-[46px] min-h-[46px] rounded-xl flex items-center justify-center cursor-pointer"
                  aria-label={`${numLabel}. ${lesson.title} A4 학습지 인쇄`}
                  title="A4 학습지 인쇄"
                >
                  <Printer className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
