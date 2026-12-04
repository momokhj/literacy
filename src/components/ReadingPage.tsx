import React from 'react';
import { ArrowLeft, ArrowRight, Square, Volume2 } from 'lucide-react';
import {
  LessonContent,
  MapPlaceNode,
  PassageParagraph,
  PassageSentence,
  TeacherSettings,
} from '../types/literacy';
import { getLearningTextStyle } from '../utils/typography';
import { HighlightedSentence } from './HighlightedSentence';
import { StoryArtwork } from './StoryArtwork';
import { VisualSymbol } from './VisualSymbols';

interface ReadingPageProps {
  lesson: LessonContent;
  settings: TeacherSettings;
  scaleFactor: number;
  compact: boolean;
  isReadingPassage: boolean;
  activeSpokenId: string | null;
  hintSentenceId: string | null;
  singleSentenceIdx: number;
  onChangeSingleSentenceIdx: (idx: number) => void;
  onToggleReadPassage: () => void;
  onSpeakSingle: (text: string, itemId: string) => void;
}

export function getSentenceSpeechText(sentence: PassageSentence): string {
  if (sentence.speaker) return `${sentence.speaker}. ${sentence.text}`;
  if (sentence.label) return `${sentence.label}. ${sentence.text}`;
  if (sentence.stepNumber) return `${sentence.stepNumber}단계. ${sentence.text}`;
  return sentence.text;
}

const InvitationCornerAccents: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const ink = isDark ? '#EAEAEA' : '#4A3B31';
  return (
    <div
      className="flex items-center justify-between pointer-events-none select-none -mt-1 mb-1"
      aria-hidden="true"
    >
      <svg width="34" height="32" viewBox="0 0 36 34" fill="none">
        <ellipse cx="12" cy="12" rx="7" ry="8.5" fill={isDark ? 'none' : '#E98159'} stroke={ink} strokeWidth="1.8" />
        <ellipse cx="23" cy="14" rx="6.5" ry="8" fill={isDark ? 'none' : '#F4D779'} stroke={ink} strokeWidth="1.8" />
        <path d="M12 20.5 Q10 26 13 31" stroke={ink} strokeWidth="1.5" strokeLinecap="round" />
        <path d="M23 22 Q25 27 22 31" stroke={ink} strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <svg width="34" height="32" viewBox="0 0 36 34" fill="none">
        <rect x="6" y="17" width="24" height="12" rx="3" fill={isDark ? 'none' : '#F4D779'} stroke={ink} strokeWidth="1.8" />
        <path d="M6 21 Q12 24 18 21 Q24 18 30 21" stroke={isDark ? ink : '#E9A2B3'} strokeWidth="2.2" fill="none" />
        <rect x="16" y="9" width="4" height="8" rx="1" fill={isDark ? 'none' : '#8DA77B'} stroke={ink} strokeWidth="1.5" />
        <path d="M18 3 C20 6, 20 8, 18 8.5 C16 8, 16 6, 18 3 Z" fill={isDark ? ink : '#E98159'} />
      </svg>
    </div>
  );
};

const MAP_ACCENT_COLORS: Record<NonNullable<MapPlaceNode['accent']>, { bg: string; border: string }> = {
  sage: { bg: '#EDF3E8', border: '#8DA77B' },
  butter: { bg: '#FCF4D6', border: '#D4B048' },
  coral: { bg: '#FCEAE2', border: '#E98159' },
  blue: { bg: '#EAF1F8', border: '#86A8CE' },
  pink: { bg: '#F9ECEF', border: '#E9A2B3' },
  cream: { bg: '#FAF4E7', border: '#C9B89E' },
};

