import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Film,
  Printer,
  Settings2,
} from 'lucide-react';
import { LearningProgressStore } from '../types/literacy';
import { StoryCategory, StoryCategoryId, StoryContent, StoryOverride } from '../types/story';
import { parseYouTubeInput } from '../utils/youtube';
import { StoryArtwork, isStoryImagePending } from './StoryArtwork';

interface StoryHallScreenProps {
  categories: StoryCategory[];
  stories: StoryContent[];
  overrides: Record<string, StoryOverride>;
  progress: LearningProgressStore;
  onBackHome: () => void;
  onSelectStory: (contentId: string) => void;
  onPrintStory: (contentId: string) => void;
  onOpenStoryManager: (contentId?: string) => void;
}

export const StoryHallScreen: React.FC<StoryHallScreenProps> = ({
  categories,
  stories,
  overrides,
  progress,
  onBackHome,
  onSelectStory,
  onPrintStory,
  onOpenStoryManager,
}) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<StoryCategoryId>('korean-folktale');

  const visibleStories = stories.filter((s) => s.categoryId === selectedCategoryId);
  const completedCount = visibleStories.filter(
    (s) => progress.lessons[s.contentId]?.completed
  ).length;
  const videoRegisteredCount = visibleStories.filter((s) => {
    const parsed = parseYouTubeInput(s.youtubeUrl);
    return s.videoEnabled !== false && !parsed.isEmpty && parsed.valid;
  }).length;

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Top Back Navigation & Action Strip */}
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
            홈 · 전래동화편
          </span>
        </div>

        <button
          type="button"
          onClick={() => onOpenStoryManager(visibleStories[0]?.contentId)}
          className="cd-btn-primary min-h-[44px] px-4 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
        >
          <Settings2 className="w-4 h-4" aria-hidden="true" />
          교사 영상·콘텐츠 관리
        </button>
      </div>

      {/* Folktale Hall Editorial Header */}
      <section
        className="cd-page rounded-2xl p-6 sm:p-8"
        aria-labelledby="story-hall-heading"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div className="space-y-2">
            <div className="text-xs sm:text-sm font-bold" style={{ color: 'var(--highlight-color)' }}>
              이야기 보따리 · 보고, 읽고, 생각해요
            </div>
            <h1 id="story-hall-heading" className="text-3xl sm:text-4xl font-bold tracking-tight">
              전래동화편
            </h1>
            <p className="text-sm sm:text-base max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
              동화 영상을 보고 쉬운 글로 다시 읽고 문제를 풀며 이야기를 깊이 이해해요.
              원하는 전래동화를 선택해 바로 학습하거나 활동지를 인쇄할 수 있습니다.
            </p>
          </div>

          <div
            className="text-xs sm:text-sm font-semibold tabular-nums shrink-0 space-y-1 md:text-right"
            style={{ color: 'var(--text-secondary)' }}
          >
            <div>
              학습 완료 {completedCount} / {visibleStories.length}편
            </div>
            <div>
              영상 준비 {videoRegisteredCount} / {visibleStories.length}편
            </div>
          </div>
        </div>
      </section>

      {/* Extensible Story Category Selector */}
      <section aria-label="동화 갈래 선택" className="space-y-3">
        <div
          className="flex flex-wrap items-center gap-2 pb-3"
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          {categories
            .filter((cat) => cat.active)
            .map((cat) => {
              const isSelected = cat.id === selectedCategoryId;

              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedCategoryId(cat.id)}
                  className={`min-h-[42px] px-4 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                    isSelected ? 'cd-btn-primary' : 'cd-btn-secondary'
                  }`}
                >
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  <span>{cat.title}</span>
                  <span className="opacity-85 tabular-nums">({visibleStories.length}편)</span>
                </button>
              );
            })}
        </div>

        <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
          1단계 이야기 보기 → 2단계 이야기 읽기 → 3단계 이야기 이해하기 → 4단계 A4 이야기 활동지 순서로 차근차근 학습합니다.
        </p>
      </section>

      {/* 12 Korean Folktale Cards Grid (PC 3-column layout) */}
      <section aria-label="한국 전래동화 목록">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleStories.map((story) => {
            const numLabel = String(story.storyNumber).padStart(2, '0');
            const isCompleted = Boolean(progress.lessons[story.contentId]?.completed);
            const parsedVideo = parseYouTubeInput(story.youtubeUrl);
            const isVideoEnabled = story.videoEnabled !== false;
            const hasVideo = isVideoEnabled && !parsedVideo.isEmpty && parsedVideo.valid;
            const isCustomized = Boolean(overrides[story.contentId]);
            const isImagePending = isStoryImagePending(story.illustrationPath);

            return (
              <article
                key={story.contentId}
                className="cd-page rounded-2xl overflow-hidden flex flex-col justify-between"
                style={{
                  borderWidth: isCompleted ? '2px' : '1px',
                  borderColor: isCompleted ? 'var(--accent)' : 'var(--border)',
                }}
              >
                <div>
                  {/* Story Representative Illustration */}
                  {isImagePending ? (
                    <div
                      className="w-full aspect-[4/3] overflow-hidden"
                      style={{ backgroundColor: 'var(--bg-subtle)' }}
                    >
                      <StoryArtwork
                        src={story.illustrationPath}
                        alt={story.illustrationAlt}
                        className="w-full h-full"
                        onUploadClick={() => onOpenStoryManager(story.contentId)}
                      />
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectStory(story.contentId)}
                      className="w-full aspect-[4/3] block overflow-hidden cursor-pointer text-left"
                      style={{ backgroundColor: 'var(--bg-sage)' }}
                      aria-label={`${story.title} 학습 시작하기`}
                    >
                      <StoryArtwork
                        src={story.illustrationPath}
                        alt={story.illustrationAlt}
                        className="w-full h-full"
                      />
                    </button>
                  )}

                  {/* Story Metadata & Title */}
                  <div className="p-4 sm:p-5 space-y-2">
                    <div
                      className="flex items-center justify-between gap-2 text-xs font-bold tabular-nums"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      <span className="inline-flex items-center gap-1.5 flex-wrap">
                        <span style={{ color: 'var(--highlight-color)' }}>{numLabel}편</span>
                        <span>·</span>
                        <span
                          className="inline-flex items-center gap-1"
                          style={{
                            color: hasVideo ? 'var(--accent)' : 'var(--text-muted)',
                          }}
                        >
                          <Film className="w-3.5 h-3.5" aria-hidden="true" />
                          {!isVideoEnabled ? '영상 숨김' : hasVideo ? '영상 준비됨' : '영상 등록 전'}
                        </span>
                        {isImagePending && (
                          <>
                            <span>·</span>
                            <span style={{ color: 'var(--highlight-color)' }}>이미지 교체 필요</span>
                          </>
                        )}
                        {isCustomized && (
                          <>
                            <span>·</span>
                            <span style={{ color: 'var(--highlight-color)' }}>교사 수정</span>
                          </>
                        )}
                      </span>

                      {isCompleted && (
                        <span
                          className="inline-flex items-center gap-1 shrink-0"
                          style={{ color: 'var(--accent)' }}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          완료
                        </span>
                      )}
                    </div>

                    <h2 className="text-lg sm:text-xl font-bold leading-snug">
                      {story.title}
                    </h2>

                    <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {story.subtitle}
                    </p>

                    <div className="text-xs pt-0.5" style={{ color: 'var(--text-muted)' }}>
                      핵심 어휘: {story.coreVocabulary.join(' · ')}
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div
                  className="px-4 sm:px-5 pb-4 pt-3 flex items-center gap-2"
                  style={{ borderTop: '1px solid var(--border)' }}
                >
                  <button
                    type="button"
                    onClick={() => onSelectStory(story.contentId)}
                    className="cd-btn-primary flex-1 min-h-[42px] px-3 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <span>학습하기</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onPrintStory(story.contentId)}
                    className="cd-btn-secondary min-h-[42px] px-3 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                    aria-label={`${story.title} A4 활동지 인쇄`}
                  >
                    <Printer className="w-4 h-4" aria-hidden="true" />
                    <span>활동지</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenStoryManager(story.contentId)}
                    className="cd-btn-secondary min-h-[42px] px-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center whitespace-nowrap cursor-pointer"
                    aria-label={`${story.title} 영상 및 콘텐츠 편집`}
                    title="영상·콘텐츠 편집"
                  >
                    <Settings2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
