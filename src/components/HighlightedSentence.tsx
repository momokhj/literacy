import React from 'react';
import { ContrastModeOption, HighlightStyleOption, HighlightTarget } from '../types/literacy';

interface HighlightedSentenceProps {
  text: string;
  highlights: HighlightTarget[];
  highlightStyle: HighlightStyleOption;
  contrastMode?: ContrastModeOption;
  forPrint?: boolean;
  printGrayscale?: boolean;
}

export const HighlightedSentence: React.FC<HighlightedSentenceProps> = ({
  text,
  highlights,
  highlightStyle,
  contrastMode = 'default',
  forPrint = false,
  printGrayscale = false,
}) => {
  if (highlightStyle === 'none' || highlights.length === 0) {
    return <>{text}</>;
  }

  // Split text preserving matched highlight phrases in order
  const escaped = highlights.map((h) => h.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'g');
  const parts = text.split(regex);

  const isHighContrast = !forPrint && contrastMode !== 'default';

  const getSpanStyle = (): React.CSSProperties => {
    if (forPrint) {
      if (highlightStyle === 'bold') {
        return { fontWeight: 700 };
      }
      if (highlightStyle === 'boldColor') {
        return {
          fontWeight: 700,
          color: printGrayscale ? '#000000' : '#255A34',
          textDecoration: printGrayscale ? 'underline' : 'none',
          textUnderlineOffset: '4px',
        };
      }
      if (highlightStyle === 'marker') {
        return {
          fontWeight: 700,
          backgroundColor: printGrayscale ? '#E5E5E5' : '#FEF08A',
          padding: '0 3px',
          borderRadius: '4px',
        };
      }
      if (highlightStyle === 'underline') {
        return {
          fontWeight: 700,
          textDecoration: 'underline',
          textDecorationThickness: '2px',
          textUnderlineOffset: '4px',
        };
      }
    }

    switch (highlightStyle) {
      case 'bold':
        return { fontWeight: 700 };
      case 'boldColor':
        return {
          fontWeight: 700,
          color: 'var(--highlight-color)',
          textDecoration: isHighContrast ? 'underline' : 'none',
          textDecorationThickness: isHighContrast ? '2.5px' : undefined,
          textUnderlineOffset: '4px',
        };
      case 'marker':
        return {
          fontWeight: 700,
          backgroundColor: 'var(--highlight-bg)',
          color: 'var(--highlight-fg)',
          padding: '0 4px',
          borderRadius: '5px',
          boxDecorationBreak: 'clone',
        };
      case 'underline':
        return {
          fontWeight: 700,
          textDecoration: 'underline',
          textDecorationColor: 'var(--highlight-color)',
          textDecorationThickness: '3px',
          textUnderlineOffset: '5px',
        };
      default:
        return {};
    }
  };

  const highlightSet = new Set(highlights.map((h) => h.text));

  return (
    <>
      {parts.map((part, idx) => {
        if (highlightSet.has(part)) {
          return (
            <mark
              key={idx}
              className="keyword"
              style={{
                display: 'inline',
                backgroundColor: 'transparent',
                color: 'inherit',
                ...getSpanStyle(),
              }}
            >
              {part}
            </mark>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
};
