import React from 'react';
import { ArrowRight } from 'lucide-react';
import hallBasicImg from '../assets/images/chadok_hall_basic_1796189820826.jpg';
import hallFolktaleImg from '../assets/images/chadok_story_05_1796187673726.jpg';
import { ContrastModeOption } from '../types/literacy';

interface HomeScreenProps {
  contrastMode: ContrastModeOption;
  onEnterBasicHall: () => void;
  onEnterFolktaleHall: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  contrastMode,
  onEnterBasicHall,
  onEnterFolktaleHall,
}) => {
  const isHighContrast = contrastMode !== 'default';

  return (
    <div className="max-w-5xl mx-auto flex flex-col items-center justify-center py-2 sm:py-5 space-y-7 sm:space-y-9">
      {/* 2. Brand Introduction Area (Natural on ivory background, no outer box) */}
      <section
        className="text-center space-y-2.5 max-w-xl mx-auto px-2"
        aria-labelledby="chadok-brand-heading"
      >
        <div className="space-y-1">
          <h1
            id="chadok-brand-heading"
            className="text-4xl sm:text-5xl font-bold tracking-tight"
          >
            차독
          </h1>
          <p
            className="text-base sm:text-lg font-bold tracking-wide"
            style={{ color: 'var(--highlight-color)' }}
          >
            차근차근 독해
          </p>
        </div>

        <div className="space-y-0.5 pt-1">
          <p className="text-base sm:text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
            나의 속도로 키우는 읽기와 이해의 힘
          </p>
          <p className="text-sm sm:text-base" style={{ color: 'var(--text-secondary)' }}>
            누구나 함께하는 단계별 독해 학습
          </p>
        </div>
      </section>

      {/* 3. Two Equal-Size Learning Hall Cards */}
      <section
        aria-label="학습관 선택"
        className="w-full grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8"
      >
        {/* Left Card: 독해 기초편 (Sage Green & Deep Forest Green) */}
        <button
          type="button"
          onClick={onEnterBasicHall}
          className="group w-full rounded-3xl overflow-hidden text-left flex flex-col transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none cursor-pointer"
          style={{
            backgroundColor: isHighContrast ? 'var(--bg-surface)' : '#FBFDF9',
            border: isHighContrast ? '2px solid var(--border-strong)' : '1.5px solid #C8DAC0',
          }}
        >
          <div
            className="w-full aspect-[16/9] overflow-hidden"
            style={{ backgroundColor: isHighContrast ? 'var(--bg-subtle)' : '#EAF1E4' }}
          >
            <img
              src={hallBasicImg}
              alt="따뜻한 풀밭 위에서 책을 함께 읽는 아이들과 자연 풍경"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </div>

          <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-5">
            <div className="space-y-1.5">
              <h2
                className="text-2xl sm:text-3xl font-bold tracking-tight"
                style={{ color: isHighContrast ? 'var(--text-primary)' : '#23422C' }}
              >
                독해 기초편
              </h2>
              <p
                className="text-base sm:text-lg font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                차근차근 읽고 이해해요.
              </p>
            </div>

            <div>
              <span
                className="w-full min-h-[50px] px-5 rounded-2xl text-base font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-opacity group-hover:opacity-95"
                style={{
                  backgroundColor: isHighContrast ? 'var(--accent)' : '#2F573B',
                  color: isHighContrast ? 'var(--accent-fg)' : '#FFFFFF',
                }}
              >
                <span>학습 시작하기</span>
                <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
              </span>
            </div>
          </div>
        </button>

        {/* Right Card: 전래동화편 (Warm Beige & Rich Brown) */}
        <button
          type="button"
          onClick={onEnterFolktaleHall}
          className="group w-full rounded-3xl overflow-hidden text-left flex flex-col transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none cursor-pointer"
          style={{
            backgroundColor: isHighContrast ? 'var(--bg-surface)' : '#FCF9F3',
            border: isHighContrast ? '2px solid var(--border-strong)' : '1.5px solid #DECBB4',
          }}
        >
          <div
            className="w-full aspect-[16/9] overflow-hidden"
            style={{ backgroundColor: isHighContrast ? 'var(--bg-subtle)' : '#F2E7D6' }}
          >
            <img
              src={hallFolktaleImg}
              alt="초승달 아래 한옥과 친근한 호랑이가 어우러진 우리나라 전래동화 풍경"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </div>

          <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-5">
            <div className="space-y-1.5">
              <h2
                className="text-2xl sm:text-3xl font-bold tracking-tight"
                style={{ color: isHighContrast ? 'var(--text-primary)' : '#5B3E28' }}
              >
                전래동화편
              </h2>
              <p
                className="text-base sm:text-lg font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                보고, 읽고, 생각해요.
              </p>
            </div>

            <div>
              <span
                className="w-full min-h-[50px] px-5 rounded-2xl text-base font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-opacity group-hover:opacity-95"
                style={{
                  backgroundColor: isHighContrast ? 'var(--accent)' : '#7D573B',
                  color: isHighContrast ? 'var(--accent-fg)' : '#FFFFFF',
                }}
              >
                <span>학습 시작하기</span>
                <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
              </span>
            </div>
          </div>
        </button>
      </section>
    </div>
  );
};
