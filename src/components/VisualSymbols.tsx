import React from 'react';

interface SymbolProps {
  symbolId: string;
  alt: string;
  size?: number;
  className?: string;
}

/**
 * Unified hand-drawn colored-pencil & crayon flat 2D SVG illustrations
 * matching Chadok's indie Korean picture-book palette:
 * Sage #8DA77B | Butter #F4D779 | Cream #FAF4E7 | Coral #E98159
 * Dusty Pink #E9A2B3 | Soft Blue #86A8CE | Olive #71875B | Warm Brown #9D785B
 * Outline: Warm dark brown #4A3B31
 */
export const VisualSymbol: React.FC<SymbolProps> = ({
  symbolId,
  alt,
  size = 64,
  className = '',
}) => {
  const INK = '#4A3B31';
  const SAGE = '#8DA77B';
  const BUTTER = '#F4D779';
  const CREAM = '#FAF4E7';
  const CORAL = '#E98159';
  const PINK = '#E9A2B3';
  const BLUE = '#86A8CE';
  const OLIVE = '#71875B';
  const BROWN = '#9D785B';
  const SKIN = '#F7DEC3';
  const BLUSH = '#E99B92';

  const renderArtwork = () => {
    switch (symbolId) {
      /* === 12 MAIN CURRICULUM THEME ILLUSTRATIONS === */
      case 'family':
      case 'people-4':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            {/* Mom */}
            <path d="M19 30 C16 20, 32 18, 31 30" fill={BROWN} />
            <circle cx="24" cy="28" r="7.5" fill={SKIN} />
            <circle cx="21.5" cy="28" r="1" fill={INK} stroke="none" />
            <circle cx="26.5" cy="28" r="1" fill={INK} stroke="none" />
            <circle cx="19.5" cy="30" r="1.6" fill={BLUSH} stroke="none" opacity="0.7" />
            <circle cx="28.5" cy="30" r="1.6" fill={BLUSH} stroke="none" opacity="0.7" />
            <path d="M13 59 C14 44, 34 44, 35 59 Z" fill={SAGE} />

            {/* Dad */}
            <path d="M49 23 C49 16, 63 16, 63 24" fill={INK} />
            <circle cx="56" cy="26" r="8" fill={SKIN} />
            <circle cx="53.5" cy="26" r="1" fill={INK} stroke="none" />
            <circle cx="58.5" cy="26" r="1" fill={INK} stroke="none" />
            <circle cx="51" cy="28.5" r="1.6" fill={BLUSH} stroke="none" opacity="0.7" />
            <circle cx="61" cy="28.5" r="1.6" fill={BLUSH} stroke="none" opacity="0.7" />
            <path d="M45 59 C46 43, 66 43, 67 59 Z" fill={BLUE} />

            {/* Older child */}
            <circle cx="35" cy="40" r="6.2" fill={SKIN} />
            <path d="M29 38 C31 33, 39 33, 41 38" fill={INK} />
            <circle cx="33" cy="40.5" r="0.9" fill={INK} stroke="none" />
            <circle cx="37" cy="40.5" r="0.9" fill={INK} stroke="none" />
            <path d="M27 64 C28 52, 42 52, 43 64 Z" fill={BUTTER} />

            {/* Younger child */}
            <circle cx="48" cy="43" r="5.5" fill={SKIN} />
            <path d="M43 41 C45 36.5, 51 36.5, 53 41" fill={INK} />
            <circle cx="46.2" cy="43.5" r="0.9" fill={INK} stroke="none" />
            <circle cx="49.8" cy="43.5" r="0.9" fill={INK} stroke="none" />
            <path d="M41 64 C42 54, 54 54, 55 64 Z" fill={CORAL} />
          </g>
        );

      case 'friends':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            {/* Two kids playing happily holding hands */}
            <path d="M18 28 C19 19, 34 19, 35 28" fill={INK} />
            <circle cx="26.5" cy="30" r="8.5" fill={SKIN} />
            <circle cx="23.8" cy="30" r="1.2" fill={INK} stroke="none" />
            <circle cx="29.2" cy="30" r="1.2" fill={INK} stroke="none" />
            <circle cx="21.5" cy="32.5" r="1.8" fill={BLUSH} stroke="none" opacity="0.7" />
            <circle cx="31.5" cy="32.5" r="1.8" fill={BLUSH} stroke="none" opacity="0.7" />
            <path d="M24.8 33.5 Q26.5 35.5 28.2 33.5" fill="none" strokeWidth="1.8" />
            <path d="M16 62 C17 47, 36 47, 37 62 Z" fill={SAGE} />

            <path d="M45 28 C46 19, 61 19, 62 28" fill={BROWN} />
            <circle cx="53.5" cy="30" r="8.5" fill={SKIN} />
            <circle cx="50.8" cy="30" r="1.2" fill={INK} stroke="none" />
            <circle cx="56.2" cy="30" r="1.2" fill={INK} stroke="none" />
            <circle cx="48.5" cy="32.5" r="1.8" fill={BLUSH} stroke="none" opacity="0.7" />
            <circle cx="58.5" cy="32.5" r="1.8" fill={BLUSH} stroke="none" opacity="0.7" />
            <path d="M51.8 33.5 Q53.5 35.5 55.2 33.5" fill="none" strokeWidth="1.8" />
            <path d="M43 62 C44 47, 63 47, 64 62 Z" fill={BUTTER} />

            {/* Holding hands */}
            <path d="M35 52 Q40 48 45 52" fill="none" strokeWidth="3" />
            {/* Tiny coral spark/flower between them */}
            <circle cx="40" cy="18" r="3" fill={CORAL} stroke="none" />
            <circle cx="36" cy="20" r="2" fill={PINK} stroke="none" />
            <circle cx="44" cy="20" r="2" fill={BUTTER} stroke="none" />
          </g>
        );

      case 'school':
      case 'school-icon':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            {/* Cozy school house */}
            <path d="M13 36 L37 18 L61 36 Z" fill={CORAL} />
            <rect x="17" y="36" width="40" height="27" rx="2" fill={CREAM} />
            <circle cx="37" cy="29" r="3.6" fill={BUTTER} />
            <rect x="23" y="42" width="8" height="8" rx="1.5" fill={BLUE} />
            <rect x="43" y="42" width="8" height="8" rx="1.5" fill={BLUE} />
            <rect x="33" y="51" width="8" height="12" rx="1.5" fill={BROWN} />
            {/* Cute little backpack in front-right */}
            <rect x="51" y="45" width="16" height="19" rx="5" fill={BUTTER} />
            <path d="M55 45 C55 40, 63 40, 63 45" fill="none" />
            <rect x="54.5" y="53" width="9" height="6" rx="2" fill={SAGE} />
          </g>
        );

      case 'neighborhood':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            {/* Small house */}
            <path d="M11 40 L25 26 L39 40 Z" fill={SAGE} />
            <rect x="14" y="40" width="22" height="23" rx="1.5" fill={CREAM} />
            <rect x="21" y="51" width="8" height="12" fill={BROWN} />
            <rect x="19" y="43" width="6" height="5" fill={BUTTER} />
            {/* Little shop with striped awning */}
            <rect x="41" y="34" width="26" height="29" rx="2" fill={CREAM} />
            <path d="M39 34 L69 34 L67 42 L41 42 Z" fill={CORAL} />
            <line x1="48" y1="34" x2="48" y2="42" stroke={CREAM} strokeWidth="3" />
            <line x1="59" y1="34" x2="59" y2="42" stroke={CREAM} strokeWidth="3" />
            <rect x="46" y="47" width="16" height="10" rx="1.5" fill={BLUE} />
          </g>
        );

      case 'health':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            {/* First aid kit */}
            <path d="M27 28 C27 22, 43 22, 43 28" fill="none" strokeWidth="3" />
            <rect x="13" y="28" width="44" height="33" rx="6" fill={CREAM} />
            <rect x="31" y="35" width="8" height="19" rx="2" fill={CORAL} stroke="none" />
            <rect x="25.5" y="40.5" width="19" height="8" rx="2" fill={CORAL} stroke="none" />
            {/* Yellow safety helmet */}
            <path d="M47 59 C47 45, 67 45, 67 59 Z" fill={BUTTER} />
            <line x1="45" y1="59" x2="69" y2="59" strokeWidth="3" />
          </g>
        );

      case 'seasons':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            {/* Butter yellow sun */}
            <circle cx="25" cy="24" r="9.5" fill={BUTTER} />
            <line x1="25" y1="9" x2="25" y2="12" />
            <line x1="11" y1="24" x2="14" y2="24" />
            <line x1="15" y1="14" x2="17" y2="16" />
            <line x1="35" y1="14" x2="33" y2="16" />
            {/* Soft blue fluffy cloud */}
            <path d="M38 36 H62 C67 36 68 29 62 27 C61 21 53 19 48 24 C43 22 37 26 38 31 C34 32 35 36 38 36 Z" fill={BLUE} />
            {/* Olive leaf */}
            <path d="M18 59 C17 47, 30 43, 35 48 C34 57, 25 62, 18 59 Z" fill={OLIVE} />
            <line x1="16" y1="61" x2="29" y2="51" strokeWidth="2" />
            {/* Snowflake */}
            <g stroke={BLUE} strokeWidth="2.6">
              <line x1="53" y1="45" x2="53" y2="63" />
              <line x1="44" y1="54" x2="62" y2="54" />
              <line x1="47" y1="48" x2="59" y2="60" />
              <line x1="59" y1="48" x2="47" y2="60" />
            </g>
          </g>
        );

      case 'daily-joy':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            {/* Musical note */}
            <ellipse cx="22" cy="53" rx="6.5" ry="5" fill={CORAL} />
            <ellipse cx="40" cy="49" rx="6.5" ry="5" fill={BUTTER} />
            <path d="M28 52 V24 L46 20 V48" fill="none" strokeWidth="3" />
            {/* Art palette / crayon */}
            <path d="M47 45 C47 36, 66 36, 67 48 C68 58, 56 64, 49 58 C45 55, 51 51, 49 48 Z" fill={CREAM} />
            <circle cx="55" cy="44" r="2.6" fill={CORAL} stroke="none" />
            <circle cx="62" cy="47" r="2.6" fill={BLUE} stroke="none" />
            <circle cx="58" cy="54" r="2.6" fill={SAGE} stroke="none" />
          </g>
        );

      case 'economy':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            {/* Shopping basket */}
            <path d="M16 37 L64 37 L59 62 H21 Z" fill={SAGE} />
            <path d="M27 37 C27 25, 53 25, 53 37" fill="none" strokeWidth="3" />
            <line x1="20" y1="47" x2="60" y2="47" strokeWidth="2" />
            <line x1="33" y1="37" x2="35" y2="62" strokeWidth="2" />
            <line x1="47" y1="37" x2="45" y2="62" strokeWidth="2" />
            {/* Butter yellow coin */}
            <circle cx="55" cy="24" r="10.5" fill={BUTTER} />
            <text x="55" y="28.5" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK} stroke="none">
              ₩
            </text>
          </g>
        );

      case 'emotions':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            {/* Happy face */}
            <circle cx="28" cy="36" r="15" fill={BUTTER} />
            <circle cx="23.5" cy="34" r="1.5" fill={INK} stroke="none" />
            <circle cx="32.5" cy="34" r="1.5" fill={INK} stroke="none" />
            <circle cx="20.5" cy="37.5" r="2.2" fill={BLUSH} stroke="none" opacity="0.7" />
            <circle cx="35.5" cy="37.5" r="2.2" fill={BLUSH} stroke="none" opacity="0.7" />
            <path d="M23.5 40 Q28 45 32.5 40" fill="none" />
            {/* Warm heart */}
            <path d="M55 56 C44 47, 40 39, 42 33 C44 27, 51 26, 55 32 C59 26, 66 27, 68 33 C70 39, 66 47, 55 56 Z" fill={PINK} />
            {/* Small secondary heart */}
            <path d="M47 23 C43 20, 41 16, 43 14 C44.5 12, 46.5 13, 47 15 C47.5 13, 49.5 12, 51 14 C53 16, 51 20, 47 23 Z" fill={CORAL} />
          </g>
        );

      case 'nature':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            {/* Crayon tree */}
            <rect x="23" y="42" width="7" height="20" rx="2" fill={BROWN} />
            <path d="M13 33 C11 20, 22 14, 28 16 C36 14, 44 23, 41 34 C39 43, 16 44, 13 33 Z" fill={OLIVE} />
            {/* Little bunny */}
            <ellipse cx="52" cy="32" rx="3" ry="8" fill={CREAM} />
            <ellipse cx="59" cy="32" rx="3" ry="8" fill={CREAM} />
            <circle cx="55.5" cy="45" r="9" fill={CREAM} />
            <circle cx="52.5" cy="44" r="1.2" fill={INK} stroke="none" />
            <circle cx="58.5" cy="44" r="1.2" fill={INK} stroke="none" />
            <circle cx="50" cy="46.5" r="1.8" fill={PINK} stroke="none" />
            <circle cx="61" cy="46.5" r="1.8" fill={PINK} stroke="none" />
            {/* Flower */}
            <circle cx="38" cy="56" r="4" fill={BUTTER} />
            <circle cx="38" cy="56" r="1.5" fill={CORAL} stroke="none" />
          </g>
        );

      case 'korea':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            {/* Hanok roof house */}
            <path d="M12 43 Q32 25 52 43 Z" fill={SAGE} />
            <rect x="18" y="43" width="28" height="20" fill={CREAM} />
            <rect x="28" y="50" width="8" height="13" fill={BROWN} />
            {/* Taegeukgi flag */}
            <line x1="48" y1="15" x2="48" y2="62" strokeWidth="2.8" />
            <rect x="48" y="16" width="22" height="16" rx="1.5" fill="#FFFFFF" />
            <circle cx="59" cy="24" r="4.5" fill={CORAL} stroke="none" />
            <path d="M54.5 24 A4.5 4.5 0 0 0 63.5 24 C61 24, 59 22.5, 59 24 C59 25.5, 57 24, 54.5 24 Z" fill={BLUE} stroke="none" />
          </g>
        );

      case 'earth':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="40" cy="43" r="21" fill={BLUE} />
            <path d="M24 38 C29 31, 37 33, 36 42 C35 49, 27 51, 22 45 Z" fill={SAGE} stroke="none" />
            <path d="M44 30 C52 29, 58 37, 54 46 C50 52, 43 49, 44 41 Z" fill={OLIVE} stroke="none" />
            {/* Sprout on top of earth */}
            <path d="M40 22 V13" strokeWidth="2.5" />
            <path d="M40 17 C33 12, 28 15, 31 20 C34 22, 38 20, 40 18 Z" fill={SAGE} />
            <path d="M40 16 C47 11, 52 14, 49 19 C46 21, 42 19, 40 17 Z" fill={OLIVE} />
          </g>
        );

      /* === VOCABULARY & PICTURE-CHOICE ILLUSTRATIONS (Crisp, Clear, Uncluttered) === */
      case 'blocks':
        return (
          <g stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <rect x="13" y="42" width="24" height="22" rx="3" fill={CORAL} />
            <rect x="43" y="42" width="24" height="22" rx="3" fill={BLUE} />
            <rect x="28" y="21" width="24" height="21" rx="3" fill={BUTTER} />
            <path d="M40 7 L54 21 L26 21 Z" fill={SAGE} />
          </g>
        );

      case 'soccer':
        return (
          <g stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="40" cy="40" r="24" fill={CREAM} />
            <polygon points="40,29 49,36 46,47 34,47 31,36" fill={INK} />
            <line x1="40" y1="29" x2="40" y2="16" />
            <line x1="49" y1="36" x2="62" y2="32" />
            <line x1="31" y1="36" x2="18" y2="32" />
            <line x1="46" y1="47" x2="55" y2="59" />
            <line x1="34" y1="47" x2="25" y2="59" />
          </g>
        );

      case 'sandwich':
        return (
          <g stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M40 15 L69 57 L11 57 Z" fill={BUTTER} />
            <path d="M18 45 Q29 39 40 45 Q51 39 62 45" stroke={OLIVE} strokeWidth="5.5" fill="none" />
            <line x1="21" y1="51.5" x2="59" y2="51.5" stroke={CORAL} strokeWidth="4.8" />
          </g>
        );

      case 'noodles':
        return (
          <g stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M13 40 C13 60, 67 60, 67 40 Z" fill={SAGE} />
            <path d="M21 39 C25 27, 34 27, 38 39 C42 27, 51 27, 57 39" stroke={BUTTER} strokeWidth="4.5" fill="none" />
            <line x1="34" y1="15" x2="64" y2="25" stroke={BROWN} strokeWidth="3.2" />
            <line x1="37" y1="22" x2="66" y2="30" stroke={BROWN} strokeWidth="3.2" />
          </g>
        );

      case 'name-tag':
      case 'boy-name':
      case 'friend-name':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="12" y="19" width="56" height="42" rx="9" fill={CREAM} />
            <rect x="12" y="19" width="56" height="13" rx="6" fill={symbolId === 'friend-name' ? BUTTER : SAGE} />
            <circle cx="27" cy="45" r="7" fill={SKIN} />
            <line x1="40" y1="42" x2="58" y2="42" strokeWidth="3" />
            <line x1="40" y1="50" x2="53" y2="50" strokeWidth="2.5" opacity="0.6" />
          </g>
        );

      case 'cake-age':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="16" y="38" width="48" height="25" rx="6" fill={BUTTER} />
            <path d="M16 46 Q28 52 40 46 Q52 40 64 46" stroke={PINK} strokeWidth="4" fill="none" />
            <rect x="36.5" y="21" width="7" height="17" rx="2" fill={SAGE} />
            <path d="M40 11 C44 16, 44 19, 40 20 C36 19, 36 16, 40 11 Z" fill={CORAL} />
          </g>
        );

      case 'introduce':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 25 C22 15, 42 15, 43 26" fill={INK} />
            <circle cx="32" cy="29" r="11" fill={SKIN} />
            <circle cx="28.5" cy="29" r="1.4" fill={INK} stroke="none" />
            <circle cx="35.5" cy="29" r="1.4" fill={INK} stroke="none" />
            <circle cx="25.5" cy="32" r="2" fill={BLUSH} stroke="none" opacity="0.7" />
            <circle cx="38.5" cy="32" r="2" fill={BLUSH} stroke="none" opacity="0.7" />
            <path d="M29.5 33.5 Q32 36 34.5 33.5" fill="none" />
            <path d="M17 62 C18 47, 46 47, 47 62 Z" fill={SAGE} />
            <path d="M51 39 C55 31, 64 28, 64 37 C64 44, 55 48, 49 48" fill={SKIN} />
          </g>
        );

      case 'people-3':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="22" cy="30" r="7.5" fill={SKIN} />
            <path d="M12 60 C13 46, 31 46, 32 60 Z" fill={SAGE} />
            <circle cx="40" cy="26" r="8" fill={SKIN} />
            <path d="M29 60 C30 45, 50 45, 51 60 Z" fill={BUTTER} />
            <circle cx="58" cy="32" r="7" fill={SKIN} />
            <path d="M49 60 C50 48, 66 48, 67 60 Z" fill={BLUE} />
          </g>
        );

      case 'sibling':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="28" cy="28" r="9.5" fill={SKIN} />
            <path d="M15 62 C16 46, 40 46, 41 62 Z" fill={SAGE} />
            <circle cx="54" cy="37" r="7.5" fill={SKIN} />
            <path d="M44 62 C45 50, 63 50, 64 62 Z" fill={BUTTER} />
          </g>
        );

      case 'together':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="26" cy="28" r="8.5" fill={SKIN} />
            <circle cx="54" cy="28" r="8.5" fill={SKIN} />
            <path d="M14 60 C15 46, 35 46, 36 60 Z" fill={SAGE} />
            <path d="M44 60 C45 46, 65 46, 66 60 Z" fill={BUTTER} />
            <path d="M33 48 Q40 43 47 48" fill="none" strokeWidth="3.5" />
            <path d="M40 19 C37 15, 32 18, 36 23 L40 27 L44 23 C48 18, 43 15, 40 19 Z" fill={CORAL} stroke="none" />
          </g>
        );

      case 'help':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 47 L28 37 L44 45 L36 56 L14 56 Z" fill={SKIN} />
            <path d="M68 38 L50 32 L38 42 L48 52 L66 48 Z" fill={SAGE} />
            <path d="M40 16 C36 10, 29 14, 34 21 L40 27 L46 21 C51 14, 44 10, 40 16 Z" fill={CORAL} />
          </g>
        );

      case 'organize':
      case 'basket':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 35 L66 35 L60 62 C59 64 56 65 53 65 H27 C24 65 21 64 20 62 Z" fill={BROWN} />
            <line x1="18" y1="46" x2="62" y2="46" stroke={CREAM} strokeWidth="2" opacity="0.6" />
            <line x1="20" y1="55" x2="60" y2="55" stroke={CREAM} strokeWidth="2" opacity="0.6" />
            <rect x="24" y="19" width="14" height="16" rx="3" fill={SAGE} />
            <circle cx="50" cy="25" r="9" fill={CORAL} />
          </g>
        );

      case 'chores':
      case 'towel':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="16" y="44" width="48" height="16" rx="5" fill={BLUE} />
            <rect x="20" y="29" width="40" height="15" rx="5" fill={BUTTER} />
            <rect x="24" y="15" width="32" height="14" rx="4" fill={PINK} />
          </g>
        );

      case 'grandma':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="40" cy="19" r="8" fill="#DCDAD4" />
            <circle cx="40" cy="35" r="14" fill={SKIN} />
            <path d="M26 31 C29 21, 51 21, 54 31" fill="#E6E4DE" />
            <circle cx="35" cy="35" r="1.6" fill={INK} stroke="none" />
            <circle cx="45" cy="35" r="1.6" fill={INK} stroke="none" />
            <circle cx="31.5" cy="38.5" r="2.2" fill={BLUSH} stroke="none" opacity="0.7" />
            <circle cx="48.5" cy="38.5" r="2.2" fill={BLUSH} stroke="none" opacity="0.7" />
            <path d="M36 42 Q40 45.5 44 42" fill="none" />
            <path d="M20 65 C21 52, 59 52, 60 65 Z" fill={SAGE} />
          </g>
        );

      case 'paper':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 14 L50 14 L60 24 L60 64 L22 64 Z" fill={CREAM} />
            <path d="M50 14 L50 24 L60 24" fill="#E9E4D8" />
            <line x1="30" y1="36" x2="52" y2="36" opacity="0.5" />
            <line x1="30" y1="46" x2="52" y2="46" opacity="0.5" />
          </g>
        );

      case 'fridge':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="22" y="13" width="36" height="54" rx="5" fill={CREAM} />
            <line x1="22" y1="34" x2="58" y2="34" />
            <line x1="50" y1="20" x2="50" y2="28" strokeWidth="3" />
            <line x1="50" y1="42" x2="50" y2="53" strokeWidth="3" />
          </g>
        );

      case 'weekend':
      case 'cal-sun':
      case 'cal-mon':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="14" y="18" width="52" height="47" rx="7" fill={CREAM} />
            <rect x="14" y="18" width="52" height="14" rx="6" fill={symbolId === 'cal-mon' ? BLUE : CORAL} />
            <line x1="27" y1="12" x2="27" y2="22" strokeWidth="3" />
            <line x1="53" y1="12" x2="53" y2="22" strokeWidth="3" />
            <text x="40" y="53" textAnchor="middle" fontSize="17" fontWeight="700" fill={symbolId === 'cal-mon' ? INK : CORAL} stroke="none">
              {symbolId === 'cal-mon' ? '월' : symbolId === 'cal-sun' ? '일' : '토·일'}
            </text>
          </g>
        );

      case 'park':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="25" y="42" width="7" height="20" rx="2" fill={BROWN} />
            <path d="M14 31 C13 18, 25 13, 31 15 C40 14, 46 24, 42 34 C39 43, 17 42, 14 31 Z" fill={OLIVE} />
            <rect x="44" y="48" width="22" height="6.5" rx="2" fill={BUTTER} />
            <line x1="48" y1="54.5" x2="48" y2="62" />
            <line x1="62" y1="54.5" x2="62" y2="62" />
            <line x1="11" y1="62" x2="69" y2="62" stroke={SAGE} strokeWidth="3" />
          </g>
        );

      case 'walk':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <ellipse cx="28" cy="34" rx="8" ry="12" transform="rotate(-14 28 34)" fill={SAGE} />
            <circle cx="23" cy="18" r="2.8" fill={OLIVE} stroke="none" />
            <circle cx="30" cy="17" r="2.4" fill={OLIVE} stroke="none" />
            <ellipse cx="52" cy="48" rx="8" ry="12" transform="rotate(14 52 48)" fill={BUTTER} />
            <circle cx="51" cy="32" r="2.4" fill={BROWN} stroke="none" />
            <circle cx="58" cy="34" r="2.8" fill={BROWN} stroke="none" />
          </g>
        );

      case 'hospital':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="18" y="18" width="44" height="46" rx="5" fill={CREAM} />
            <rect x="35.5" y="26" width="9" height="20" rx="2" fill={CORAL} stroke="none" />
            <rect x="30" y="31.5" width="20" height="9" rx="2" fill={CORAL} stroke="none" />
            <rect x="34" y="52" width="12" height="12" fill={BLUE} />
          </g>
        );

      case 'thanks':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="14" y="22" width="52" height="37" rx="5" fill={CREAM} />
            <path d="M16 24 L40 42 L64 24" fill="none" />
            <path d="M40 38 C36 33, 30 36, 34 43 L40 48.5 L46 43 C50 36, 44 33, 40 38 Z" fill={CORAL} stroke="none" />
          </g>
        );

      case 'love':
        return (
          <g stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path
              d="M40 61 C22 49, 14 37, 16 27 C18 18, 30 16, 40 26 C50 16, 62 18, 64 27 C66 37, 58 49, 40 61 Z"
              fill={CORAL}
            />
          </g>
        );

      case 'heart-mind':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="40" cy="40" r="23" fill={BUTTER} />
            <circle cx="32.5" cy="36" r="2" fill={INK} stroke="none" />
            <circle cx="47.5" cy="36" r="2" fill={INK} stroke="none" />
            <circle cx="27.5" cy="41" r="2.8" fill={BLUSH} stroke="none" opacity="0.7" />
            <circle cx="52.5" cy="41" r="2.8" fill={BLUSH} stroke="none" opacity="0.7" />
            <path d="M32 46 Q40 53 48 46" fill="none" />
          </g>
        );

      case 'dad':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="40" cy="30" r="13.5" fill={SKIN} />
            <path d="M26 26 C28 15, 52 15, 54 26" fill={INK} />
            <circle cx="35" cy="30" r="1.6" fill={INK} stroke="none" />
            <circle cx="45" cy="30" r="1.6" fill={INK} stroke="none" />
            <circle cx="31.5" cy="33.5" r="2.2" fill={BLUSH} stroke="none" opacity="0.7" />
            <circle cx="48.5" cy="33.5" r="2.2" fill={BLUSH} stroke="none" opacity="0.7" />
            <path d="M35.5 37 Q40 41 44.5 37" fill="none" />
            <path d="M18 65 C19 50, 61 50, 62 65 Z" fill={BLUE} />
          </g>
        );

      case 'star':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polygon
              points="40,12 48,30 67,32 53,45 57,63 40,54 23,63 27,45 13,32 32,30"
              fill={BUTTER}
            />
          </g>
        );

      case 'num-7':
      case 'num-9':
        return (
          <g stroke={INK} strokeWidth="2.5">
            <circle cx="40" cy="40" r="24" fill={BUTTER} />
            <text x="40" y="49" textAnchor="middle" fontSize="28" fontWeight="700" fill={INK} stroke="none">
              {symbolId === 'num-7' ? '7' : '9'}
            </text>
          </g>
        );

      case 'color-blue':
      case 'color-red':
        return (
          <g stroke={INK} strokeWidth="2.6">
            <circle cx="40" cy="40" r="23" fill={symbolId === 'color-blue' ? BLUE : CORAL} />
          </g>
        );

      case 'gift-box':
        return (
          <g stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            {/* Gift box base & lid */}
            <rect x="17" y="34" width="46" height="31" rx="4" fill={CORAL} />
            <rect x="14" y="25" width="52" height="11" rx="3.5" fill={PINK} />
            {/* Vertical & horizontal ribbon */}
            <rect x="35.5" y="25" width="9" height="40" fill={BUTTER} />
            <line x1="17" y1="49" x2="63" y2="49" stroke={BUTTER} strokeWidth="5" />
            <line x1="17" y1="49" x2="63" y2="49" stroke={INK} strokeWidth="1.6" strokeOpacity="0.45" />
            {/* Ribbon bow */}
            <path d="M40 25 C31 12, 22 17, 27 24 C30 26, 36 25, 40 25 Z" fill={BUTTER} />
            <path d="M40 25 C49 12, 58 17, 53 24 C50 26, 44 25, 40 25 Z" fill={BUTTER} />
            <circle cx="40" cy="25" r="3" fill={BUTTER} />
          </g>
        );

      case 'backpack':
        return (
          <g stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            {/* Top handle */}
            <path d="M32 21 C32 13, 48 13, 48 21" fill="none" strokeWidth="3" />
            {/* Side pockets */}
            <rect x="14" y="42" width="7" height="16" rx="3" fill={BLUE} />
            <rect x="59" y="42" width="7" height="16" rx="3" fill={BLUE} />
            {/* Main backpack body */}
            <rect x="19" y="20" width="42" height="45" rx="12" fill={BUTTER} />
            {/* Top flap */}
            <path d="M20 33 C20 21, 60 21, 60 33 C52 38, 28 38, 20 33 Z" fill={SAGE} />
            {/* Front pocket */}
            <rect x="27" y="44" width="26" height="15" rx="4.5" fill={CREAM} />
            <line x1="33" y1="50" x2="47" y2="50" strokeWidth="2.4" />
          </g>
        );

      case 'celebrate':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            {/* Party popper cone */}
            <path d="M18 62 L30 33 L48 51 Z" fill={BUTTER} />
            <line x1="25" y1="45" x2="38" y2="56" stroke={CORAL} strokeWidth="3" />
            <line x1="28" y1="38" x2="43" y2="52" stroke={SAGE} strokeWidth="2.6" />
            {/* Confetti bursts & ribbons */}
            <path d="M40 31 Q46 21 56 22" fill="none" stroke={CORAL} strokeWidth="2.8" />
            <path d="M48 39 Q58 34 64 41" fill="none" stroke={BLUE} strokeWidth="2.8" />
            <path d="M34 25 Q35 16 42 13" fill="none" stroke={SAGE} strokeWidth="2.6" />
            <circle cx="52" cy="15" r="3.4" fill={PINK} stroke="none" />
            <circle cx="62" cy="28" r="3.2" fill={BUTTER} stroke="none" />
            <circle cx="48" cy="28" r="2.6" fill={CORAL} stroke="none" />
            <circle cx="61" cy="49" r="3" fill={SAGE} stroke="none" />
            <polygon points="32,14 34,19 39,19 35,22 36,27 32,24 28,27 29,22 25,19 30,19" fill={BUTTER} strokeWidth="1.6" />
          </g>
        );

      case 'mom':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M23 36 C21 15, 59 15, 57 36 C56 42, 52 44, 50 43 L30 43 C28 44, 24 42, 23 36 Z" fill={BROWN} />
            <circle cx="40" cy="31" r="13" fill={SKIN} />
            <path d="M27 27 C31 19, 49 19, 53 27 C47 23, 33 23, 27 27 Z" fill={BROWN} />
            <circle cx="35" cy="31" r="1.6" fill={INK} stroke="none" />
            <circle cx="45" cy="31" r="1.6" fill={INK} stroke="none" />
            <circle cx="31.5" cy="34.5" r="2.2" fill={BLUSH} stroke="none" opacity="0.7" />
            <circle cx="48.5" cy="34.5" r="2.2" fill={BLUSH} stroke="none" opacity="0.7" />
            <path d="M35.5 37.5 Q40 41.5 44.5 37.5" fill="none" />
            <path d="M18 65 C19 50, 61 50, 62 65 Z" fill={SAGE} />
          </g>
        );

      case 'gimbap':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            {/* Back gimbap slice */}
            <circle cx="29" cy="36" r="14" fill={INK} />
            <circle cx="29" cy="36" r="10.5" fill={CREAM} stroke="none" />
            <circle cx="26" cy="34" r="3" fill={BUTTER} stroke="none" />
            <circle cx="32" cy="35" r="2.8" fill={CORAL} stroke="none" />
            <circle cx="29" cy="40" r="2.8" fill={OLIVE} stroke="none" />
            {/* Front gimbap slice */}
            <circle cx="50" cy="45" r="15.5" fill={INK} />
            <circle cx="50" cy="45" r="11.8" fill={CREAM} stroke="none" />
            <circle cx="46.5" cy="42.5" r="3.4" fill={BUTTER} stroke="none" />
            <circle cx="54" cy="43.5" r="3.2" fill={CORAL} stroke="none" />
            <circle cx="50" cy="49.5" r="3.2" fill={OLIVE} stroke="none" />
          </g>
        );

      case 'transfer-school':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 36 L28 22 L44 36 Z" fill={CORAL} />
            <rect x="16" y="36" width="24" height="24" rx="2" fill={CREAM} />
            <rect x="24" y="47" width="8" height="13" fill={BROWN} />
            <path d="M46 44 H64 M58 37 L65 44 L58 51" fill="none" stroke={OLIVE} strokeWidth="3.2" />
            <rect x="52" y="20" width="16" height="12" rx="3" fill={BUTTER} />
          </g>
        );

      case 'hobby-palette':
      case 'drawing':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="14" y="18" width="44" height="44" rx="5" fill={CREAM} />
            <circle cx="28" cy="34" r="6" fill={BUTTER} stroke="none" />
            <path d="M20 52 Q30 40 40 48 Q46 43 52 52 Z" fill={SAGE} stroke="none" />
            {/* Crayon */}
            <path d="M46 58 L62 24 L69 27 L53 61 L45 63 Z" fill={CORAL} />
            <line x1="57" y1="34" x2="64" y2="37" stroke={CREAM} strokeWidth="2.5" />
          </g>
        );

      case 'strawberry':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M40 65 C22 57, 17 36, 26 26 C32 20, 48 20, 54 26 C63 36, 58 57, 40 65 Z" fill={CORAL} />
            <path d="M29 24 L35 16 L40 22 L45 16 L51 24 L44 26 L40 29 L36 26 Z" fill={OLIVE} />
            <circle cx="33" cy="37" r="1.6" fill={BUTTER} stroke="none" />
            <circle cx="47" cy="37" r="1.6" fill={BUTTER} stroke="none" />
            <circle cx="40" cy="44" r="1.6" fill={BUTTER} stroke="none" />
            <circle cx="34" cy="51" r="1.6" fill={BUTTER} stroke="none" />
            <circle cx="46" cy="51" r="1.6" fill={BUTTER} stroke="none" />
          </g>
        );

      case 'apple':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M40 26 C30 20, 17 28, 19 44 C21 58, 32 65, 40 61 C48 65, 59 58, 61 44 C63 28, 50 20, 40 26 Z" fill={CORAL} />
            <path d="M40 25 Q41 16 46 13" fill="none" stroke={BROWN} strokeWidth="3" />
            <path d="M42 20 C49 14, 57 17, 54 23 C50 25, 45 23, 42 20 Z" fill={SAGE} />
          </g>
        );

      case 'interest-spark':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M40 60 C23 49, 16 39, 18 30 C20 22, 31 20, 40 29 C49 20, 60 22, 62 30 C64 39, 57 49, 40 60 Z" fill={PINK} />
            <polygon points="59,13 61,18 66,19 62,22 63,27 59,24 55,27 56,22 52,19 57,18" fill={BUTTER} strokeWidth="1.8" />
            <circle cx="21" cy="19" r="3" fill={BUTTER} stroke="none" />
          </g>
        );

      case 'different-shapes':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="24" cy="30" r="11" fill={CORAL} />
            <rect x="44" y="19" width="21" height="21" rx="3" fill={BLUE} />
            <polygon points="40,42 54,64 26,64" fill={BUTTER} />
          </g>
        );

      case 'swimming':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="16" y="25" width="21" height="14" rx="7" fill={BLUE} />
            <rect x="43" y="25" width="21" height="14" rx="7" fill={BLUE} />
            <line x1="37" y1="32" x2="43" y2="32" strokeWidth="3" />
            <path d="M12 52 Q21 46 30 52 Q39 58 48 52 Q57 46 68 52" fill="none" stroke={BLUE} strokeWidth="3.5" />
            <path d="M16 61 Q25 56 34 61 Q43 66 52 61 Q61 56 66 61" fill="none" stroke={SAGE} strokeWidth="3" />
          </g>
        );

      case 'singing':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <ellipse cx="26" cy="54" rx="8" ry="6" fill={CORAL} />
            <ellipse cx="51" cy="48" rx="8" ry="6" fill={BUTTER} />
            <path d="M33 52 V22 L58 17 V46" fill="none" strokeWidth="3.2" />
            <line x1="33" y1="30" x2="58" y2="25" strokeWidth="2.4" />
          </g>
        );

      case 'reading-book':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 24 Q26 19 40 26 V60 Q26 53 12 58 Z" fill={CREAM} />
            <path d="M68 24 Q54 19 40 26 V60 Q54 53 68 58 Z" fill={CREAM} />
            <line x1="19" y1="34" x2="33" y2="36" strokeWidth="2" opacity="0.6" />
            <line x1="19" y1="43" x2="33" y2="45" strokeWidth="2" opacity="0.6" />
            <rect x="47" y="33" width="14" height="12" rx="2" fill={SAGE} />
          </g>
        );

      case 'animals':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            {/* Cute puppy */}
            <ellipse cx="16" cy="36" rx="5" ry="10" fill={BROWN} />
            <ellipse cx="38" cy="36" rx="5" ry="10" fill={BROWN} />
            <circle cx="27" cy="36" r="12" fill={BUTTER} />
            <circle cx="23" cy="35" r="1.5" fill={INK} stroke="none" />
            <circle cx="31" cy="35" r="1.5" fill={INK} stroke="none" />
            <ellipse cx="27" cy="39" rx="2.5" ry="1.8" fill={INK} stroke="none" />
            {/* Cute cat */}
            <polygon points="44,34 48,21 55,31" fill={CORAL} />
            <polygon points="66,34 62,21 55,31" fill={CORAL} />
            <circle cx="55" cy="44" r="12" fill={CREAM} />
            <circle cx="51" cy="43" r="1.5" fill={INK} stroke="none" />
            <circle cx="59" cy="43" r="1.5" fill={INK} stroke="none" />
            <circle cx="55" cy="46.5" r="1.5" fill={PINK} stroke="none" />
          </g>
        );

      case 'car':
        return (
          <g stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 39 L29 24 H51 L58 39 Z" fill={BLUE} />
            <rect x="12" y="38" width="56" height="18" rx="6" fill={CORAL} />
            <rect x="29" y="28" width="22" height="10" rx="2" fill={CREAM} />
            <circle cx="25" cy="57" r="7" fill={INK} />
            <circle cx="25" cy="57" r="2.5" fill={CREAM} stroke="none" />
            <circle cx="55" cy="57" r="7" fill={INK} />
            <circle cx="55" cy="57" r="2.5" fill={CREAM} stroke="none" />
          </g>
        );

      case 'invitation-card':
      case 'letter-envelope':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="13" y="23" width="54" height="36" rx="5" fill={symbolId === 'invitation-card' ? PINK : BUTTER} />
            <path d="M15 25 L40 43 L65 25" fill={CREAM} />
            <path
              d="M40 39 C37 35, 32 37, 35 42 L40 46.5 L45 42 C48 37, 43 35, 40 39 Z"
              fill={CORAL}
              stroke="none"
            />
          </g>
        );

      case 'calendar-date':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="14" y="18" width="52" height="47" rx="7" fill={CREAM} />
            <rect x="14" y="18" width="52" height="14" rx="6" fill={SAGE} />
            <line x1="27" y1="12" x2="27" y2="22" strokeWidth="3" />
            <line x1="53" y1="12" x2="53" y2="22" strokeWidth="3" />
            <text x="40" y="53" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK} stroke="none">
              16
            </text>
          </g>
        );

      case 'location-pin':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M40 64 C40 64, 20 45, 20 32 C20 20, 29 13, 40 13 C51 13, 60 20, 60 32 C60 45, 40 64, 40 64 Z" fill={CORAL} />
            <circle cx="40" cy="32" r="8" fill={CREAM} />
          </g>
        );

      case 'clock-morning':
      case 'clock-afternoon':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="40" cy="40" r="24" fill={CREAM} />
            <circle cx="40" cy="40" r="2.4" fill={INK} />
            <line x1="40" y1="40" x2="40" y2="24" strokeWidth="2.6" />
            {symbolId === 'clock-morning' ? (
              <line x1="40" y1="40" x2="27" y2="33" stroke={BLUE} strokeWidth="3.2" />
            ) : (
              <line x1="40" y1="40" x2="52" y2="33" stroke={CORAL} strokeWidth="3.2" />
            )}
          </g>
        );

      case 'house':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M13 38 L40 16 L67 38 Z" fill={CORAL} />
            <rect x="19" y="38" width="42" height="27" rx="2" fill={CREAM} />
            <rect x="34" y="48" width="12" height="17" rx="1.5" fill={BROWN} />
            <rect x="24" y="44" width="7" height="7" rx="1" fill={BUTTER} />
          </g>
        );

      case 'notebook':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="19" y="14" width="42" height="52" rx="4" fill={SAGE} />
            <rect x="27" y="23" width="26" height="12" rx="2" fill={CREAM} />
            <line x1="25" y1="14" x2="25" y2="66" strokeWidth="2" />
          </g>
        );

      case 'treasure-box':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 36 C15 24, 65 24, 65 36 Z" fill={BROWN} />
            <rect x="15" y="36" width="50" height="26" rx="3" fill={BROWN} />
            <rect x="15" y="34" width="50" height="6" fill={BUTTER} />
            <rect x="35" y="34" width="10" height="12" rx="2" fill={BUTTER} />
          </g>
        );

      case 'map-scroll':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="13,22 31,17 31,58 13,63" fill={CREAM} />
            <polygon points="31,17 49,22 49,63 31,58" fill="#F2EAD7" />
            <polygon points="49,22 67,17 67,58 49,63" fill={CREAM} />
            <path d="M21 48 Q35 32 45 45 T59 33" fill="none" stroke={CORAL} strokeWidth="2.6" strokeDasharray="4 3" />
            <circle cx="59" cy="33" r="3.5" fill={OLIVE} stroke="none" />
          </g>
        );

      case 'clue-magnifier':
        return (
          <g stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="34" cy="34" r="17" fill={BLUE} fillOpacity="0.35" />
            <line x1="47" y1="47" x2="64" y2="64" stroke={BROWN} strokeWidth="5.5" />
            <path d="M26 27 Q31 23 36 25" fill="none" stroke="#FFFFFF" strokeWidth="2.6" />
          </g>
        );

      case 'classroom':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <rect x="13" y="16" width="54" height="26" rx="3" fill={OLIVE} />
            <line x1="22" y1="26" x2="40" y2="26" stroke={CREAM} strokeWidth="2.2" />
            <line x1="22" y1="33" x2="34" y2="33" stroke={CREAM} strokeWidth="2.2" />
            <rect x="20" y="50" width="40" height="6" rx="2" fill={BROWN} />
            <line x1="25" y1="56" x2="25" y2="65" />
            <line x1="55" y1="56" x2="55" y2="65" />
          </g>
        );

      case 'big-tree':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="35" y="42" width="10" height="22" rx="2" fill={BROWN} />
            <path d="M18 33 C16 17, 32 11, 41 14 C53 12, 64 23, 60 36 C57 46, 22 46, 18 33 Z" fill={OLIVE} />
          </g>
        );

      case 'red-bench':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <rect x="16" y="25" width="48" height="9" rx="2" fill={CORAL} />
            <rect x="16" y="37" width="48" height="9" rx="2" fill={CORAL} />
            <rect x="12" y="49" width="56" height="8" rx="2" fill={CORAL} />
            <line x1="20" y1="57" x2="20" y2="66" strokeWidth="3.2" />
            <line x1="60" y1="57" x2="60" y2="66" strokeWidth="3.2" />
          </g>
        );

      case 'star-sticker':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <polygon
              points="37,14 44,30 61,32 48,43 52,60 37,51 22,60 26,43 13,32 30,30"
              fill={BUTTER}
            />
            <polygon
              points="61,13 63,18 68,19 64,22 65,27 61,24 57,27 58,22 54,19 59,18"
              fill={PINK}
              strokeWidth="1.6"
            />
          </g>
        );

      case 'chocolate':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <rect x="20" y="15" width="40" height="50" rx="4" fill={BROWN} />
            <line x1="40" y1="15" x2="40" y2="65" />
            <line x1="20" y1="32" x2="60" y2="32" />
            <line x1="20" y1="48" x2="60" y2="48" />
          </g>
        );

      case 'borrow-hands':
      case 'return-item':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <rect x="27" y="27" width="26" height="17" rx="3" fill={BLUE} />
            <rect x="27" y="27" width="10" height="17" rx="2" fill={CREAM} />
            <path d="M12 48 H28 L34 44" fill="none" strokeWidth="3.2" />
            <path d="M68 48 H52 L46 44" fill="none" strokeWidth="3.2" />
            {symbolId === 'return-item' ? (
              <path d="M52 18 H28 M34 13 L27 18 L34 23" fill="none" stroke={OLIVE} strokeWidth="2.8" />
            ) : (
              <path d="M28 18 H52 M46 13 L53 18 L46 23" fill="none" stroke={CORAL} strokeWidth="2.8" />
            )}
          </g>
        );

      case 'permission-ok':
        return (
          <g stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="40" cy="40" r="23" fill={SAGE} />
            <circle cx="40" cy="40" r="13" fill={CREAM} />
          </g>
        );

      case 'pencil':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 61 L25 46 L54 17 L63 26 L34 55 Z" fill={BUTTER} />
            <path d="M50 21 L59 30" />
            <path d="M19 61 L25 58 L22 55 Z" fill={INK} />
          </g>
        );

      case 'eraser':
        return (
          <g stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <rect x="14" y="26" width="52" height="28" rx="5" fill={CREAM} />
            <rect x="34" y="26" width="32" height="28" rx="4" fill={BLUE} />
            <line x1="34" y1="26" x2="34" y2="54" />
          </g>
        );

      case 'speech-polite':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 22 H65 A5 5 0 0 1 70 27 V50 A5 5 0 0 1 65 55 H34 L22 65 V55 H15 A5 5 0 0 1 10 50 V27 A5 5 0 0 1 15 22 Z" fill={CREAM} />
            <path d="M40 34 C37 30, 32 32, 35 37 L40 42 L45 37 C48 32, 43 30, 40 34 Z" fill={CORAL} stroke="none" />
          </g>
        );

      case 'news-bird':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 46 C22 28, 42 24, 54 33 L64 31 L56 39 C54 53, 35 58, 18 46 Z" fill={BLUE} />
            <circle cx="48" cy="35" r="1.8" fill={INK} stroke="none" />
            <rect x="48" y="42" width="18" height="13" rx="2" fill={CREAM} />
            <path d="M49 43 L57 49 L65 43" fill="none" strokeWidth="1.8" />
          </g>
        );

      case 'memory-photo':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <rect x="16" y="14" width="48" height="52" rx="4" fill={CREAM} />
            <rect x="22" y="20" width="36" height="30" rx="2" fill={BLUE} fillOpacity="0.45" />
            <circle cx="33" cy="33" r="5" fill={SKIN} />
            <circle cx="47" cy="33" r="5" fill={SKIN} />
            <path d="M27 49 C28 41, 38 41, 39 49 Z" fill={BUTTER} />
            <path d="M41 49 C42 41, 52 41, 53 49 Z" fill={SAGE} />
          </g>
        );

      case 'jump-rope':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 25 C12 58, 68 58, 58 25" fill="none" stroke={CORAL} strokeWidth="3.5" />
            <rect x="18" y="15" width="8" height="16" rx="3" fill={BLUE} />
            <rect x="54" y="15" width="8" height="16" rx="3" fill={BLUE} />
          </g>
        );

      case 'num-5':
      case 'num-10':
        return (
          <g stroke={INK} strokeWidth="2.5">
            <circle cx="40" cy="40" r="24" fill={BUTTER} />
            <text x="40" y="49" textAnchor="middle" fontSize="26" fontWeight="700" fill={INK} stroke="none">
              {symbolId === 'num-5' ? '5' : '10'}
            </text>
          </g>
        );

      case 'meal-tray':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <rect x="10" y="18" width="60" height="44" rx="7" fill={CREAM} />
            <rect x="15" y="23" width="15" height="14" rx="3" fill={BUTTER} />
            <rect x="33" y="23" width="15" height="14" rx="3" fill={SAGE} />
            <rect x="51" y="23" width="14" height="14" rx="3" fill={CORAL} />
            <rect x="15" y="41" width="24" height="16" rx="4" fill="#FFFFFF" />
            <circle cx="54" cy="49" r="8" fill={OLIVE} />
          </g>
        );

      case 'nutrition-bowl':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 40 C14 59, 66 59, 66 40 Z" fill={SAGE} />
            <circle cx="29" cy="34" r="7" fill={OLIVE} />
            <circle cx="42" cy="31" r="8" fill={CORAL} />
            <circle cx="54" cy="35" r="6.5" fill={BUTTER} />
          </g>
        );

      case 'slippers':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M13 48 C13 38, 22 36, 33 38 C39 39, 43 44, 43 49 C43 55, 36 57, 25 57 C17 57, 13 53, 13 48 Z" fill={BUTTER} />
            <path d="M25 38 C28 43, 34 45, 42 45" fill="none" strokeWidth="2" />
            <path d="M38 35 C38 25, 47 23, 58 25 C64 26, 68 31, 68 36 C68 42, 61 44, 50 44 C42 44, 38 40, 38 35 Z" fill={CREAM} />
            <path d="M50 25 C53 30, 59 32, 67 32" fill="none" strokeWidth="2" />
          </g>
        );

      case 'check-confirm':
        return (
          <g stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="40" cy="40" r="24" fill={SAGE} />
            <path d="M27 41 L36 50 L54 31" fill="none" stroke={CREAM} strokeWidth="4.5" />
          </g>
        );

      case 'sprout':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 61 Q40 53 64 61" fill="none" stroke={BROWN} strokeWidth="4" />
            <path d="M40 57 V34" stroke={OLIVE} strokeWidth="3.2" />
            <path d="M40 37 C28 24, 18 28, 22 38 C26 44, 35 42, 40 38 Z" fill={SAGE} />
            <path d="M40 35 C52 22, 62 26, 58 36 C54 42, 45 40, 40 36 Z" fill={OLIVE} />
          </g>
        );

      case 'plant-stem':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M26 64 L30 48 H50 L54 64 Z" fill={CORAL} />
            <path d="M40 48 V18" stroke={OLIVE} strokeWidth="3.2" />
            <path d="M40 36 C28 30, 22 34, 26 40 C30 44, 36 41, 40 38 Z" fill={SAGE} />
            <path d="M40 28 C52 22, 58 26, 54 32 C50 36, 44 33, 40 30 Z" fill={SAGE} />
            <circle cx="40" cy="17" r="6" fill={CREAM} />
            <circle cx="40" cy="17" r="2.2" fill={BUTTER} stroke="none" />
          </g>
        );

      case 'experience-bus':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="12" y="24" width="56" height="30" rx="7" fill={BUTTER} />
            <rect x="18" y="30" width="12" height="11" rx="2" fill={BLUE} />
            <rect x="34" y="30" width="12" height="11" rx="2" fill={BLUE} />
            <rect x="50" y="30" width="12" height="11" rx="2" fill={BLUE} />
            <circle cx="25" cy="56" r="6" fill={INK} />
            <circle cx="25" cy="56" r="2" fill={CREAM} stroke="none" />
            <circle cx="55" cy="56" r="6" fill={INK} />
            <circle cx="55" cy="56" r="2" fill={CREAM} stroke="none" />
          </g>
        );

      case 'safety-shield':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M40 13 L61 21 V39 C61 52, 51 61, 40 66 C29 61, 19 52, 19 39 V21 Z" fill={BLUE} />
            <path d="M30 39 L37 46 L51 31" fill="none" stroke={CREAM} strokeWidth="4" />
          </g>
        );

      case 'crosswalk':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <rect x="12" y="18" width="56" height="44" rx="6" fill="#7D7A72" />
            <rect x="18" y="26" width="9" height="28" rx="1.5" fill={CREAM} />
            <rect x="35.5" y="26" width="9" height="28" rx="1.5" fill={CREAM} />
            <rect x="53" y="26" width="9" height="28" rx="1.5" fill={CREAM} />
          </g>
        );

      case 'baker-bread':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 48 C15 29, 65 29, 65 48 C65 56, 58 59, 40 59 C22 59, 15 56, 15 48 Z" fill={BUTTER} />
            <path d="M29 36 L34 45" stroke={BROWN} strokeWidth="2.6" />
            <path d="M40 34 L45 44" stroke={BROWN} strokeWidth="2.6" />
            <path d="M51 36 L55 44" stroke={BROWN} strokeWidth="2.6" />
            <path d="M30 23 Q28 17 31 14" fill="none" stroke={CORAL} strokeWidth="2" />
            <path d="M41 21 Q39 15 42 12" fill="none" stroke={CORAL} strokeWidth="2" />
            <path d="M51 23 Q49 17 52 14" fill="none" stroke={CORAL} strokeWidth="2" />
          </g>
        );

      case 'bus-stop':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="25" y1="20" x2="25" y2="64" strokeWidth="3.2" />
            <circle cx="25" cy="24" r="10" fill={BLUE} />
            <rect x="20" y="20" width="10" height="8" rx="1.5" fill={CREAM} />
            <rect x="40" y="34" width="28" height="20" rx="5" fill={SAGE} />
            <rect x="44" y="39" width="9" height="7" rx="1.5" fill={CREAM} />
            <rect x="56" y="39" width="8" height="7" rx="1.5" fill={CREAM} />
            <circle cx="47" cy="56" r="4.5" fill={INK} />
            <circle cx="61" cy="56" r="4.5" fill={INK} />
          </g>
        );

      case 'mailbox':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="35" y="52" width="10" height="14" fill={CORAL} />
            <path d="M23 28 C23 16, 57 16, 57 28 V52 H23 Z" fill={CORAL} />
            <rect x="30" y="30" width="20" height="4.5" rx="1.5" fill={CREAM} />
            <rect x="28" y="62" width="24" height="5" rx="2" fill={BROWN} />
          </g>
        );

      case 'sort-letters':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <rect x="13" y="20" width="32" height="22" rx="3" fill={CREAM} />
            <path d="M14 22 L29 33 L44 22" fill="none" />
            <rect x="35" y="38" width="32" height="22" rx="3" fill={BUTTER} />
            <path d="M36 40 L51 51 L66 40" fill="none" />
          </g>
        );

      case 'delivery-bike':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="22" cy="54" r="10" fill={CREAM} />
            <circle cx="58" cy="54" r="10" fill={CREAM} />
            <path d="M22 54 L36 36 H51 L58 54 M36 36 L43 54 H22" fill="none" stroke={CORAL} strokeWidth="3" />
            <rect x="16" y="25" width="18" height="13" rx="2.5" fill={BUTTER} />
            <path d="M49 30 H57" strokeWidth="3" />
          </g>
        );

      case 'market-stall':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 29 L68 29 L64 18 H16 Z" fill={CORAL} />
            <line x1="27" y1="18" x2="25" y2="29" stroke={CREAM} strokeWidth="3" />
            <line x1="40" y1="18" x2="40" y2="29" stroke={CREAM} strokeWidth="3" />
            <line x1="53" y1="18" x2="55" y2="29" stroke={CREAM} strokeWidth="3" />
            <rect x="18" y="45" width="44" height="18" rx="2" fill={BROWN} />
            <line x1="20" y1="29" x2="20" y2="45" />
            <line x1="60" y1="29" x2="60" y2="45" />
            <circle cx="30" cy="40" r="5" fill={BUTTER} />
            <circle cx="41" cy="40" r="5" fill={CORAL} />
            <circle cx="51" cy="40" r="5" fill={SAGE} />
          </g>
        );

      case 'fresh-fruit':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 42 H64 L58 62 H22 Z" fill={BROWN} />
            <circle cx="29" cy="36" r="8" fill={BUTTER} />
            <circle cx="43" cy="33" r="9" fill={CORAL} />
            <circle cx="54" cy="37" r="7" fill={SAGE} />
          </g>
        );

      case 'playground-slide':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="20" y1="24" x2="20" y2="62" strokeWidth="3" />
            <line x1="28" y1="24" x2="28" y2="62" strokeWidth="3" />
            <line x1="20" y1="34" x2="28" y2="34" />
            <line x1="20" y1="45" x2="28" y2="45" />
            <line x1="20" y1="56" x2="28" y2="56" />
            <path d="M28 26 C41 26, 48 56, 65 56" fill="none" stroke={CORAL} strokeWidth="6" />
          </g>
        );

      case 'order-line':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="21" cy="30" r="6.5" fill={SKIN} />
            <path d="M13 56 C14 44, 28 44, 29 56 Z" fill={SAGE} />
            <circle cx="40" cy="30" r="6.5" fill={SKIN} />
            <path d="M32 56 C33 44, 47 44, 48 56 Z" fill={BUTTER} />
            <circle cx="59" cy="30" r="6.5" fill={SKIN} />
            <path d="M51 56 C52 44, 66 44, 67 56 Z" fill={BLUE} />
            <line x1="12" y1="62" x2="68" y2="62" stroke={OLIVE} strokeWidth="2.5" />
          </g>
        );

      case 'soap-bubbles':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <rect x="15" y="42" width="36" height="20" rx="9" fill={PINK} />
            <ellipse cx="33" cy="52" rx="10" ry="4.5" fill={CREAM} fillOpacity="0.6" stroke="none" />
            <circle cx="53" cy="28" r="9" fill={BLUE} fillOpacity="0.45" />
            <circle cx="38" cy="24" r="6" fill={BLUE} fillOpacity="0.4" />
            <circle cx="62" cy="43" r="5" fill={BLUE} fillOpacity="0.45" />
          </g>
        );

      case 'water-drop':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M40 13 C40 13, 19 37, 19 49 C19 60, 28 67, 40 67 C52 67, 61 60, 61 49 C61 37, 40 13, 40 13 Z" fill={BLUE} />
            <path d="M31 44 C29 50, 32 56, 37 58" fill="none" stroke={CREAM} strokeWidth="3" />
          </g>
        );

      case 'traffic-light':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="26" y="13" width="28" height="48" rx="7" fill="#635D56" />
            <line x1="40" y1="61" x2="40" y2="70" strokeWidth="4" />
            <circle cx="40" cy="26" r="7" fill={CORAL} />
            <circle cx="40" cy="47" r="7" fill={SAGE} />
          </g>
        );

      case 'tooth-brush':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M23 27 C23 19, 34 19, 38 23 C42 19, 53 19, 53 27 C53 41, 49 60, 44 60 C41 60, 40 50, 38 50 C36 50, 35 60, 32 60 C27 60, 23 41, 23 27 Z" fill={CREAM} />
            <path d="M46 56 L66 36" stroke={BLUE} strokeWidth="4.5" />
            <rect x="57" y="29" width="11" height="7" rx="2" transform="rotate(-45 62 32)" fill={BUTTER} />
          </g>
        );

      case 'moon-sleep':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M48 16 C34 18, 24 30, 26 44 C28 57, 41 65, 55 61 C43 60, 35 50, 36 38 C37 28, 41 21, 48 16 Z" fill={BUTTER} />
            <polygon points="58,20 60,25 65,26 61,29 62,34 58,31 54,34 55,29 51,26 56,25" fill={BUTTER} strokeWidth="1.8" />
            <circle cx="52" cy="43" r="3" fill={BLUE} stroke="none" />
          </g>
        );

      case 'flower-bud':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M40 65 V38" stroke={OLIVE} strokeWidth="3.2" />
            <path d="M40 52 C29 45, 22 49, 26 55 C30 58, 36 56, 40 53 Z" fill={SAGE} />
            <path d="M40 48 C51 41, 58 45, 54 51 C50 54, 44 52, 40 49 Z" fill={SAGE} />
            <path d="M40 16 C28 22, 27 38, 40 41 C53 38, 52 22, 40 16 Z" fill={PINK} />
            <path d="M35 38 Q40 28 45 38" fill="none" stroke={CORAL} strokeWidth="2" />
          </g>
        );

      case 'breeze-wind':
        return (
          <g stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M13 30 H48 C55 30, 56 21, 49 20 C44 19, 41 23, 42 26" fill="none" stroke={BLUE} strokeWidth="3.2" />
            <path d="M16 44 H58 C65 44, 66 53, 59 54 C54 55, 51 51, 52 48" fill="none" stroke={SAGE} strokeWidth="3.2" />
            <path d="M22 57 H43" fill="none" stroke={BLUE} strokeWidth="2.8" />
          </g>
        );

      case 'sun-warm':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="40" cy="40" r="15" fill={BUTTER} />
            <line x1="40" y1="12" x2="40" y2="19" stroke={CORAL} strokeWidth="3" />
            <line x1="40" y1="61" x2="40" y2="68" stroke={CORAL} strokeWidth="3" />
            <line x1="12" y1="40" x2="19" y2="40" stroke={CORAL} strokeWidth="3" />
            <line x1="61" y1="40" x2="68" y2="40" stroke={CORAL} strokeWidth="3" />
            <line x1="20" y1="20" x2="25" y2="25" stroke={CORAL} strokeWidth="3" />
            <line x1="55" y1="55" x2="60" y2="60" stroke={CORAL} strokeWidth="3" />
            <line x1="60" y1="20" x2="55" y2="25" stroke={CORAL} strokeWidth="3" />
            <line x1="25" y1="55" x2="20" y2="60" stroke={CORAL} strokeWidth="3" />
          </g>
        );

      case 'umbrella':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 42 C14 23, 66 23, 66 42 Z" fill={BUTTER} />
            <path d="M40 24 V58 C40 64, 32 64, 32 59" fill="none" strokeWidth="3" />
            <path d="M40 24 C32 29, 30 35, 30 42" fill="none" strokeWidth="1.8" />
            <path d="M40 24 C48 29, 50 35, 50 42" fill="none" strokeWidth="1.8" />
          </g>
        );

      case 'thermometer':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <rect x="33" y="13" width="14" height="39" rx="7" fill={CREAM} />
            <circle cx="40" cy="56" r="11" fill={CORAL} />
            <rect x="37" y="29" width="6" height="23" rx="3" fill={CORAL} stroke="none" />
            <line x1="51" y1="23" x2="57" y2="23" />
            <line x1="51" y1="31" x2="56" y2="31" />
            <line x1="51" y1="39" x2="57" y2="39" />
          </g>
        );

      case 'watermelon':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M13 33 A28 28 0 0 0 67 33 Z" fill={OLIVE} />
            <path d="M19 33 A22 22 0 0 0 61 33 Z" fill={CORAL} />
            <circle cx="31" cy="40" r="1.8" fill={INK} stroke="none" />
            <circle cx="40" cy="44" r="1.8" fill={INK} stroke="none" />
            <circle cx="49" cy="40" r="1.8" fill={INK} stroke="none" />
          </g>
        );

      case 'maple-leaf':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M40 13 L45 27 L58 22 L53 35 L66 40 L51 48 L53 56 L40 52 L27 56 L29 48 L14 40 L27 35 L22 22 L35 27 Z" fill={CORAL} />
            <line x1="40" y1="52" x2="40" y2="66" stroke={BROWN} strokeWidth="3" />
          </g>
        );

      case 'acorn':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M23 36 C23 55, 32 64, 40 65 C48 64, 57 55, 57 36 Z" fill={BUTTER} />
            <path d="M19 36 C19 22, 61 22, 61 36 Z" fill={BROWN} />
            <path d="M40 24 V16" strokeWidth="3.2" />
          </g>
        );

      case 'snowflake':
        return (
          <g stroke={BLUE} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="40" y1="14" x2="40" y2="66" />
            <line x1="14" y1="40" x2="66" y2="40" />
            <line x1="21" y1="21" x2="59" y2="59" />
            <line x1="59" y1="21" x2="21" y2="59" />
            <circle cx="40" cy="40" r="6" fill={CREAM} stroke={INK} strokeWidth="2" />
          </g>
        );

      case 'winter-gloves':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 48 V27 C22 18, 42 18, 42 27 V36 L49 32 C54 30, 58 35, 53 40 L42 48 Z" fill={CORAL} />
            <rect x="20" y="48" width="24" height="10" rx="3" fill={BUTTER} />
          </g>
        );

      case 'snowman':
        return (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="40" cy="51" r="15" fill={CREAM} />
            <circle cx="40" cy="28" r="11" fill={CREAM} />
            <rect x="28" y="36" width="24" height="6" rx="3" fill={CORAL} />
            <polygon points="40,28 50,30 40,32" fill={CORAL} strokeWidth="1.6" />
            <circle cx="36" cy="25" r="1.4" fill={INK} stroke="none" />
            <circle cx="44" cy="25" r="1.4" fill={INK} stroke="none" />
          </g>
        );

      case 'clothes-shirt':
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M27 18 L13 28 L20 39 L26 35 V62 H54 V35 L60 39 L67 28 L53 18 C48 23, 32 23, 27 18 Z" fill={SAGE} />
            <circle cx="40" cy="34" r="2.2" fill={BUTTER} stroke="none" />
            <circle cx="40" cy="44" r="2.2" fill={BUTTER} stroke="none" />
          </g>
        );

      case 'travel':
      default:
        return (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="18" y="26" width="44" height="35" rx="6" fill={BUTTER} />
            <path d="M32 26 V18 H48 V26" fill="none" />
            <line x1="30" y1="26" x2="30" y2="61" />
            <line x1="50" y1="26" x2="50" y2="61" />
          </g>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={alt}
    >
      {renderArtwork()}
    </svg>
  );
};
