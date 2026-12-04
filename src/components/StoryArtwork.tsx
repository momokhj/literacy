import React, { useEffect, useState } from 'react';
import { BookOpen, ImagePlus, Upload } from 'lucide-react';

interface StoryArtworkProps {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  forPrint?: boolean;
  compact?: boolean;
  onUploadClick?: () => void;
}

/**
 * Returns true when a story does not yet have a picture-book raster illustration
 * and requires image generation or direct teacher upload.
 */
export function isStoryImagePending(src?: string | null): boolean {
  if (!src) return true;
  const trimmed = src.trim();
  return !trimmed || trimmed.startsWith('needs-image:') || trimmed.startsWith('svg:');
}

export const StoryArtwork: React.FC<StoryArtworkProps> = ({
  src,
  alt,
  className = '',
  style,
  forPrint = false,
  compact = false,
  onUploadClick,
}) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  if (isStoryImagePending(src)) {
    return (
      <div
        role="img"
        aria-label={`${alt} (이미지 교체 필요)`}
        className={`flex flex-col items-center justify-center text-center select-none ${
          compact ? 'p-2.5 gap-1' : 'p-4 sm:p-5 gap-2'
        } ${className}`}
        style={{
          backgroundColor: forPrint ? '#FAF7F0' : 'var(--bg-subtle, #F5EFE3)',
          color: forPrint ? '#4A3F35' : 'var(--text-secondary, #5C4F44)',
          ...style,
        }}
      >
        <div
          className={`w-full h-full rounded-xl flex flex-col items-center justify-center ${
            compact ? 'p-2 gap-1' : 'p-3 sm:p-4 gap-2'
          }`}
          style={{
            border: forPrint
              ? '1px dashed #B5AA9A'
              : '1.5px dashed var(--border-strong, #C9BEA9)',
            backgroundColor: forPrint ? '#FFFFFF' : 'rgba(255, 252, 245, 0.55)',
          }}
        >
          <ImagePlus
            className={compact ? 'w-5 h-5' : 'w-7 h-7'}
            style={{ color: forPrint ? '#6B5E52' : 'var(--highlight-color, #9A5A32)' }}
            aria-hidden="true"
          />
          <div
            className={`${compact ? 'text-[11px]' : 'text-sm'} font-bold leading-snug`}
            style={{ color: forPrint ? '#2A2520' : 'var(--text-primary, #2E261E)' }}
          >
            이미지 교체 필요
          </div>
          {!compact && (
            <p className="text-xs leading-relaxed max-w-[240px]">
              {forPrint
                ? alt
                : '교사 영상·콘텐츠 관리에서 그림책 삽화를 직접 업로드할 수 있어요.'}
            </p>
          )}
          {!forPrint && !compact && onUploadClick && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onUploadClick();
              }}
              className="cd-btn-secondary mt-1 min-h-[36px] px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>삽화 이미지 올리기</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  if (imgError) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 p-4 text-center ${className}`}
        style={{
          backgroundColor: 'var(--bg-subtle, #F5EFE3)',
          color: 'var(--text-secondary, #5C4F44)',
          ...style,
        }}
      >
        <BookOpen className="w-8 h-8" aria-hidden="true" />
        <span className="text-xs sm:text-sm font-medium">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`${forPrint ? 'object-contain print-artwork-img' : 'object-cover'} block ${className}`}
      style={style}
    />
  );
};
