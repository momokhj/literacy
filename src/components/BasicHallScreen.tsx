import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardEdit } from 'lucide-react';
import { LearningProgressStore, LessonContent, ThemeItem } from '../types/literacy';
import { VisualSymbol } from './VisualSymbols';

interface BasicHallScreenProps {
  themes: ThemeItem[];
  allLessons: LessonContent[];
  progress: LearningProgressStore;
  onBackHome: () => void;
  onSelectTheme: (themeId: string) => void;
  onOpenProgress: () => void;
  onOpenTeacherConfig: () => void;
}

export const BasicHallScreen: React.FC<BasicHallScreenProps> = ({
  themes,
  allLessons,
  progress,
  onBackHome,
  onSelectTheme,
  onOpenProgress,
  onOpenTeacherConfig,
}) => {
  const activeThemes = themes.filter((t) => t.active);
  const completedCount = allLessons.filter((l) => progress.lessons[l.contentId]?.completed).length;
  const totalActive = allLessons.length;

  return (
    <div className="space-y-7 max-w-6xl mx-auto">
      {/* Top Navigation & Hall Tools */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={onBackHome}
            className="cd-btn-secondary min-h-[44px] px-3.5 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>홈으로</span>
          </button>
          <span className="text-xs sm:text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
            홈 · 독해 기초편
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenProgress}
            className="cd-btn-secondary min-h-[42px] px-3.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer"
          >
            학습 기록 ({completedCount}/{totalActive})
          </button>
          <button
            type="button"
            onClick={onOpenTeacherConfig}
            className="cd-btn-secondary min-h-[42px] px-3.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <ClipboardEdit className="w-4 h-4" aria-hidden="true" />
            <span>교사 맞춤 설정</span>
          </button>
        </div>
      </div>

      {/* Basic Reading Hall Header */}
      <section className="space-y-1.5 pb-3" style={{ borderBottom: '1px solid var(--border)' }}>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">독해 기초편</h1>
        <p className="text-sm sm:text-base" style={{ color: 'var(--text-secondary)' }}>
          차근차근 읽고 이해해요. 대주제를 선택하면 세부 독해 학습을 시작할 수 있습니다.
        </p>
      </section>

      {/* Active Curriculum Theme Cards */}
      <section aria-label="독해 기초편 대주제">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {activeThemes.map((theme) => {
            const numLabel = String(theme.order).padStart(2, '0');
            const themeLessons = allLessons.filter((l) => l.themeId === theme.id);
            const themeCompleted = themeLessons.filter(
              (l) => progress.lessons[l.contentId]?.completed
            ).length;
            const themeTotal = themeLessons.length;

            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => onSelectTheme(theme.id)}
                className="cd-page rounded-2xl overflow-hidden text-left flex flex-col transition-colors cursor-pointer group"
                style={{ borderWidth: '2px', borderColor: 'var(--accent)' }}
              >
                <div
                  className="w-full aspect-[4/3] overflow-hidden"
                  style={{ backgroundColor: 'var(--bg-sage)' }}
                >
                  {theme.coverImage ? (
                    <img
                      src={theme.coverImage}
                      alt={theme.coverAlt || theme.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <VisualSymbol symbolId={theme.iconKey} alt={theme.title} size={76} />
                    </div>
                  )}
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <div
                      className="text-xs font-bold tabular-nums"
                      style={{ color: 'var(--highlight-color)' }}
                    >
                      {numLabel} · {themeCompleted}/{themeTotal} 완료
                    </div>
                    <h2 className="text-lg font-bold">{theme.title}</h2>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      {theme.description}
                    </p>
                  </div>

                  <div
                    className="pt-1 flex items-center justify-between text-sm font-bold"
                    style={{ color: 'var(--highlight-color)' }}
                  >
                    <span>학습 시작하기</span>
                    {themeTotal > 0 && themeCompleted === themeTotal ? (
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
