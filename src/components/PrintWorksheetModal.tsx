import React, { useEffect, useMemo, useState } from 'react';
import { Printer, X } from 'lucide-react';
import {
  LessonContent,
  PrintOptions,
  TeacherCustomConfigStore,
  TeacherSettings,
} from '../types/literacy';
import { resolveLessonQuestionsWithConfig } from '../utils/questionResolver';
import { paginatePrintableQuestions, PrintableWorkbook } from './PrintableWorkbook';

interface PrintWorksheetModalProps {
  isOpen: boolean;
  lesson: LessonContent;
  settings: TeacherSettings;
  teacherConfig: TeacherCustomConfigStore;
  storyVideoUrl?: string;
  onClose: () => void;
}

export const PrintWorksheetModal: React.FC<PrintWorksheetModalProps> = ({
  isOpen,
  lesson,
  settings,
  teacherConfig,
  storyVideoUrl,
  onClose,
}) => {
  const [previewFilter, setPreviewFilter] = useState<'spread' | 'page1' | 'page2'>('spread');
  const [options, setOptions] = useState<PrintOptions>({
    colorMode: 'color',
    includeIllustration: settings.showPassageIllustration,
    includeHighlights: settings.highlightStyle !== 'none',
    includeAnswerKey: false,
    scaleMode: 'standard',
    includeVideoQr: Boolean(storyVideoUrl),
  });

  useEffect(() => {
    setOptions((prev) => ({
      ...prev,
      includeVideoQr: Boolean(storyVideoUrl),
    }));
  }, [storyVideoUrl, lesson.contentId]);

  const resolved = useMemo(
    () => resolveLessonQuestionsWithConfig(lesson, settings, teacherConfig),
    [lesson, settings, teacherConfig]
  );

  const questionPageCount = useMemo(
    () =>
      paginatePrintableQuestions(
        resolved.questions,
        options.scaleMode === 'enlarged',
        settings
      ).length,
    [resolved.questions, options.scaleMode, settings]
  );

  if (!isOpen) return null;

  const totalStudentPages = 1 + questionPageCount;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto print-root"
      style={{ backgroundColor: 'rgba(20, 24, 20, 0.72)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="print-preview-heading"
    >
      {/* Print Controls Toolbar (Excluded from Print) */}
      <div className="no-print sticky top-0 z-20 cd-surface px-4 sm:px-6 py-3.5">
        <div className="max-w-7xl mx-auto space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="print-preview-heading" className="text-lg font-bold">
                A4 학습지 인쇄 미리보기 (읽기 1장 · 문제 {questionPageCount}장 · 총{' '}
                {resolved.questions.length}문항)
              </h2>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                A4 세로 · 상하좌우 12mm 안전 여백 · 교사 맞춤 설정(
                {resolved.effectiveRule.choiceCount}지선다 ·{' '}
                {resolved.effectiveRule.optionOrder === 'random' ? '무작위 순서' : '기본 순서'})이
                반영되어 총 {totalStudentPages}장의 학습지로 출력됩니다.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="cd-btn-primary min-h-[44px] px-4 rounded-lg text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                인쇄 / PDF 저장
              </button>
              <button
                type="button"
                onClick={onClose}
                className="cd-btn-secondary min-w-[44px] min-h-[44px] rounded-lg flex items-center justify-center cursor-pointer"
                aria-label="인쇄 미리보기 닫기"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
            {/* Preview Tab Selector */}
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="미리보기 페이지 선택">
              <button
                type="button"
                aria-pressed={previewFilter === 'spread'}
                onClick={() => setPreviewFilter('spread')}
                className={`min-h-[38px] px-3 rounded-lg font-bold cursor-pointer ${
                  previewFilter === 'spread' ? 'cd-btn-primary' : 'cd-btn-secondary'
                }`}
              >
                전체 모아보기
              </button>
              <button
                type="button"
                aria-pressed={previewFilter === 'page1'}
                onClick={() => setPreviewFilter('page1')}
                className={`min-h-[38px] px-3 rounded-lg font-bold cursor-pointer ${
                  previewFilter === 'page1' ? 'cd-btn-primary' : 'cd-btn-secondary'
                }`}
              >
                1페이지: 읽기
              </button>
              <button
                type="button"
                aria-pressed={previewFilter === 'page2'}
                onClick={() => setPreviewFilter('page2')}
                className={`min-h-[38px] px-3 rounded-lg font-bold cursor-pointer ${
                  previewFilter === 'page2' ? 'cd-btn-primary' : 'cd-btn-secondary'
                }`}
              >
                {questionPageCount > 1 ? `2~${totalStudentPages}페이지: 문제` : '2페이지: 문제'}
              </button>
            </div>

            {/* Print Options */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                aria-pressed={options.colorMode === 'color'}
                onClick={() =>
                  setOptions((o) => ({ ...o, colorMode: o.colorMode === 'color' ? 'bw' : 'color' }))
                }
                className="cd-btn-secondary min-h-[38px] px-3 rounded-lg font-bold cursor-pointer"
              >
                {options.colorMode === 'color' ? '컬러 인쇄' : '흑백 인쇄'}
              </button>

              <button
                type="button"
                aria-pressed={options.scaleMode === 'enlarged'}
                onClick={() =>
                  setOptions((o) => ({
                    ...o,
                    scaleMode: o.scaleMode === 'standard' ? 'enlarged' : 'standard',
                  }))
                }
                className={`min-h-[38px] px-3 rounded-lg font-bold cursor-pointer ${
                  options.scaleMode === 'enlarged' ? 'cd-btn-primary' : 'cd-btn-secondary'
                }`}
              >
                {options.scaleMode === 'enlarged'
                  ? '확대 인쇄 사용 중'
                  : `기본 A4 ${totalStudentPages}장`}
              </button>

              <button
                type="button"
                aria-pressed={options.includeIllustration}
                onClick={() =>
                  setOptions((o) => ({ ...o, includeIllustration: !o.includeIllustration }))
                }
                className={`min-h-[38px] px-3 rounded-lg font-bold cursor-pointer ${
                  options.includeIllustration ? 'cd-btn-primary' : 'cd-btn-secondary'
                }`}
              >
                삽화 {options.includeIllustration ? '포함' : '제외'}
              </button>

              <button
                type="button"
                aria-pressed={options.includeHighlights}
                onClick={() =>
                  setOptions((o) => ({ ...o, includeHighlights: !o.includeHighlights }))
                }
                className={`min-h-[38px] px-3 rounded-lg font-bold cursor-pointer ${
                  options.includeHighlights ? 'cd-btn-primary' : 'cd-btn-secondary'
                }`}
              >
                단어 강조 {options.includeHighlights ? '포함' : '제외'}
              </button>

              <button
                type="button"
                aria-pressed={options.includeAnswerKey}
                onClick={() =>
                  setOptions((o) => ({ ...o, includeAnswerKey: !o.includeAnswerKey }))
                }
                className={`min-h-[38px] px-3 rounded-lg font-bold cursor-pointer ${
                  options.includeAnswerKey ? 'cd-btn-primary' : 'cd-btn-secondary'
                }`}
              >
                정답지 {options.includeAnswerKey ? '별도 포함' : '제외'}
              </button>

              {storyVideoUrl && (
                <button
                  type="button"
                  aria-pressed={Boolean(options.includeVideoQr)}
                  onClick={() =>
                    setOptions((o) => ({ ...o, includeVideoQr: !o.includeVideoQr }))
                  }
                  className={`min-h-[38px] px-3 rounded-lg font-bold cursor-pointer ${
                    options.includeVideoQr ? 'cd-btn-primary' : 'cd-btn-secondary'
                  }`}
                >
                  동화 영상 QR코드 {options.includeVideoQr ? '포함' : '제외'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* A4 Sheet Preview Area */}
      <div className="print-scroll-wrapper py-6 px-3 sm:px-6 overflow-x-auto">
        <div
          className={`mx-auto print-container ${
            previewFilter === 'spread'
              ? 'print-preview-frame-spread'
              : 'print-preview-frame-single'
          }`}
        >
          <PrintableWorkbook
            lesson={lesson}
            settings={settings}
            teacherConfig={teacherConfig}
            options={options}
            previewFilter={previewFilter}
            storyVideoUrl={storyVideoUrl}
          />
        </div>
      </div>
    </div>
  );
};
