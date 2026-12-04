import React from 'react';
import {
  DEFAULT_TEACHER_CUSTOM_CONFIG,
  LessonContent,
  LessonQuestion,
  PrintOptions,
  TeacherCustomConfigStore,
  TeacherSettings,
} from '../types/literacy';
import { resolveLessonQuestionsWithConfig } from '../utils/questionResolver';
import { FONT_FAMILY_CSS, LETTER_SPACING_VALUE, LINE_HEIGHT_VALUE } from '../utils/typography';
import { ChadokLogo } from './ChadokLogo';
import { HighlightedSentence } from './HighlightedSentence';
import { QrCodeSvg } from './QrCodeSvg';
import { StoryArtwork } from './StoryArtwork';
import { VisualSymbol } from './VisualSymbols';
import {
  getOrderedMatchTargets,
  shouldRenderPictureOnlyTarget,
} from './WordPictureMatchQuestion';

interface PrintableWorkbookProps {
  lesson: LessonContent;
  settings: TeacherSettings;
  teacherConfig?: TeacherCustomConfigStore;
  options: PrintOptions;
  previewFilter?: 'spread' | 'page1' | 'page2';
  storyVideoUrl?: string;
}

const CIRCLED_NUMS = ['①', '②', '③', '④', '⑤'];

function estimateQuestionHeightMm(
  q: LessonQuestion,
  isEnlarged: boolean,
  settings?: TeacherSettings
): number {
  const fontScale = settings ? Math.max(0.92, Math.min(1.38, settings.fontSizePt / 22)) : 1;
  const scale = (isEnlarged ? 1.32 : 1) * fontScale;
  const promptLines = Math.max(1, Math.ceil(q.prompt.length / (isEnlarged ? 24 : 34)));
  const promptMm = promptLines * 7.2 * scale + 3;

  if (q.type === 'choice' || q.type === 'mainIdea') {
    const count = q.options?.length || 2;
    const hasLong = q.options?.some((o) => o.label.length > 7) || q.type === 'mainIdea';
    const optionsMm = hasLong
      ? count * (7.5 * scale + 2.8)
      : Math.ceil(count / 3) * (8 * scale + 3);
    return promptMm + optionsMm;
  }
  if (q.type === 'ox') {
    return promptMm + 14 * scale;
  }
  if (q.type === 'fillBlank') {
    const count = q.options?.length || 2;
    return promptMm + 16 * scale + Math.ceil(count / 4) * (8 * scale + 2.5);
  }
  if (q.type === 'wordInput') {
    return promptMm + 16 * scale;
  }
  if (q.type === 'orderSequence') {
    const items = q.sequenceItems?.length || 3;
    return promptMm + items * (11.5 * scale + 3);
  }
  if (q.type === 'pictureChoice') {
    const count = q.options?.length || 2;
    const cols = count >= 3 ? 3 : 2;
    const rows = Math.ceil(count / cols);
    return promptMm + rows * (33 * (isEnlarged ? 1.18 : 1) + 5);
  }
  if (q.type === 'wordPictureMatch') {
    const pairs = q.matchPairs?.length || 3;
    return promptMm + pairs * ((isEnlarged ? 25 : 21) + 4) + 3;
  }
  if (q.type === 'coloring') {
    return promptMm + (isEnlarged ? 38 : 32);
  }
  if (q.type === 'writing') {
    return promptMm + (isEnlarged ? 25 : 22);
  }
  return promptMm + 20 * scale;
}

export interface PrintableQuestionPage {
  pageNumber: number;
  startIndex: number;
  items: LessonQuestion[];
}

/**
 * Paginates questions cleanly across A4 sheets (printable area: 186mm x 273mm):
 * - Preserves classic 2-page A4 output (Page 1 Reading + Page 2 Questions) for default 5 questions
 *   whenever they fit safely within the 232mm usable question body height.
 * - Automatically expands onto Page 3, 4... when 6~10 questions, 3~5 choices, or accessibility
 *   enlargement settings exceed a single page, without ever splitting a question or clipping edges.
 */
export function paginatePrintableQuestions(
  questions: LessonQuestion[],
  isEnlarged: boolean,
  settings?: TeacherSettings
): PrintableQuestionPage[] {
  if (questions.length === 0) {
    return [{ pageNumber: 2, startIndex: 0, items: [] }];
  }

  // Printable height 273mm - header(12mm) - heading(12mm) - footer(11mm) - safety buffer(6mm) = 232mm
  const maxBodyMm = isEnlarged ? 222 : 232;
  const gapMm = isEnlarged ? 8 : questions.length <= 5 ? 7 : 5.5;

  const estimatedHeights = questions.map((q) =>
    estimateQuestionHeightMm(q, isEnlarged, settings)
  );
  const totalWithGaps =
    estimatedHeights.reduce((sum, h) => sum + h, 0) +
    Math.max(0, questions.length - 1) * gapMm;

  if (!isEnlarged && questions.length <= 5 && totalWithGaps <= maxBodyMm + 6) {
    return [{ pageNumber: 2, startIndex: 0, items: questions }];
  }

  const pages: PrintableQuestionPage[] = [];
  let currentItems: LessonQuestion[] = [];
  let currentHeight = 0;
  let currentStart = 0;

  questions.forEach((q, idx) => {
    const h = estimatedHeights[idx];
    const nextHeight = currentItems.length === 0 ? h : currentHeight + gapMm + h;
    if (currentItems.length > 0 && nextHeight > maxBodyMm) {
      pages.push({
        pageNumber: 2 + pages.length,
        startIndex: currentStart,
        items: currentItems,
      });
      currentItems = [q];
      currentHeight = h;
      currentStart = idx;
    } else {
      currentItems.push(q);
      currentHeight = nextHeight;
    }
  });

  if (currentItems.length > 0) {
    pages.push({
      pageNumber: 2 + pages.length,
      startIndex: currentStart,
      items: currentItems,
    });
  }

  return pages;
}