export const ReadingPage: React.FC<ReadingPageProps> = ({
  lesson,
  settings,
  scaleFactor,
  compact,
  isReadingPassage,
  activeSpokenId,
  hintSentenceId,
  singleSentenceIdx,
  onChangeSingleSentenceIdx,
  onToggleReadPassage,
  onSpeakSingle,
}) => {
  const allSentences = lesson.paragraphs.flatMap((p) => p.sentences);
  const passageTextStyle = getLearningTextStyle(settings, scaleFactor);
  const tableTextStyle = getLearningTextStyle(settings, scaleFactor * 0.84);
  const vocabTextStyle = getLearningTextStyle(settings, scaleFactor * 0.78);
  const canIndividualSpeak = settings.enableTTS && settings.enableIndividualTTS;
  const isDark = settings.contrastMode === 'hc2' || settings.contrastMode === 'hc3';
  const numLabel = String(lesson.lessonNumber).padStart(2, '0');

  const isSentenceActive = (sentenceId: string) =>
    (settings.highlightCurrentSentence && activeSpokenId === sentenceId) ||
    hintSentenceId === sentenceId;

  const getSpeakHandlers = (sentence: PassageSentence) => {
    if (!canIndividualSpeak) return {};
    const spoken = getSentenceSpeechText(sentence);
    return {
      tabIndex: 0,
      role: 'button' as const,
      'aria-label': `문장 듣기: ${spoken}`,
      onClick: () => onSpeakSingle(spoken, sentence.id),
      onKeyDown: (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSpeakSingle(spoken, sentence.id);
        }
      },
    };
  };

  const renderBlock = (block: PassageParagraph) => {
    const kind = block.kind || 'lineByLine';

    if (kind === 'lineByLine') {
      return (
        <div key={block.id} className="space-y-1">
          {block.sentences.map((sentence) => {
            const active = isSentenceActive(sentence.id);
            return (
              <p
                key={sentence.id}
                className={`font-learning rounded-lg px-2 py-0.5 transition-colors ${
                  canIndividualSpeak ? 'cursor-pointer hover:underline decoration-1 underline-offset-4' : ''
                }`}
                style={{
                  ...passageTextStyle,
                  backgroundColor: active ? 'var(--sentence-active-bg)' : 'transparent',
                  outline: active ? '1.5px solid var(--sentence-active-border)' : 'none',
                }}
                {...getSpeakHandlers(sentence)}
              >
                <HighlightedSentence
                  text={sentence.text}
                  highlights={sentence.highlights}
                  highlightStyle={settings.highlightStyle}
                  contrastMode={settings.contrastMode}
                />
              </p>
            );
          })}
        </div>
      );
    }

    if (kind === 'paragraph') {
      const effectivePt = Math.max(12, Math.round(settings.fontSizePt * scaleFactor));
      const useLeftFallback = effectivePt >= 26;
      return (
        <p
          key={block.id}
          lang="ko"
          className={`font-learning reading-passage-paragraph px-1 ${
            useLeftFallback ? 'reading-passage-left' : ''
          }`}
          style={passageTextStyle}
        >
          {block.sentences.map((sentence, sIdx) => {
            const active = isSentenceActive(sentence.id);
            return (
              <React.Fragment key={sentence.id}>
                <span
                  className={`rounded-md transition-colors ${active ? 'px-1 py-0.5' : ''} ${
                    canIndividualSpeak ? 'cursor-pointer hover:underline decoration-1 underline-offset-4' : ''
                  }`}
                  style={{
                    display: 'inline',
                    backgroundColor: active ? 'var(--sentence-active-bg)' : 'transparent',
                    outline: active ? '1.5px solid var(--sentence-active-border)' : 'none',
                  }}
                  {...getSpeakHandlers(sentence)}
                >
                  <HighlightedSentence
                    text={sentence.text}
                    highlights={sentence.highlights}
                    highlightStyle={settings.highlightStyle}
                    contrastMode={settings.contrastMode}
                  />
                </span>
                {sIdx < block.sentences.length - 1 ? ' ' : ''}
              </React.Fragment>
            );
          })}
        </p>
      );
    }

    if (kind === 'heading') {
      return (
        <div key={block.id} className="text-center pb-1">
          {block.sentences.map((sentence) => {
            const active = isSentenceActive(sentence.id);
            return (
              <p
                key={sentence.id}
                className={`font-learning font-bold rounded-lg px-2 py-1 inline-block transition-colors ${
                  canIndividualSpeak ? 'cursor-pointer hover:underline decoration-1 underline-offset-4' : ''
                }`}
                style={{
                  ...passageTextStyle,
                  fontSize: `${Math.max(15, Math.round(settings.fontSizePt * scaleFactor * 1.06))}pt`,
                  backgroundColor: active ? 'var(--sentence-active-bg)' : 'transparent',
                  outline: active ? '1.5px solid var(--sentence-active-border)' : 'none',
                }}
                {...getSpeakHandlers(sentence)}
              >
                <HighlightedSentence
                  text={sentence.text}
                  highlights={sentence.highlights}
                  highlightStyle={settings.highlightStyle}
                  contrastMode={settings.contrastMode}
                />
              </p>
            );
          })}
        </div>
      );
    }

    if (kind === 'greeting' || kind === 'diaryMeta') {
      return (
        <div
          key={block.id}
          className={kind === 'diaryMeta' ? 'pb-1.5 mb-0.5' : ''}
          style={kind === 'diaryMeta' ? { borderBottom: '1px dashed var(--border-strong)' } : undefined}
        >
          {block.sentences.map((sentence) => {
            const active = isSentenceActive(sentence.id);
            return (
              <p
                key={sentence.id}
                className={`font-learning font-bold rounded-lg px-1 py-0.5 transition-colors ${
                  canIndividualSpeak ? 'cursor-pointer hover:underline decoration-1 underline-offset-4' : ''
                }`}
                style={{
                  ...passageTextStyle,
                  color: kind === 'diaryMeta' ? 'var(--highlight-color)' : undefined,
                  backgroundColor: active ? 'var(--sentence-active-bg)' : 'transparent',
                  outline: active ? '1.5px solid var(--sentence-active-border)' : 'none',
                }}
                {...getSpeakHandlers(sentence)}
              >
                <HighlightedSentence
                  text={sentence.text}
                  highlights={sentence.highlights}
                  highlightStyle={settings.highlightStyle}
                  contrastMode={settings.contrastMode}
                />
              </p>
            );
          })}
        </div>
      );
    }

    if (kind === 'infoList') {
      return (
        <dl
          key={block.id}
          className="rounded-xl px-3.5 py-2.5 space-y-1.5 my-1"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            border: '1px solid var(--border)',
          }}
        >
          {block.sentences.map((sentence) => {
            const active = isSentenceActive(sentence.id);
            const labelHighlights =
              sentence.label && lesson.coreVocabulary.includes(sentence.label)
                ? [{ text: sentence.label, kind: 'vocab' as const }]
                : [];
            return (
              <div
                key={sentence.id}
                className={`flex items-baseline gap-2.5 rounded-lg px-2 py-0.5 transition-colors ${
                  canIndividualSpeak ? 'cursor-pointer hover:underline decoration-1 underline-offset-4' : ''
                }`}
                style={{
                  ...passageTextStyle,
                  backgroundColor: active ? 'var(--sentence-active-bg)' : 'transparent',
                  outline: active ? '1.5px solid var(--sentence-active-border)' : 'none',
                }}
                {...getSpeakHandlers(sentence)}
              >
                <dt className="font-bold font-learning shrink-0 min-w-[3.8em]">
                  <HighlightedSentence
                    text={sentence.label || ''}
                    highlights={labelHighlights}
                    highlightStyle={settings.highlightStyle}
                    contrastMode={settings.contrastMode}
                  />
                </dt>
                <span aria-hidden="true" style={{ color: 'var(--text-muted)' }}>
                  :
                </span>
                <dd className="font-learning flex-1 min-w-0">
                  <HighlightedSentence
                    text={sentence.text}
                    highlights={sentence.highlights}
                    highlightStyle={settings.highlightStyle}
                    contrastMode={settings.contrastMode}
                  />
                </dd>
              </div>
            );
          })}
        </dl>
      );
    }

    if (kind === 'table') {
      return (
        <div
          key={block.id}
          className="overflow-x-auto rounded-xl my-1"
          style={{ border: '1.5px solid var(--border-strong)' }}
        >
          <table className="w-full border-collapse text-left">
            {block.tableHeaders && block.tableHeaders.length > 0 && (
              <thead>
                <tr
                  style={{
                    backgroundColor: 'var(--bg-sage)',
                    borderBottom: '1.5px solid var(--border-strong)',
                  }}
                >
                  {block.tableHeaders.map((header, hIdx) => (
                    <th
                      key={`${block.id}-th-${hIdx}`}
                      className="px-2.5 py-2 font-learning font-bold whitespace-nowrap"
                      style={tableTextStyle}
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {block.sentences.map((sentence, rIdx) => {
                const active = isSentenceActive(sentence.id);
                const rowCells = sentence.cells && sentence.cells.length > 0 ? sentence.cells : [sentence.text];
                return (
                  <tr
                    key={sentence.id}
                    className={`transition-colors ${canIndividualSpeak ? 'cursor-pointer' : ''}`}
                    style={{
                      backgroundColor: active
                        ? 'var(--sentence-active-bg)'
                        : rIdx % 2 === 1
                          ? 'var(--bg-subtle)'
                          : 'var(--bg-surface)',
                      borderTop: rIdx > 0 ? '1px solid var(--border)' : 'none',
                      outline: active ? '2px solid var(--sentence-active-border)' : 'none',
                    }}
                    {...getSpeakHandlers(sentence)}
                  >
                    {rowCells.map((cell, cIdx) => (
                      <td
                        key={`${sentence.id}-c-${cIdx}`}
                        className={`px-2.5 py-2 font-learning align-top ${cIdx === 0 ? 'font-bold whitespace-nowrap' : ''}`}
                        style={tableTextStyle}
                      >
                        <HighlightedSentence
                          text={cell}
                          highlights={sentence.highlights}
                          highlightStyle={settings.highlightStyle}
                          contrastMode={settings.contrastMode}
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
        <ol key={block.id} className="space-y-2 my-1">
          {block.sentences.map((sentence, idx) => {
            const active = isSentenceActive(sentence.id);
            const stepNo = sentence.stepNumber ?? idx + 1;
            return (
              <li
                key={sentence.id}
                className={`flex items-start gap-2.5 rounded-xl px-2.5 py-1.5 transition-colors ${
                  canIndividualSpeak ? 'cursor-pointer hover:underline decoration-1 underline-offset-4' : ''
                }`}
                style={{
                  ...passageTextStyle,
                  backgroundColor: active ? 'var(--sentence-active-bg)' : 'var(--bg-subtle)',
                  border: active
                    ? '1.5px solid var(--sentence-active-border)'
                    : '1px solid var(--border)',
                }}
                {...getSpeakHandlers(sentence)}
              >
                <span
                  className="inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold shrink-0 mt-0.5 tabular-nums"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-fg)',
                  }}
                >
                  {stepNo}
                </span>
                <span className="font-learning flex-1 min-w-0">
                  <HighlightedSentence
                    text={sentence.text}
                    highlights={sentence.highlights}
                    highlightStyle={settings.highlightStyle}
                    contrastMode={settings.contrastMode}
                  />
                </span>
              </li>
            );
          })}
        </ol>
      );
    }

    if (kind === 'mapBlock') {
      const nodes = block.mapNodes || [];
      const row0 = nodes.filter((n) => n.row === 0).sort((a, b) => a.col - b.col);
      const row1 = nodes.filter((n) => n.row === 1).sort((a, b) => a.col - b.col);

      const renderNode = (node: MapPlaceNode) => {
        const colors = MAP_ACCENT_COLORS[node.accent || 'cream'];
        return (
          <div
            key={node.id}
            className="rounded-xl px-2.5 py-2 text-center flex flex-col items-center justify-center min-h-[54px]"
            style={{
              backgroundColor: isDark ? 'var(--bg-subtle)' : colors.bg,
              border: `1.5px solid ${isDark ? 'var(--border-strong)' : colors.border}`,
            }}
          >
            <span className="font-learning font-bold leading-snug" style={tableTextStyle}>
              {node.label}
            </span>
            {node.sublabel && (
              <span className="text-[11px] font-medium mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                {node.sublabel}
              </span>
            )}
          </div>
        );
      };

      return (
        <div key={block.id} className="space-y-2.5 my-1">
          <div
            className="rounded-xl p-3 space-y-2"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1.5px solid var(--border-strong)',
            }}
            aria-label={block.mapTitle || '안내 지도'}
          >
            {block.mapTitle && (
              <div className="text-xs font-bold text-center" style={{ color: 'var(--highlight-color)' }}>
                {block.mapTitle}
              </div>
            )}
            <div className="grid grid-cols-3 gap-2">{row0.map(renderNode)}</div>
            <div
              className="rounded-md py-1 text-center text-xs font-bold tracking-wide"
              style={{
                backgroundColor: isDark ? 'var(--bg-subtle)' : '#ECE7DA',
                color: 'var(--text-secondary)',
                borderTop: '1.5px dashed var(--border-strong)',
                borderBottom: '1.5px dashed var(--border-strong)',
              }}
            >
              {block.mapRoadLabel || '중앙 큰길 (횡단보도)'}
            </div>
            <div className="grid grid-cols-3 gap-2">{row1.map(renderNode)}</div>
          </div>

          {block.sentences.length > 0 && (
            <p className="font-learning px-1" style={passageTextStyle}>
              {block.sentences.map((sentence, sIdx) => {
                const active = isSentenceActive(sentence.id);
                return (
                  <React.Fragment key={sentence.id}>
                    <span
                      className={`rounded-md transition-colors ${active ? 'px-1 py-0.5' : ''} ${
                        canIndividualSpeak ? 'cursor-pointer hover:underline decoration-1 underline-offset-4' : ''
                      }`}
                      style={{
                        backgroundColor: active ? 'var(--sentence-active-bg)' : 'transparent',
                        outline: active ? '1.5px solid var(--sentence-active-border)' : 'none',
                      }}
                      {...getSpeakHandlers(sentence)}
                    >
                      <HighlightedSentence
                        text={sentence.text}
                        highlights={sentence.highlights}
                        highlightStyle={settings.highlightStyle}
                        contrastMode={settings.contrastMode}
                      />
                    </span>
                    {sIdx < block.sentences.length - 1 ? ' ' : ''}
                  </React.Fragment>
                );
              })}
            </p>
          )}
        </div>
      );
    }

    if (kind === 'poemStanza') {
      return (
        <div key={block.id} className="space-y-1 pl-3 py-1">
          {block.sentences.map((sentence) => {
            const active = isSentenceActive(sentence.id);
            return (
              <p
                key={sentence.id}
                className={`font-learning rounded-lg px-2 py-0.5 transition-colors ${
                  canIndividualSpeak ? 'cursor-pointer hover:underline decoration-1 underline-offset-4' : ''
                }`}
                style={{
                  ...passageTextStyle,
                  backgroundColor: active ? 'var(--sentence-active-bg)' : 'transparent',
                  outline: active ? '1.5px solid var(--sentence-active-border)' : 'none',
                }}
                {...getSpeakHandlers(sentence)}
              >
                <HighlightedSentence
                  text={sentence.text}
                  highlights={sentence.highlights}
                  highlightStyle={settings.highlightStyle}
                  contrastMode={settings.contrastMode}
                />
              </p>
            );
          })}
        </div>
      );
    }

    if (kind === 'dialogueLine') {
      return (
        <div key={block.id} className="pl-2 sm:pl-3">
          {block.sentences.map((sentence) => {
            const active = isSentenceActive(sentence.id);
            return (
              <div
                key={sentence.id}
                className={`flex items-baseline gap-2 rounded-lg px-2.5 py-1 transition-colors ${
                  canIndividualSpeak ? 'cursor-pointer hover:underline decoration-1 underline-offset-4' : ''
                }`}
                style={{
                  ...passageTextStyle,
                  backgroundColor: active ? 'var(--sentence-active-bg)' : 'transparent',
                  outline: active ? '1.5px solid var(--sentence-active-border)' : 'none',
                  borderLeft: '2.5px solid var(--border-strong)',
                }}
                {...getSpeakHandlers(sentence)}
              >
                {sentence.speaker && (
                  <span
                    className="font-bold font-learning shrink-0"
                    style={{ color: 'var(--highlight-color)' }}
                  >
                    {sentence.speaker}:
                  </span>
                )}
                <span className="font-learning flex-1 min-w-0">
                  <HighlightedSentence
                    text={sentence.text}
                    highlights={sentence.highlights}
                    highlightStyle={settings.highlightStyle}
                    contrastMode={settings.contrastMode}
                  />
                </span>
              </div>
            );
          })}
        </div>
      );
    }

    if (kind === 'receiptSummary') {
      return (
        <div
          key={block.id}
          className="pt-2 mt-1 space-y-1"
          style={{ borderTop: '1.5px dashed var(--border-strong)' }}
        >
          {block.sentences.map((sentence) => {
            const active = isSentenceActive(sentence.id);
            return (
              <div
                key={sentence.id}
                className={`flex items-baseline justify-between gap-3 rounded-lg px-2 py-0.5 font-bold tabular-nums transition-colors ${
                  canIndividualSpeak ? 'cursor-pointer' : ''
                }`}
                style={{
                  ...passageTextStyle,
                  backgroundColor: active ? 'var(--sentence-active-bg)' : 'transparent',
                  outline: active ? '1.5px solid var(--sentence-active-border)' : 'none',
                }}
                {...getSpeakHandlers(sentence)}
              >
                <span>{sentence.label}</span>
                <span>
                  <HighlightedSentence
                    text={sentence.text}
                    highlights={sentence.highlights}
                    highlightStyle={settings.highlightStyle}
                    contrastMode={settings.contrastMode}
                  />
                </span>
              </div>
            );
          })}
        </div>
      );
    }

    if (kind === 'footnote') {
      return (
        <div key={block.id} className="pt-1">
          {block.sentences.map((sentence) => (
            <p
              key={sentence.id}
              className="text-xs font-medium px-1"
              style={{ color: 'var(--text-muted)' }}
            >
              ※ {sentence.text}
            </p>
          ))}
        </div>
      );
    }

    // Date / Closing
    return (
      <div key={block.id} className={`text-right ${kind === 'date' ? 'pt-1' : ''}`}>
        {block.sentences.map((sentence) => {
          const active = isSentenceActive(sentence.id);
          return (
            <p
              key={sentence.id}
              className={`font-learning inline-block rounded-lg px-2 py-0.5 transition-colors ${
                kind === 'closing' ? 'font-bold' : 'font-medium'
              } ${canIndividualSpeak ? 'cursor-pointer hover:underline decoration-1 underline-offset-4' : ''}`}
              style={{
                ...passageTextStyle,
                backgroundColor: active ? 'var(--sentence-active-bg)' : 'transparent',
                outline: active ? '1.5px solid var(--sentence-active-border)' : 'none',
              }}
              {...getSpeakHandlers(sentence)}
            >
              <HighlightedSentence
                text={sentence.text}
                highlights={sentence.highlights}
                highlightStyle={settings.highlightStyle}
                contrastMode={settings.contrastMode}
              />
            </p>
          );
        })}
      </div>
    );
  };

  const renderPassageContainer = () => {
    const blocks = lesson.paragraphs.map((block) => renderBlock(block));

    if (lesson.textType === 'invitation') {
      return (
        <div
          aria-label="초대장 지문"
          className="rounded-2xl p-4 sm:p-5 space-y-2.5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '2px dashed var(--accent)',
          }}
        >
          <InvitationCornerAccents isDark={isDark} />
          {blocks}
        </div>
      );
    }

    if (lesson.textType === 'letter') {
      return (
        <div
          aria-label="편지글 지문"
          className="rounded-2xl p-4 sm:p-5 space-y-2.5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1.5px solid var(--border-strong)',
            borderTop: '4px solid var(--accent)',
          }}
        >
          {blocks}
        </div>
      );
    }

    if (lesson.textType === 'notice' || lesson.textType === 'weather' || lesson.textType === 'program') {
      return (
        <div
          aria-label="안내문 지문"
          className="rounded-2xl p-4 sm:p-5 space-y-2.5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1.5px solid var(--border-strong)',
            borderTop: '4px solid var(--accent)',
          }}
        >
          {blocks}
        </div>
      );
    }

    if (lesson.textType === 'receipt') {
      return (
        <div
          aria-label="영수증 지문"
          className="rounded-xl p-4 sm:p-5 space-y-2 max-w-md mx-auto"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1.5px dashed var(--border-strong)',
          }}
        >
          {blocks}
        </div>
      );
    }

    if (lesson.textType === 'diary') {
      return (
        <div
          aria-label="일기 지문"
          className="rounded-2xl p-4 sm:p-5 space-y-2.5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1.5px solid var(--border)',
          }}
        >
          {blocks}
        </div>
      );
    }

    if (lesson.textType === 'dialogue') {
      return (
        <div aria-label="대화문 지문" className="space-y-2.5">
          {blocks}
        </div>
      );
    }

    const isAllParagraphs =
      lesson.paragraphs.length > 0 && lesson.paragraphs.every((p) => p.kind === 'paragraph');
    const effectivePt = Math.max(12, Math.round(settings.fontSizePt * scaleFactor));
    const useLeftFallback = effectivePt >= 26;

    if (isAllParagraphs) {
      return (
        <div
          aria-label="독해 지문"
          lang="ko"
          className={`reading-passage ${useLeftFallback ? 'reading-passage-left' : ''}`}
        >
          {blocks}
        </div>
      );
    }

    return (
      <div
        aria-label="독해 지문"
        className={lesson.paragraphs.some((p) => p.kind && p.kind !== 'lineByLine') ? 'space-y-2.5' : 'space-y-1.5'}
      >
        {blocks}
      </div>
    );
  };

  const currentSingleSentence = allSentences[singleSentenceIdx];

  return (
    <section
      aria-labelledby="reading-page-title"
      className={`cd-page flex flex-col justify-between ${
        compact ? 'p-5 sm:p-7' : 'p-6 sm:p-9'
      }`}
    >
      <div className={compact ? 'space-y-4' : 'space-y-6'}>
        {/* Top Meta + Single Read-Aloud Button */}
        <div
          className="flex items-center justify-between gap-2 pb-2.5"
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          <span className="text-xs sm:text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>
            {lesson.themeName} · {numLabel}차시
            {lesson.textTypeLabel ? ` · ${lesson.textTypeLabel}` : ''}
          </span>

          {settings.enableTTS && (
            <button
              type="button"
              onClick={onToggleReadPassage}
              className={`min-h-[40px] px-3 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                isReadingPassage ? 'cd-btn-primary' : 'cd-btn-secondary'
              }`}
              aria-label={isReadingPassage ? '글 읽어주기 정지' : '글 전체 읽어주기'}
            >
              {isReadingPassage ? (
                <>
                  <Square className="w-3.5 h-3.5" aria-hidden="true" />
                  읽기 정지
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                  글 읽어주기
                </>
              )}
            </button>
          )}
        </div>

        {/* Passage Title */}
        <h1
          id="reading-page-title"
          className="font-bold font-learning text-center tracking-tight"
          style={{
            fontSize: `${Math.max(18, Math.round(settings.fontSizePt * scaleFactor * 1.18))}pt`,
            lineHeight: 1.35,
          }}
        >
          {lesson.title}
        </h1>

        {/* Representative Illustration */}
        {settings.showPassageIllustration && (
          <figure className="mx-auto w-full" style={{ maxWidth: compact ? '285px' : '400px' }}>
            <StoryArtwork
              src={lesson.illustrationPath}
              alt={lesson.illustrationAlt}
              className="w-full aspect-[4/3] rounded-xl"
              style={{ border: '1px solid var(--border)' }}
            />
          </figure>
        )}

        {/* Reading Passage */}
        {settings.readingMode === 'full' ? (
          renderPassageContainer()
        ) : (
          <div className="space-y-3" aria-label="한 문장씩 읽기">
            {currentSingleSentence && (
              <p
                className={`font-learning rounded-xl px-4 py-4 text-center ${
                  canIndividualSpeak ? 'cursor-pointer' : ''
                }`}
                style={{
                  ...passageTextStyle,
                  backgroundColor: settings.highlightCurrentSentence
                    ? 'var(--sentence-active-bg)'
                    : 'var(--bg-subtle)',
                  border: '1.5px solid var(--sentence-active-border)',
                }}
                tabIndex={canIndividualSpeak ? 0 : undefined}
                role={canIndividualSpeak ? 'button' : undefined}
                onClick={
                  canIndividualSpeak
                    ? () =>
                        onSpeakSingle(
                          getSentenceSpeechText(currentSingleSentence),
                          currentSingleSentence.id
                        )
                    : undefined
                }
                onKeyDown={
                  canIndividualSpeak
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSpeakSingle(
                            getSentenceSpeechText(currentSingleSentence),
                            currentSingleSentence.id
                          );
                        }
                      }
                    : undefined
                }
              >
                {currentSingleSentence.speaker && (
                  <strong className="mr-1.5" style={{ color: 'var(--highlight-color)' }}>
                    {currentSingleSentence.speaker}:
                  </strong>
                )}
                {currentSingleSentence.label && (
                  <strong className="mr-1.5">{currentSingleSentence.label}:</strong>
                )}
                {currentSingleSentence.stepNumber && (
                  <strong className="mr-1.5">{currentSingleSentence.stepNumber}.</strong>
                )}
                <HighlightedSentence
                  text={currentSingleSentence.text}
                  highlights={currentSingleSentence.highlights}
                  highlightStyle={settings.highlightStyle}
                  contrastMode={settings.contrastMode}
                />
              </p>
            )}
            <div className="flex items-center justify-between text-sm">
              <button
                type="button"
                disabled={singleSentenceIdx === 0}
                onClick={() => onChangeSingleSentenceIdx(Math.max(0, singleSentenceIdx - 1))}
                className="cd-btn-secondary min-h-[40px] px-3 rounded-lg font-bold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                이전 문장
              </button>
              <span className="tabular-nums font-bold" style={{ color: 'var(--text-secondary)' }}>
                {singleSentenceIdx + 1} / {allSentences.length}
              </span>
              <button
                type="button"
                disabled={singleSentenceIdx >= allSentences.length - 1}
                onClick={() =>
                  onChangeSingleSentenceIdx(Math.min(allSentences.length - 1, singleSentenceIdx + 1))
                }
                className="cd-btn-secondary min-h-[40px] px-3 rounded-lg font-bold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
              >
                다음 문장
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* Concise Vocabulary Block */}
        <div
          className="pt-3.5 space-y-1.5"
          style={{ borderTop: '1px solid var(--border)' }}
          aria-labelledby="vocab-inline-heading"
        >
          <h2
            id="vocab-inline-heading"
            className="text-sm font-bold"
            style={{ color: 'var(--highlight-color)' }}
          >
            주요 단어 알기
          </h2>
          <dl className="space-y-1">
            {lesson.vocabularyItems.map((item) => (
              <div
                key={item.id}
                className={`flex items-baseline gap-2 rounded px-1 py-0.5 ${
                  canIndividualSpeak ? 'cursor-pointer hover:underline decoration-1 underline-offset-4' : ''
                }`}
                tabIndex={canIndividualSpeak ? 0 : undefined}
                role={canIndividualSpeak ? 'button' : undefined}
                aria-label={canIndividualSpeak ? `단어 듣기: ${item.word}, ${item.definition}` : undefined}
                onClick={
                  canIndividualSpeak
                    ? () => onSpeakSingle(`${item.word}. ${item.definition}`, item.id)
                    : undefined
                }
                onKeyDown={
                  canIndividualSpeak
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSpeakSingle(`${item.word}. ${item.definition}`, item.id);
                        }
                      }
                    : undefined
                }
              >
                {settings.showVocabImages && (
                  <VisualSymbol
                    symbolId={item.symbolId}
                    alt={item.symbolAlt}
                    size={compact ? 24 : 30}
                    className="shrink-0 self-center"
                  />
                )}
                <dt className="font-bold font-learning shrink-0" style={vocabTextStyle}>
                  {item.word}
                </dt>
                <span aria-hidden="true" style={{ color: 'var(--text-muted)' }}>
                  :
                </span>
                <dd
                  className="font-learning flex-1 min-w-0"
                  style={{ ...vocabTextStyle, color: 'var(--text-secondary)' }}
                >
                  {item.definition}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Page Number Footer */}
      <div
        className="pt-4 mt-4 text-center text-xs font-bold tabular-nums"
        style={{ color: 'var(--text-muted)' }}
      >
        1
      </div>
    </section>
  );
};
