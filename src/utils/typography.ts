import React from 'react';
import { FontFamilyOption, SpacingOption, TeacherSettings } from '../types/literacy';

export const FONT_FAMILY_CSS: Record<FontFamilyOption, string> = {
  gothic: "'Noto Sans KR', sans-serif",
  batang: "'Noto Serif KR', serif",
  rounded: "'Gowun Dodum', 'Noto Sans KR', sans-serif",
  handwriting: "'Gaegu', 'Noto Sans KR', cursive, sans-serif",
};

export const LINE_HEIGHT_VALUE: Record<SpacingOption, number> = {
  normal: 1.7,
  wide: 1.95,
  extraWide: 2.3,
};

export const LETTER_SPACING_VALUE: Record<SpacingOption, string> = {
  normal: '0px',
  wide: '0.06em',
  extraWide: '0.14em',
};

export function getLearningTextStyle(
  settings: TeacherSettings,
  scaleMultiplier = 1
): React.CSSProperties {
  const effectivePt = Math.max(12, Math.round(settings.fontSizePt * scaleMultiplier));
  return {
    fontFamily: FONT_FAMILY_CSS[settings.fontFamily],
    fontSize: `${effectivePt}pt`,
    lineHeight: LINE_HEIGHT_VALUE[settings.lineHeight],
    letterSpacing: LETTER_SPACING_VALUE[settings.letterSpacing],
    wordSpacing: 'normal',
    wordBreak: 'keep-all',
    overflowWrap: 'break-word',
    lineBreak: 'strict',
  };
}
