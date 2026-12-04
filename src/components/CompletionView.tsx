import React from 'react';
import { ArrowRight, Home, Printer, RotateCcw } from 'lucide-react';
import { LessonContent } from '../types/literacy';
import { ChadokLogo } from './ChadokLogo';

interface CompletionViewProps {
  lesson: LessonContent;
  hasNextLesson: boolean;
  onRetry: () => void;
  onNextLesson: () => void;
  onGoHome: () => void;
  onOpenPrint: () => void;
}

export const CompletionView: React.FC<CompletionViewProps> = ({
  lesson,
  hasNextLesson,
  onRetry,
  onNextLesson,
  onGoHome,
  onOpenPrint,
}) => {
  return (
    <section
      className="max-w-xl mx-auto py-8 sm:py-12"
      aria-labelledby="completion-heading"
    >
      <div className="cd-page rounded-2xl p-8 sm:p-10 text-center space-y-6">
        <div className="flex justify-center">
          <ChadokLogo size={64} decorative={false} />
        </div>

        <div className="space-y-2">
          <p className="text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>
            천천히 문해력 · 독해 기초편 · {lesson.themeName} {String(lesson.lessonNumber).padStart(2, '0')}. {lesson.title}
          </p>
          <h1 id="completion-heading" className="text-2xl sm:text-3xl font-bold tracking-tight">
            오늘도 한 걸음 성장했어요!
          </h1>
          <p className="text-base" style={{ color: 'var(--text-secondary)' }}>
            오늘의 독해를 마쳤어요.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          {hasNextLesson && (
            <button
              type="button"
              onClick={onNextLesson}
              className="cd-btn-primary min-h-[48px] px-5 rounded-xl font-bold text-sm sm:text-base inline-flex items-center gap-1.5 cursor-pointer"
            >
              다음 학습하기
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={onRetry}
            className="cd-btn-secondary min-h-[48px] px-4 rounded-xl font-bold text-sm sm:text-base inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            다시 학습하기
          </button>
          <button
            type="button"
            onClick={onOpenPrint}
            className="cd-btn-secondary min-h-[48px] px-4 rounded-xl font-bold text-sm sm:text-base inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            학습지 인쇄하기
          </button>
          <button
            type="button"
            onClick={onGoHome}
            className="cd-btn-secondary min-h-[48px] px-4 rounded-xl font-bold text-sm sm:text-base inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            홈으로 이동
          </button>
        </div>
      </div>
    </section>
  );
};
