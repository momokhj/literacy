import React, { useState } from 'react';
import { CheckCircle2, Info, Trash2, X } from 'lucide-react';
import { LearningProgressStore, LessonContent, ThemeItem } from '../types/literacy';
import { ChadokLogo } from './ChadokLogo';

interface ProgressModalProps {
  isOpen: boolean;
  themes: ThemeItem[];
  lessons: LessonContent[];
  progress: LearningProgressStore;
  onSelectLesson: (lessonId: string) => void;
  onResetAllProgress: () => void;
  onClose: () => void;
}

export const ProgressModal: React.FC<ProgressModalProps> = ({
  isOpen,
  themes,
  lessons,
  progress,
  onSelectLesson,
  onResetAllProgress,
  onClose,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isOpen) return null;

  const completedCount = lessons.filter((l) => progress.lessons[l.contentId]?.completed).length;
  const totalCount = lessons.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const activeThemes = themes.filter((t) => t.active);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.56)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="progress-modal-title"
    >
      <div className="cd-page w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ChadokLogo size={36} />
            <div>
              <h2 id="progress-modal-title" className="text-xl font-bold">
                나의 학습 기록
              </h2>
              <p className="text-sm tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                천천히 문해력 · 독해 기초편 · 전체 {completedCount} / {totalCount} 차시 완료 ({progressPercent}%)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cd-btn-secondary min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center cursor-pointer"
            aria-label="학습 기록 닫기"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-5">
          {activeThemes.map((theme) => {
            const themeLessons = lessons.filter((l) => l.themeId === theme.id);
            const themeCompleted = themeLessons.filter(
              (l) => progress.lessons[l.contentId]?.completed
            ).length;
            const themeOrderLabel = String(theme.order).padStart(2, '0');

            return (
              <section key={theme.id} className="space-y-2">
                <div
                  className="flex items-center justify-between pb-1.5"
                  style={{ borderBottom: '1px solid var(--border)' }}
                >
                  <h3 className="text-sm font-bold" style={{ color: 'var(--highlight-color)' }}>
                    {themeOrderLabel}. {theme.title}
                  </h3>
                  <span className="text-xs font-bold tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                    {themeCompleted} / {themeLessons.length} 완료
                  </span>
                </div>

                <div className="space-y-2">
                  {themeLessons.map((lesson) => {
                    const record = progress.lessons[lesson.contentId];
                    const isCompleted = Boolean(record?.completed);
                    const objectiveAnswers = record
                      ? Object.values(record.answers).filter((a) => a.isObjective && a.answered)
                      : [];
                    const correctCount = objectiveAnswers.filter((a) => a.isCorrect).length;
                    const lastDate = record?.completedDates?.length
                      ? record.completedDates[record.completedDates.length - 1]
                      : record?.lastStudiedAt
                        ? record.lastStudiedAt.slice(0, 10)
                        : null;
                    const numLabel = String(lesson.lessonNumber).padStart(2, '0');

                    return (
                      <div
                        key={lesson.contentId}
                        className="cd-subtle rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="space-y-0.5">
                          <div className="font-bold text-base">
                            {numLabel}. {lesson.title}
                          </div>
                          <div
                            className="text-xs sm:text-sm tabular-nums"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            {isCompleted ? (
                              <span
                                className="inline-flex items-center gap-1 font-bold"
                                style={{ color: 'var(--correct-fg)' }}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                완료
                              </span>
                            ) : record ? (
                              <span>학습 중</span>
                            ) : (
                              <span>학습 전</span>
                            )}
                            {lesson.textTypeLabel && (
                              <>
                                <span aria-hidden="true"> · </span>
                                <span>{lesson.textTypeLabel}</span>
                              </>
                            )}
                            {lastDate && (
                              <>
                                <span aria-hidden="true"> · </span>
                                <span>{lastDate}</span>
                              </>
                            )}
                            {objectiveAnswers.length > 0 && (
                              <>
                                <span aria-hidden="true"> · </span>
                                <span>
                                  객관식 {correctCount}/{objectiveAnswers.length} 정답
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            onSelectLesson(lesson.contentId);
                            onClose();
                          }}
                          className="cd-btn-secondary min-h-[42px] px-3.5 rounded-lg font-bold text-sm whitespace-nowrap cursor-pointer"
                        >
                          {isCompleted ? '다시 학습' : '학습하기'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        <div className="pt-3 space-y-3" style={{ borderTop: '1px solid var(--border)' }}>
          <div className="flex items-start gap-2 text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
            <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <p>학습 기록과 설정은 현재 기기의 브라우저에만 저장되며 외부로 전송되지 않습니다.</p>
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="cd-btn-secondary min-h-[42px] px-3.5 rounded-lg font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              학습 기록 초기화
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold">모든 학습 기록을 초기화할까요?</span>
              <button
                type="button"
                onClick={() => {
                  onResetAllProgress();
                  setConfirmReset(false);
                }}
                className="cd-btn-primary min-h-[40px] px-3.5 rounded-lg font-bold text-xs cursor-pointer"
              >
                초기화
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="cd-btn-secondary min-h-[40px] px-3.5 rounded-lg font-bold text-xs cursor-pointer"
              >
                취소
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
