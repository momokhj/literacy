import React from 'react';

export type GradeMarkKind = 'correct' | 'activityComplete';

interface HandDrawnGradeMarkProps {
  kind: GradeMarkKind;
  animate: boolean;
}

/**
 * Hand-drawn colored-pencil grading overlay positioned directly over the question number.
 * - 'correct': Organic slightly tilted red colored-pencil circle (#D95045 default, high-contrast aware)
 * - 'activityComplete': Small organic green hand-drawn checkmark for free coloring / handwriting tracing
 * - Uses pointer-events: none and no-print so it never blocks clicks or appears on blank printed worksheets.
 */
export const HandDrawnGradeMark: React.FC<HandDrawnGradeMarkProps> = ({ kind, animate }) => {
  if (kind === 'correct') {
    return (
      <svg
        viewBox="0 0 80 76"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="no-print pointer-events-none absolute select-none"
        style={{
          width: '2.35em',
          height: '2.25em',
          left: '50%',
          top: '50%',
          transform: 'translate(-52%, -51%) rotate(-6deg)',
          overflow: 'visible',
        }}
      >
        {/* Main organic colored-pencil stroke (starts top-right, loops smoothly around number) */}
        <path
          d="M 48 11 C 28 7, 10 19, 9 39 C 8 58, 24 68, 43 66 C 63 64, 73 49, 71 31 C 69 16, 54 9, 36 13"
          stroke="var(--grade-circle)"
          strokeWidth="4.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          className={animate ? 'grade-circle-animate' : undefined}
        />
        {/* Subtle dry-pencil overstroke texture */}
        <path
          d="M 45 12.5 C 27 9.5, 12.5 21, 11.5 39 C 11 55.5, 25.5 65.5, 43.5 64 C 61 62, 70 48, 68.5 32"
          stroke="var(--grade-circle)"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeDasharray="6 3 10 2"
          opacity="0.55"
          fill="none"
          className={animate ? 'grade-circle-animate' : undefined}
        />
      </svg>
    );
  }

  // Green hand-drawn checkmark for completed open activities (tracing / free coloring)
  return (
    <svg
      viewBox="0 0 64 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="no-print pointer-events-none absolute select-none"
      style={{
        width: '1.85em',
        height: '1.65em',
        left: '50%',
        top: '50%',
        transform: 'translate(-45%, -62%) rotate(-4deg)',
        overflow: 'visible',
      }}
    >
      <path
        d="M 10 29 C 16 36, 21 43, 25 47 C 33 34, 44 19, 56 9"
        stroke="var(--grade-check)"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        className={animate ? 'grade-check-animate' : undefined}
      />
      <path
        d="M 12 28 C 17 34, 22 41, 25.5 45 C 33 33, 43 20, 54 11"
        stroke="var(--grade-check)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="5 3"
        opacity="0.5"
        fill="none"
        className={animate ? 'grade-check-animate' : undefined}
      />
    </svg>
  );
};