export const PrintableWorkbook: React.FC<PrintableWorkbookProps> = ({
  lesson,
  settings,
  teacherConfig = DEFAULT_TEACHER_CUSTOM_CONFIG,
  options,
  previewFilter = 'spread',
  storyVideoUrl,
}) => {
  const resolved = resolveLessonQuestionsWithConfig(lesson, settings, teacherConfig);
  const questions = resolved.questions;
  const isEnlarged = options.scaleMode === 'enlarged';
  const isGrayscale = options.colorMode === 'bw';
  const isStoryLesson = lesson.themeId.startsWith('story-');
  const questionPages = paginatePrintableQuestions(questions, isEnlarged, settings);

  // Calibrated for comfortable A4 readability within 186mm x 273mm printable area
  const passagePt = isEnlarged
    ? Math.max(19, Math.round(settings.fontSizePt * 0.92))
    : Math.min(19, Math.max(13, Math.round(settings.fontSizePt * 0.7)));

  const questionPt = isEnlarged
    ? Math.max(17, Math.round(settings.fontSizePt * 0.84))
    : Math.min(16, Math.max(12.5, Math.round(settings.fontSizePt * 0.62)));

  const fontStack = FONT_FAMILY_CSS[settings.fontFamily];
  const letterSpacing = LETTER_SPACING_VALUE[settings.letterSpacing];
  const lineHeight = LINE_HEIGHT_VALUE[settings.lineHeight];

  const getAnswerLabel = (qId: string): string => {
    const q = questions.find((item) => item.id === qId);
    if (!q) return '';
    if (q.type === 'writing' && q.writingConfig) {
      return `따라 쓰기: ‘${q.writingConfig.targetWord}’`;
    }
    if (q.type === 'coloring' && q.coloringConfig) {
      return q.coloringConfig.freeColoring
        ? '자유 색칠 활동'
        : `${q.coloringConfig.targetColorName || '지정 색'}으로 색칠하기`;
    }
    if (q.type === 'ox') {
      return q.correctAnswer === 'O' ? 'O (맞아요)' : 'X (아니에요)';
    }
    if (q.type === 'wordInput' && q.inputConfig) {
      return q.inputConfig.answer;
    }
    if (q.type === 'orderSequence' && q.sequenceItems && q.correctOrder) {
      const ordered = q.correctOrder
        .map((id) => q.sequenceItems?.find((s) => s.id === id)?.label)
        .filter(Boolean);
      return ordered.join(' → ');
    }
    if (q.type === 'wordPictureMatch' && q.matchPairs) {
      return q.matchPairs.map((pair) => `${pair.word} - ${pair.imageAlt}`).join(' / ');
    }
    const foundIdx = q.options?.findIndex((o) => o.id === q.correctAnswer) ?? -1;
    const found = foundIdx >= 0 ? q.options?.[foundIdx] : undefined;
    if (!found) return '';
    const numGlyph = CIRCLED_NUMS[foundIdx] || `${foundIdx + 1}.`;
    return `${numGlyph} ${found.label}`;
  };

  const renderPageHeader = (showTitleInHeader: boolean) => (
    <header
      className="flex items-center justify-between gap-3 pb-2"
      style={{ borderBottom: '1.5px solid #2A3A2E' }}
    >
      <div className="flex items-center gap-2 min-w-0">
        <ChadokLogo size={26} forPrint />
        <div className="min-w-0">
          <div className="text-[11pt] font-bold leading-tight text-black">
            {isStoryLesson ? '천천히 문해력 · 전래동화편' : '천천히 문해력 · 독해 기초편'}{' '}
            <span className="font-normal text-[9.5pt] text-neutral-700">
              · {lesson.themeName.replace(/^이야기 보따리 · /, '')}{' '}
              {String(lesson.lessonNumber).padStart(2, '0')}
              {isStoryLesson ? '편' : '차시'}
              {lesson.textTypeLabel && !showTitleInHeader ? ` (${lesson.textTypeLabel})` : ''}
              {showTitleInHeader ? ` (${lesson.title})` : ''}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 text-[9.5pt] font-medium text-black whitespace-nowrap shrink-0">
        <span>날짜: 20____년 ____월 ____일</span>
        <span>이름: ______________</span>
      </div>
    </header>
  );

  // On screen, respect previewFilter; in @media print, ALWAYS render all required pages
  const page1ScreenClass = previewFilter === 'page2' ? 'hidden print:block' : 'flex';
  const page2ScreenClass = previewFilter === 'page1' ? 'hidden print:block' : 'flex';

  return (
    <div
      className={`print-pages-stack ${
        previewFilter === 'spread'
          ? 'grid grid-cols-1 xl:grid-cols-2 gap-6 items-start justify-items-center'
          : 'flex flex-col items-center gap-6'
      } ${isGrayscale ? 'print-grayscale' : ''}`}
      style={{ fontFamily: fontStack, color: '#000000' }}
    >
      {/* =========================================================
          PRINT PAGE 1: 읽기 학습지 (Reading ONLY — NO Questions)
         ========================================================= */}
      <article
        className={`print-page a4-preview-sheet ${
          isEnlarged ? 'a4-enlarged-sheet' : ''
        } ${page1ScreenClass}`}
        aria-label="인쇄 1페이지 읽기 학습지"
      >
        <div className="a4-printable-inner">
          <div className="space-y-3.5">
            {renderPageHeader(false)}

            {/* Passage Title */}
            <h1
              className="font-bold text-center pt-1"
              style={{
                fontFamily: fontStack,
                fontSize: `${passagePt + 4.5}pt`,
                lineHeight: 1.3,
                color: '#000000',
              }}
            >
              {lesson.title}
            </h1>

            {/* Representative Illustration (Original aspect ratio preserved via object-fit: contain) */}
            {options.includeIllustration && (
              <div className="flex justify-center print-avoid-break">
                {(() => {
                  const totalChars = lesson.paragraphs
                    .flatMap((p) => p.sentences)
                    .reduce((acc, s) => acc + s.text.length + (s.label?.length || 0), 0);
                  const hasRichBlock = lesson.paragraphs.some(
                    (p) =>
                      p.kind === 'table' ||
                      p.kind === 'mapBlock' ||
                      p.kind === 'stepList' ||
                      p.kind === 'infoList' ||
                      p.kind === 'diaryMeta'
                  );
                  const hasQrBlock = Boolean(storyVideoUrl && options.includeVideoQr);
                  const isLongPassage =
                    totalChars > 135 ||
                    hasRichBlock ||
                    hasQrBlock ||
                    lesson.textType === 'invitation' ||
                    lesson.textType === 'letter' ||
                    lesson.textType === 'dialogue' ||
                    lesson.textType === 'notice' ||
                    lesson.textType === 'diary' ||
                    lesson.textType === 'menuTable' ||
                    lesson.textType === 'mapInfo' ||
                    lesson.textType === 'transitInfo' ||
                    lesson.textType === 'process' ||
                    lesson.textType === 'receipt';
                  return (
                    <StoryArtwork
                      src={lesson.illustrationPath}
                      alt={lesson.illustrationAlt}
                      className="rounded-lg"
                      forPrint
                      style={{
                        width: 'auto',
                        height: 'auto',
                        maxWidth: isEnlarged ? '132mm' : isLongPassage ? '100mm' : '118mm',
                        maxHeight: isEnlarged ? '86mm' : hasQrBlock ? '62mm' : isLongPassage ? '64mm' : '78mm',
                        border: '1px solid #C8C8C8',
                      }}
                    />
                  );
                })()}
              </div>
            )}

            {/* Full Reading Passage (Genre-Aware Print Rendering) */}
            {(() => {
              const activeHighlightStyle = options.includeHighlights
                ? settings.highlightStyle === 'none'
                  ? 'bold'
                  : settings.highlightStyle
                : 'none';
              const baseTextStyle: React.CSSProperties = {
                fontFamily: fontStack,
                fontSize: `${passagePt}pt`,
                lineHeight,
                letterSpacing,
                wordSpacing: 'normal',
                color: '#000000',
                wordBreak: 'keep-all',
                overflowWrap: 'break-word',
                lineBreak: 'strict',
              };
              const tableTextStyle: React.CSSProperties = {
                ...baseTextStyle,
                fontSize: `${Math.max(10.5, passagePt - 2)}pt`,
                lineHeight: 1.45,
              };

              const blocks = lesson.paragraphs.map((para) => {
                const kind = para.kind || 'lineByLine';

                if (kind === 'lineByLine' || kind === 'poemStanza') {
                  return (
                    <div
                      key={para.id}
                      className={kind === 'poemStanza' ? 'space-y-0.5 pl-3 py-0.5' : 'space-y-1'}
                    >
                      {para.sentences.map((sentence) => (
                        <p key={sentence.id} style={baseTextStyle}>
                          <HighlightedSentence
                            text={sentence.text}
                            highlights={sentence.highlights}
                            highlightStyle={activeHighlightStyle}
                            forPrint
                            printGrayscale={isGrayscale}
                          />
                        </p>
                      ))}
                    </div>
                  );
                }

                if (kind === 'paragraph') {
                  return (
                    <p
                      key={para.id}
                      lang="ko"
                      className={`reading-passage-paragraph ${passagePt >= 24 ? 'reading-passage-left' : ''}`}
                      style={baseTextStyle}
                    >
                      {para.sentences.map((sentence, sIdx) => (
                        <React.Fragment key={sentence.id}>
                          <HighlightedSentence
                            text={sentence.text}
                            highlights={sentence.highlights}
                            highlightStyle={activeHighlightStyle}
                            forPrint
                            printGrayscale={isGrayscale}
                          />
                          {sIdx < para.sentences.length - 1 ? ' ' : ''}
                        </React.Fragment>
                      ))}
                    </p>
                  );
                }

                if (kind === 'heading') {
                  return (
                    <p
                      key={para.id}
                      className="font-bold text-center"
                      style={{ ...baseTextStyle, fontSize: `${passagePt + 1}pt` }}
                    >
                      {para.sentences.map((s) => (
                        <HighlightedSentence
                          key={s.id}
                          text={s.text}
                          highlights={s.highlights}
                          highlightStyle={activeHighlightStyle}
                          forPrint
                          printGrayscale={isGrayscale}
                        />
                      ))}
                    </p>
                  );
                }

                if (kind === 'greeting' || kind === 'diaryMeta') {
                  return (
                    <p
                      key={para.id}
                      className="font-bold"
                      style={{
                        ...baseTextStyle,
                        fontSize: kind === 'diaryMeta' ? `${Math.max(11, passagePt - 1)}pt` : baseTextStyle.fontSize,
                        borderBottom: kind === 'diaryMeta' ? '1px dashed #999999' : undefined,
                        paddingBottom: kind === 'diaryMeta' ? '2px' : undefined,
                      }}
                    >
                      {para.sentences.map((s) => (
                        <HighlightedSentence
                          key={s.id}
                          text={s.text}
                          highlights={s.highlights}
                          highlightStyle={activeHighlightStyle}
                          forPrint
                          printGrayscale={isGrayscale}
                        />
                      ))}
                    </p>
                  );
                }

                if (kind === 'infoList') {
                  return (
                    <div
                      key={para.id}
                      className="rounded-lg px-3.5 py-2 space-y-1"
                      style={{ border: '1px solid #B5B5B5', backgroundColor: '#FAFAFA' }}
                    >
                      {para.sentences.map((s) => {
                        const labelHighlights =
                          s.label && lesson.coreVocabulary.includes(s.label)
                            ? [{ text: s.label, kind: 'vocab' as const }]
                            : [];
                        return (
                          <p key={s.id} style={baseTextStyle}>
                            <strong>
                              <HighlightedSentence
                                text={s.label || ''}
                                highlights={labelHighlights}
                                highlightStyle={activeHighlightStyle}
                                forPrint
                                printGrayscale={isGrayscale}
                              />
                            </strong>
                            {' : '}
                            <HighlightedSentence
                              text={s.text}
                              highlights={s.highlights}
                              highlightStyle={activeHighlightStyle}
                              forPrint
                              printGrayscale={isGrayscale}
                            />
                          </p>
                        );
                      })}
                    </div>
                  );
                }

                if (kind === 'table') {
                  return (
                    <div
                      key={para.id}
                      className="print-table-frame rounded-lg overflow-hidden my-1"
                      style={{ border: '1px solid #666666' }}
                    >
                      <table className="w-full border-collapse text-left">
                        {para.tableHeaders && para.tableHeaders.length > 0 && (
                          <thead>
                            <tr
                              style={{
                                backgroundColor: isGrayscale ? '#EEEEEE' : '#EDF3E8',
                                borderBottom: '1px solid #666666',
                              }}
                            >
                              {para.tableHeaders.map((header, hIdx) => (
                                <th
                                  key={`${para.id}-th-${hIdx}`}
                                  className="px-2.5 py-1.5 font-bold whitespace-nowrap"
                                  style={tableTextStyle}
                                >
                                  {header}
                                </th>
                              ))}
                            </tr>
                          </thead>
                        )}
                        <tbody>
                          {para.sentences.map((sentence, rIdx) => {
                            const cells =
                              sentence.cells && sentence.cells.length > 0
                                ? sentence.cells
                                : [sentence.text];
                            return (
                              <tr
                                key={sentence.id}
                                style={{
                                  borderTop: rIdx > 0 ? '1px solid #CCCCCC' : 'none',
                                  backgroundColor: rIdx % 2 === 1 ? '#FAFAFA' : '#FFFFFF',
                                }}
                              >
                                {cells.map((cell, cIdx) => (
                                  <td
                                    key={`${sentence.id}-pc-${cIdx}`}
                                    className={`px-2.5 py-1.5 align-top ${cIdx === 0 ? 'font-bold whitespace-nowrap' : ''}`}
                                    style={tableTextStyle}
                                  >
                                    <HighlightedSentence
                                      text={cell}
                                      highlights={sentence.highlights}
                                      highlightStyle={activeHighlightStyle}
                                      forPrint
                                      printGrayscale={isGrayscale}
                                    />
                                  </td>
                                ))}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  );
                }

                if (kind === 'stepList') {
                  return (
                    <ol key={para.id} className="space-y-1.5 my-1">
                      {para.sentences.map((sentence, idx) => (
                        <li
                          key={sentence.id}
                          className="flex items-start gap-2 rounded-lg px-2.5 py-1"
                          style={{ border: '1px solid #CCCCCC', backgroundColor: '#FAFAFA' }}
                        >
                          <span
                            className="inline-flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold shrink-0 mt-0.5"
                            style={{ border: '1.2px solid #222222', color: '#000000' }}
                          >
                            {sentence.stepNumber ?? idx + 1}
                          </span>
                          <span style={baseTextStyle}>
                            <HighlightedSentence
                              text={sentence.text}
                              highlights={sentence.highlights}
                              highlightStyle={activeHighlightStyle}
                              forPrint
                              printGrayscale={isGrayscale}
                            />
                          </span>
                        </li>
                      ))}
                    </ol>
                  );
                }

                if (kind === 'mapBlock') {
                  const nodes = para.mapNodes || [];
                  const row0 = nodes.filter((n) => n.row === 0).sort((a, b) => a.col - b.col);
                  const row1 = nodes.filter((n) => n.row === 1).sort((a, b) => a.col - b.col);
                  return (
                    <div key={para.id} className="space-y-2 my-1">
                      <div
                        className="rounded-lg p-2.5 space-y-1.5"
                        style={{ border: '1.2px solid #555555' }}
                      >
                        {para.mapTitle && (
                          <div className="text-xs font-bold text-center text-black">
                            {para.mapTitle}
                          </div>
                        )}
                        <div className="grid grid-cols-3 gap-1.5">
                          {row0.map((node) => (
                            <div
                              key={node.id}
                              className="rounded px-2 py-1.5 text-center font-bold"
                              style={{
                                ...tableTextStyle,
                                border: '1px solid #777777',
                                backgroundColor: '#FAFAFA',
                              }}
                            >
                              {node.label}
                            </div>
                          ))}
                        </div>
                        <div
                          className="py-1 text-center text-xs font-bold"
                          style={{
                            borderTop: '1px dashed #666666',
                            borderBottom: '1px dashed #666666',
                            backgroundColor: '#F3F3F3',
                          }}
                        >
                          {para.mapRoadLabel || '중앙 큰길 (횡단보도)'}
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          {row1.map((node) => (
                            <div
                              key={node.id}
                              className="rounded px-2 py-1.5 text-center font-bold"
                              style={{
                                ...tableTextStyle,
                                border: '1px solid #777777',
                                backgroundColor: '#FAFAFA',
                              }}
                            >
                              {node.label}
                            </div>
                          ))}
                        </div>
                      </div>
                      {para.sentences.length > 0 && (
                        <p style={baseTextStyle}>
                          {para.sentences.map((sentence, sIdx) => (
                            <React.Fragment key={sentence.id}>
                              <HighlightedSentence
                                text={sentence.text}
                                highlights={sentence.highlights}
                                highlightStyle={activeHighlightStyle}
                                forPrint
                                printGrayscale={isGrayscale}
                              />
                              {sIdx < para.sentences.length - 1 ? ' ' : ''}
                            </React.Fragment>
                          ))}
                        </p>
                      )}
                    </div>
                  );
                }

                if (kind === 'receiptSummary') {
                  return (
                    <div
                      key={para.id}
                      className="pt-1.5 space-y-1"
                      style={{ borderTop: '1px dashed #666666' }}
                    >
                      {para.sentences.map((s) => (
                        <div
                          key={s.id}
                          className="flex items-baseline justify-between font-bold tabular-nums"
                          style={baseTextStyle}
                        >
                          <span>{s.label}</span>
                          <span>
                            <HighlightedSentence
                              text={s.text}
                              highlights={s.highlights}
                              highlightStyle={activeHighlightStyle}
                              forPrint
                              printGrayscale={isGrayscale}
                            />
                          </span>
                        </div>
                      ))}
                    </div>
                  );
                }

                if (kind === 'footnote') {
                  return (
                    <div key={para.id} className="pt-0.5">
                      {para.sentences.map((s) => (
                        <p key={s.id} className="text-xs text-neutral-700">
                          ※ {s.text}
                        </p>
                      ))}
                    </div>
                  );
                }

                if (kind === 'dialogueLine') {
                  return (
                    <div key={para.id} className="pl-3" style={{ borderLeft: '2px solid #888888' }}>
                      {para.sentences.map((s) => (
                        <p key={s.id} style={baseTextStyle}>
                          {s.speaker && <strong className="mr-1.5">{s.speaker}:</strong>}
                          <HighlightedSentence
                            text={s.text}
                            highlights={s.highlights}
                            highlightStyle={activeHighlightStyle}
                            forPrint
                            printGrayscale={isGrayscale}
                          />
                        </p>
                      ))}
                    </div>
                  );
                }

                return (
                  <p
                    key={para.id}
                    className={`text-right ${kind === 'closing' ? 'font-bold' : ''}`}
                    style={baseTextStyle}
                  >
                    {para.sentences.map((s) => (
                      <HighlightedSentence
                        key={s.id}
                        text={s.text}
                        highlights={s.highlights}
                        highlightStyle={activeHighlightStyle}
                        forPrint
                        printGrayscale={isGrayscale}
                      />
                    ))}
                  </p>
                );
              });

              if (lesson.textType === 'invitation' || lesson.textType === 'receipt') {
                return (
                  <div
                    className="rounded-xl px-4 py-2.5 space-y-2"
                    style={{ border: '1.5px dashed #555555' }}
                  >
                    {blocks}
                  </div>
                );
              }

              if (
                lesson.textType === 'letter' ||
                lesson.textType === 'notice' ||
                lesson.textType === 'weather' ||
                lesson.textType === 'program'
              ) {
                return (
                  <div
                    className="rounded-xl px-4 py-2.5 space-y-2"
                    style={{ border: '1px solid #888888', borderTop: '3px solid #2A3A2E' }}
                  >
                    {blocks}
                  </div>
                );
              }

              if (lesson.textType === 'diary') {
                return (
                  <div
                    className="rounded-xl px-4 py-2.5 space-y-2"
                    style={{ border: '1px solid #AAAAAA' }}
                  >
                    {blocks}
                  </div>
                );
              }

              const isAllParagraphs =
                lesson.paragraphs.length > 0 && lesson.paragraphs.every((p) => p.kind === 'paragraph');

              if (isAllParagraphs) {
                return (
                  <div
                    lang="ko"
                    className={`reading-passage px-2 pt-1 ${passagePt >= 24 ? 'reading-passage-left' : ''}`}
                  >
                    {blocks}
                  </div>
                );
              }

              return (
                <div
                  className={`px-2 pt-1 ${
                    lesson.paragraphs.some((p) => p.kind === 'paragraph') ? 'space-y-2' : 'space-y-1.5'
                  }`}
                >
                  {blocks}
                </div>
              );
            })()}

            {/* Vocabulary List (Clean Workbook Style) */}
            <section
              className="vocabulary-block print-avoid-break pt-3 mt-1 space-y-1.5"
              style={{ borderTop: '1px solid #999999' }}
            >
              <h2
                className="font-bold"
                style={{
                  fontSize: `${Math.max(11, passagePt - 2.5)}pt`,
                  color: isGrayscale ? '#000000' : '#2A4D36',
                }}
              >
                주요 단어 알기
              </h2>
              <div className="space-y-1 pl-1">
                {lesson.vocabularyItems.map((item) => (
                  <p
                    key={item.id}
                    style={{
                      fontFamily: fontStack,
                      fontSize: `${Math.max(10.5, passagePt - 2.5)}pt`,
                      lineHeight: 1.5,
                      letterSpacing,
                      color: '#000000',
                    }}
                  >
                    <strong>{item.word}</strong> : {item.definition}
                  </p>
                ))}
              </div>
            </section>

            {/* Optional Scannable Video QR Code for Story Bundle (>= 20mm x 20mm; Never prints video player) */}
            {storyVideoUrl && options.includeVideoQr && (
              <section
                className="qr-block print-avoid-break pt-2.5 flex items-center justify-between gap-4"
                style={{ borderTop: '1px dashed #B5B5B5' }}
                aria-label="동화 영상 바로가기 QR코드"
              >
                <div className="space-y-1 text-neutral-800">
                  <div className="text-[10.5pt] font-bold text-black">동화 영상 다시 보기 QR</div>
                  <p className="text-[9pt] leading-snug text-neutral-700">
                    스마트폰 카메라로 QR코드를 비추면 등록된 유튜브 동화 영상으로 바로 이동합니다.
                  </p>
                </div>
                <div className="shrink-0 p-1.5 rounded border border-neutral-400 bg-white">
                  <QrCodeSvg
                    url={storyVideoUrl}
                    size={88}
                    physicalSizeMm={22}
                    alt={`${lesson.title} 동화 영상 QR코드`}
                  />
                </div>
              </section>
            )}
          </div>

          <footer className="print-page-footer pt-4 text-center text-[10pt] font-bold text-neutral-700 tabular-nums">
            1
          </footer>
        </div>
      </article>

      {/* =========================================================
          PRINT PAGE 2..N: 문제 학습지 (Balanced Spacious A4 Question Sheets)
         ========================================================= */}
      {questionPages.map((qPage, pageIdx) => {
        const questionGapMm = isEnlarged
          ? 9
          : qPage.items.length <= 4
            ? 8.5
            : qPage.items.length === 5
              ? 7.5
              : 5.5;

        return (
          <article
            key={`q-page-${qPage.pageNumber}`}
            className={`print-page a4-preview-sheet ${
              isEnlarged ? 'a4-enlarged-sheet' : ''
            } ${page2ScreenClass}`}
            aria-label={`인쇄 ${qPage.pageNumber}페이지 문제 학습지`}
          >
            <div className="a4-printable-inner">
              <div className="space-y-5">
                {renderPageHeader(true)}

                <div className="flex items-baseline justify-between gap-2 pt-1">
                  <h2
                    className="font-bold"
                    style={{
                      fontFamily: fontStack,
                      fontSize: `${questionPt + 3}pt`,
                      color: isGrayscale ? '#000000' : '#2A4D36',
                    }}
                  >
                    {pageIdx === 0 ? '문제를 풀어요' : '문제를 이어서 풀어요'}
                  </h2>
                  {questionPages.length > 1 && (
                    <span className="text-xs font-medium text-neutral-600 tabular-nums">
                      문제지 {pageIdx + 1} / {questionPages.length}
                    </span>
                  )}
                </div>

                {qPage.items.length === 0 ? (
                  <p className="text-sm text-neutral-700 py-8 text-center">
                    표시할 문제가 없습니다. 교사 맞춤 설정을 확인해 주세요.
                  </p>
                ) : (
                  <div
                    className="flex flex-col"
                    style={{ rowGap: `${questionGapMm}mm` }}
                  >
                    {qPage.items.map((q, localIdx) => {
                      const idx = qPage.startIndex + localIdx;
                      const prompt =
                        settings.questionStyle === 'simple' ? q.simplePrompt : q.prompt;
                      const hasLongOptions =
                        q.options?.some((o) => o.label.length > 7) || q.type === 'mainIdea';

                      return (
                        <div key={q.id} className="question-block print-avoid-break">
                          <p
                            className="font-bold"
                            style={{
                              fontFamily: fontStack,
                              fontSize: `${questionPt}pt`,
                              lineHeight: 1.55,
                              letterSpacing,
                              color: '#000000',
                              wordBreak: 'keep-all',
                              marginBottom: '2.8mm',
                            }}
                          >
                            {idx + 1}. {prompt}
                          </p>

                          {/* Multiple Choice / Main Idea */}
                          {(q.type === 'choice' || q.type === 'mainIdea') && q.options && (
                            <div
                              style={{
                                paddingLeft: '5mm',
                                display: 'flex',
                                flexDirection: hasLongOptions ? 'column' : 'row',
                                flexWrap: hasLongOptions ? 'nowrap' : 'wrap',
                                columnGap: hasLongOptions ? undefined : '12mm',
                                rowGap: hasLongOptions ? '2.8mm' : '3mm',
                              }}
                            >
                              {q.options.map((opt, optIdx) => (
                                <div
                                  key={opt.id}
                                  className="inline-flex items-baseline gap-2"
                                  style={{
                                    fontFamily: fontStack,
                                    fontSize: `${questionPt}pt`,
                                    lineHeight: 1.55,
                                    color: '#000000',
                                  }}
                                >
                                  <span className="shrink-0">
                                    {CIRCLED_NUMS[optIdx] || `${optIdx + 1}.`}
                                  </span>
                                  <span>{opt.label}</span>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* OX True/False */}
                          {q.type === 'ox' && (
                            <div
                              style={{
                                paddingLeft: '5mm',
                                paddingTop: '1mm',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10mm',
                              }}
                            >
                              <div
                                className="rounded-lg font-bold text-center"
                                style={{
                                  minWidth: '34mm',
                                  padding: '2.5mm 6mm',
                                  border: '1.3px solid #444444',
                                  fontSize: `${questionPt}pt`,
                                }}
                              >
                                O (맞아요)
                              </div>
                              <div
                                className="rounded-lg font-bold text-center"
                                style={{
                                  minWidth: '34mm',
                                  padding: '2.5mm 6mm',
                                  border: '1.3px solid #444444',
                                  fontSize: `${questionPt}pt`,
                                }}
                              >
                                X (아니에요)
                              </div>
                            </div>
                          )}

                          {/* Fill in the Blank */}
                          {q.type === 'fillBlank' && q.blankSentence && q.options && (
                            <div style={{ paddingLeft: '5mm' }} className="space-y-3">
                              <p
                                className="rounded-lg"
                                style={{
                                  padding: '3mm 4mm',
                                  border: '1px solid #888888',
                                  backgroundColor: '#FAFAFA',
                                  fontFamily: fontStack,
                                  fontSize: `${questionPt}pt`,
                                  lineHeight: 1.6,
                                }}
                              >
                                {q.blankSentence.split('____').map((part, pIdx, arr) => (
                                  <React.Fragment key={pIdx}>
                                    {part}
                                    {pIdx < arr.length - 1 && (
                                      <span
                                        className="inline-block mx-1.5 align-middle"
                                        style={{
                                          width: '32mm',
                                          borderBottom: '1.5px solid #222222',
                                        }}
                                      />
                                    )}
                                  </React.Fragment>
                                ))}
                              </p>
                              <div
                                style={{
                                  display: 'flex',
                                  flexWrap: 'wrap',
                                  columnGap: '9mm',
                                  rowGap: '2.5mm',
                                  paddingLeft: '1mm',
                                }}
                              >
                                {q.options.map((opt, optIdx) => (
                                  <span
                                    key={opt.id}
                                    style={{ fontFamily: fontStack, fontSize: `${questionPt}pt` }}
                                  >
                                    {CIRCLED_NUMS[optIdx] || `${optIdx + 1}.`} {opt.label}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Order Sequence (Generous Student Number Boxes) */}
                          {q.type === 'orderSequence' && q.sequenceItems && (
                            <div
                              style={{
                                paddingLeft: '5mm',
                                display: 'flex',
                                flexDirection: 'column',
                                rowGap: '3mm',
                              }}
                            >
                              {q.sequenceItems.map((item) => (
                                <div
                                  key={item.id}
                                  className="flex items-center gap-3.5"
                                  style={{
                                    fontFamily: fontStack,
                                    fontSize: `${questionPt}pt`,
                                    lineHeight: 1.5,
                                  }}
                                >
                                  <span
                                    className="inline-flex items-center justify-center shrink-0 rounded"
                                    style={{
                                      width: isEnlarged ? '13mm' : '11mm',
                                      height: isEnlarged ? '12mm' : '10mm',
                                      border: '1.4px solid #333333',
                                    }}
                                  />
                                  <span>{item.label}</span>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Short Word Input */}
                          {q.type === 'wordInput' && q.inputConfig && (
                            <div
                              style={{
                                paddingLeft: '5mm',
                                paddingTop: '1.5mm',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4mm',
                              }}
                            >
                              <span style={{ fontSize: `${questionPt}pt` }}>정답:</span>
                              <div
                                style={{
                                  width: '66mm',
                                  height: '12mm',
                                  borderBottom: '1.5px solid #222222',
                                }}
                              />
                            </div>
                          )}

                          {/* Picture Choice (Enlarged Images & Generous Card Spacing) */}
                          {q.type === 'pictureChoice' && q.options && (
                            <div
                              className={`grid ${
                                q.options.length >= 3 ? 'grid-cols-3' : 'grid-cols-2'
                              }`}
                              style={{
                                paddingLeft: '5mm',
                                paddingTop: '1mm',
                                gap: '5mm',
                                maxWidth: q.options.length >= 3 ? '174mm' : '142mm',
                              }}
                            >
                              {q.options.map((opt, optIdx) => (
                                <div
                                  key={opt.id}
                                  className="rounded-lg flex flex-col items-center justify-center"
                                  style={{
                                    padding: '3.5mm',
                                    gap: '2.5mm',
                                    border: '1.2px solid #888888',
                                  }}
                                >
                                  {opt.imageId && (
                                    <VisualSymbol
                                      symbolId={opt.imageId}
                                      alt={opt.imageAlt || opt.label}
                                      size={isEnlarged ? 84 : 72}
                                    />
                                  )}
                                  <span
                                    className="font-medium text-center"
                                    style={{
                                      fontFamily: fontStack,
                                      fontSize: `${Math.max(11, questionPt - 0.5)}pt`,
                                      color: '#000000',
                                    }}
                                  >
                                    {CIRCLED_NUMS[optIdx] || `${optIdx + 1}.`} {opt.label}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Word-Picture / Info Matching (Row-Aligned Pencil Line-Connect Grid) */}
                          {q.type === 'wordPictureMatch' && q.matchPairs && (
                            <div
                              className="print-avoid-break"
                              style={{
                                paddingLeft: '5mm',
                                paddingTop: '2mm',
                                maxWidth: '170mm',
                                display: 'flex',
                                flexDirection: 'column',
                                rowGap: '4mm',
                              }}
                            >
                              {(() => {
                                const rightTargets = getOrderedMatchTargets(q.matchPairs);
                                const rowMinH = isEnlarged ? '24mm' : '20mm';
                                const symSize = isEnlarged ? 58 : 48;

                                return q.matchPairs.map((pair, rowIdx) => {
                                  const target = rightTargets[rowIdx];
                                  if (!target) return null;
                                  const pictureOnly = shouldRenderPictureOnlyTarget(target, true);

                                  return (
                                    <div
                                      key={`prow-${pair.id}-${target.id}`}
                                      style={{
                                        display: 'grid',
                                        gridTemplateColumns: 'minmax(0, 1fr) 26mm minmax(0, 1fr)',
                                        alignItems: 'stretch',
                                      }}
                                    >
                                      {/* Left Word Card + Right-Edge Vertical-Center Anchor Dot */}
                                      <div className="relative flex items-stretch">
                                        <div
                                          className="w-full rounded-lg flex items-center justify-center text-center"
                                          style={{
                                            minHeight: rowMinH,
                                            padding: '2.5mm 4mm',
                                            border: '1.2px solid #555555',
                                            fontFamily: fontStack,
                                            fontSize: `${questionPt}pt`,
                                            lineHeight: 1.4,
                                            wordBreak: 'keep-all',
                                            overflowWrap: 'break-word',
                                            color: '#000000',
                                          }}
                                        >
                                          <span className="font-bold">{pair.word}</span>
                                        </div>
                                        <span
                                          aria-hidden="true"
                                          style={{
                                            position: 'absolute',
                                            right: '-1.6mm',
                                            top: '50%',
                                            transform: 'translateY(-50%)',
                                            width: '3.2mm',
                                            height: '3.2mm',
                                            borderRadius: '9999px',
                                            backgroundColor: '#222222',
                                            display: 'block',
                                          }}
                                        />
                                      </div>

                                      {/* Center Pencil Corridor */}
                                      <div aria-hidden="true" />

                                      {/* Right Target Card + Left-Edge Vertical-Center Anchor Dot */}
                                      <div className="relative flex items-stretch">
                                        <span
                                          aria-hidden="true"
                                          style={{
                                            position: 'absolute',
                                            left: '-1.6mm',
                                            top: '50%',
                                            transform: 'translateY(-50%)',
                                            width: '3.2mm',
                                            height: '3.2mm',
                                            borderRadius: '9999px',
                                            backgroundColor: '#222222',
                                            display: 'block',
                                          }}
                                        />
                                        <div
                                          className="w-full rounded-lg flex items-center justify-center gap-2.5"
                                          style={{
                                            minHeight: rowMinH,
                                            padding: '2mm 4mm',
                                            border: '1.2px solid #555555',
                                            fontFamily: fontStack,
                                            fontSize: `${Math.max(11, questionPt - 0.5)}pt`,
                                            lineHeight: 1.4,
                                            wordBreak: 'keep-all',
                                            overflowWrap: 'break-word',
                                            color: '#000000',
                                          }}
                                        >
                                          {pictureOnly ? (
                                            <VisualSymbol
                                              symbolId={target.imageId}
                                              alt={target.imageAlt}
                                              size={symSize}
                                            />
                                          ) : (
                                            <>
                                              {target.imageId && (
                                                <VisualSymbol
                                                  symbolId={target.imageId}
                                                  alt={target.imageAlt}
                                                  size={isEnlarged ? 48 : 40}
                                                />
                                              )}
                                              <span className="text-center font-medium">
                                                {target.imageAlt}
                                              </span>
                                            </>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  );
                                });
                              })()}
                            </div>
                          )}

                          {/* Coloring Outline Shape (Blank for Pencil/Crayon) */}
                          {q.type === 'coloring' && q.coloringConfig && (
                            <div
                              style={{
                                paddingLeft: '6mm',
                                paddingTop: '1.5mm',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6mm',
                              }}
                            >
                              {q.coloringConfig.shape === 'circle' ? (
                                <svg
                                  width={isEnlarged ? 124 : 108}
                                  height={isEnlarged ? 124 : 108}
                                  viewBox="0 0 100 100"
                                >
                                  <circle
                                    cx="50"
                                    cy="50"
                                    r="42"
                                    fill="#FFFFFF"
                                    stroke="#000000"
                                    strokeWidth="2.5"
                                  />
                                </svg>
                              ) : q.coloringConfig.shape === 'bench' ? (
                                <svg
                                  width={isEnlarged ? 176 : 154}
                                  height={isEnlarged ? 118 : 102}
                                  viewBox="0 0 180 120"
                                >
                                  <rect x="26" y="74" width="11" height="34" rx="2" fill="#FFFFFF" stroke="#000000" strokeWidth="2.5" />
                                  <rect x="143" y="74" width="11" height="34" rx="2" fill="#FFFFFF" stroke="#000000" strokeWidth="2.5" />
                                  <rect x="30" y="24" width="8" height="42" rx="2" fill="#FFFFFF" stroke="#000000" strokeWidth="2.2" />
                                  <rect x="142" y="24" width="8" height="42" rx="2" fill="#FFFFFF" stroke="#000000" strokeWidth="2.2" />
                                  <rect x="20" y="20" width="140" height="16" rx="3" fill="#FFFFFF" stroke="#000000" strokeWidth="2.5" />
                                  <rect x="20" y="41" width="140" height="16" rx="3" fill="#FFFFFF" stroke="#000000" strokeWidth="2.5" />
                                  <rect x="14" y="64" width="152" height="16" rx="3" fill="#FFFFFF" stroke="#000000" strokeWidth="2.5" />
                                </svg>
                              ) : (
                                <svg
                                  width={isEnlarged ? 136 : 118}
                                  height={isEnlarged ? 124 : 108}
                                  viewBox="0 0 120 110"
                                >
                                  <path
                                    d="M60 96 C30 75, 11 55, 13 36 C15 19, 33 13, 49 22 C54 25, 58 30, 60 35 C62 30, 66 25, 71 22 C87 13, 105 19, 107 36 C109 55, 90 75, 60 96 Z"
                                    fill="#FFFFFF"
                                    stroke="#000000"
                                    strokeWidth="2.5"
                                  />
                                </svg>
                              )}
                            </div>
                          )}

                          {/* Tracing Square Boxes (Enlarged Korean 국어 학습지 Style) */}
                          {q.type === 'writing' && q.writingConfig && (
                            <div
                              style={{
                                paddingLeft: '5mm',
                                paddingTop: '1.5mm',
                                display: 'flex',
                                flexWrap: 'wrap',
                                alignItems: 'center',
                                gap: '6mm',
                              }}
                            >
                              <div className="flex items-center gap-2">
                                {Array.from(q.writingConfig.targetWord).map((ch, cIdx) => (
                                  <div
                                    key={`guide-${cIdx}`}
                                    className="relative flex items-center justify-center font-bold"
                                    style={{
                                      width: isEnlarged ? '22mm' : '19mm',
                                      height: isEnlarged ? '22mm' : '19mm',
                                      border: '1.4px solid #333333',
                                      fontSize: isEnlarged ? '26pt' : '22pt',
                                      color: '#C6C6C6',
                                      fontFamily: fontStack,
                                    }}
                                  >
                                    {ch}
                                  </div>
                                ))}
                              </div>

                              <div className="flex items-center gap-2">
                                {Array.from(q.writingConfig.targetWord).map((_, cIdx) => (
                                  <div
                                    key={`blank-${cIdx}`}
                                    className="relative"
                                    style={{
                                      width: isEnlarged ? '22mm' : '19mm',
                                      height: isEnlarged ? '22mm' : '19mm',
                                      border: '1.4px dashed #555555',
                                    }}
                                  >
                                    <span
                                      aria-hidden="true"
                                      style={{
                                        position: 'absolute',
                                        left: '50%',
                                        top: '15%',
                                        bottom: '15%',
                                        borderLeft: '0.8px dotted #CCCCCC',
                                      }}
                                    />
                                    <span
                                      aria-hidden="true"
                                      style={{
                                        position: 'absolute',
                                        top: '50%',
                                        left: '15%',
                                        right: '15%',
                                        borderTop: '0.8px dotted #CCCCCC',
                                      }}
                                    />
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <footer className="print-page-footer pt-4 text-center text-[10pt] font-bold text-neutral-700 tabular-nums">
                {qPage.pageNumber}
              </footer>
            </div>
          </article>
        );
      })}

      {/* =========================================================
          OPTIONAL FINAL PAGE: 정답지 (Separate Page — Never on Student Sheet)
         ========================================================= */}
      {options.includeAnswerKey && (
        <article
          className={`print-page a4-preview-sheet ${isEnlarged ? 'a4-enlarged-sheet' : ''} ${
            previewFilter === 'spread' ? 'xl:col-span-2' : ''
          }`}
          aria-label="별도 정답지"
        >
          <div className="a4-printable-inner">
            <div className="space-y-5">
              <header
                className="flex items-center justify-between gap-3 pb-2"
                style={{ borderBottom: '1.5px solid #2A3A2E' }}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <ChadokLogo size={26} forPrint />
                  <span className="text-[11pt] font-bold text-black">
                    {isStoryLesson ? '천천히 문해력 · 전래동화편' : '천천히 문해력 · 독해 기초편'} · 정답지 (
                    {lesson.themeName.replace(/^이야기 보따리 · /, '')}{' '}
                    {String(lesson.lessonNumber).padStart(2, '0')}
                    {isStoryLesson ? '편' : '차시'} · {lesson.title})
                  </span>
                </div>
                <span className="text-[9.5pt] text-neutral-600 shrink-0">확인용</span>
              </header>

              <div className="space-y-3.5 pt-2">
                {questions.map((q, idx) => (
                  <div
                    key={`ans-${q.id}`}
                    className="question-block print-avoid-break pb-3 space-y-1"
                    style={{ borderBottom: '1px solid #E5E5E5' }}
                  >
                    <p className="text-[11.5pt] font-bold text-black">
                      {idx + 1}번 정답: {getAnswerLabel(q.id)}
                    </p>
                    <p className="text-[10pt] text-neutral-700">참고 문장 안내: {q.hint}</p>
                  </div>
                ))}
              </div>
            </div>

            <footer className="print-page-footer pt-4 text-center text-[10pt] font-bold text-neutral-700">
              정답지
            </footer>
          </div>
        </article>
      )}
    </div>
  );
};
