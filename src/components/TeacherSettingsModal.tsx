import React, { useState } from 'react';
import { Minus, Plus, RotateCcw, Sliders, X } from 'lucide-react';
import {
  ContrastModeOption,
  FontFamilyOption,
  HighlightStyleOption,
  SpacingOption,
  SpeechRateOption,
  TeacherSettings,
} from '../types/literacy';
import { getLearningTextStyle } from '../utils/typography';
import { HighlightedSentence } from './HighlightedSentence';
import { VisualSymbol } from './VisualSymbols';
import { HandDrawnGradeMark } from './HandDrawnGradeMark';

interface TeacherSettingsModalProps {
  isOpen: boolean;
  settings: TeacherSettings;
  onUpdate: (patch: Partial<TeacherSettings>) => void;
  onReset: () => void;
  onOpenTeacherQuestionConfig?: () => void;
  onClose: () => void;
}

type SettingsTab = 'text' | 'reading' | 'questions';

export const TeacherSettingsModal: React.FC<TeacherSettingsModalProps> = ({
  isOpen,
  settings,
  onUpdate,
  onReset,
  onOpenTeacherQuestionConfig,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('text');
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isOpen) return null;

  const previewStyle = getLearningTextStyle(settings, 0.85);

  const renderToggle = (
    id: string,
    label: string,
    description: string,
    checked: boolean,
    onChange: (next: boolean) => void
  ) => (
    <div className="cd-subtle rounded-xl p-3.5 flex items-center justify-between gap-4">
      <div className="space-y-0.5">
        <label htmlFor={id} className="font-bold text-sm sm:text-base block cursor-pointer">
          {label}
        </label>
        <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
          {description}
        </p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`min-w-[74px] min-h-[42px] px-3 rounded-lg font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer ${
          checked ? 'cd-btn-primary' : 'cd-btn-secondary'
        }`}
      >
        {checked ? '사용' : '미사용'}
      </button>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 no-print"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.56)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="learning-settings-title"
    >
      <div className="cd-page w-full max-w-5xl max-h-[94vh] rounded-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div
          className="flex items-center justify-between gap-3 px-6 py-4"
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          <div className="flex items-center gap-2.5">
            <Sliders className="w-5 h-5 shrink-0" aria-hidden="true" />
            <div>
              <h2 id="learning-settings-title" className="text-lg sm:text-xl font-bold">
                학습 설정
              </h2>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                나의 읽기 속도와 화면 환경에 맞추어 글자, 읽어주기, 문제 구성을 조절할 수 있어요.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cd-btn-secondary min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center cursor-pointer"
            aria-label="학습 설정 닫기"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
          {/* Controls */}
          <div
            className="lg:col-span-7 p-5 sm:p-6 space-y-5"
            style={{ borderRight: '1px solid var(--border)' }}
          >
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="설정 분류">
              {[
                { id: 'text' as const, label: '글자·강조·대비' },
                { id: 'reading' as const, label: '읽기 지원' },
                { id: 'questions' as const, label: '문제 지원' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[42px] px-4 rounded-lg font-bold text-sm whitespace-nowrap cursor-pointer ${
                    activeTab === tab.id ? 'cd-btn-primary' : 'cd-btn-secondary'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === 'text' && (
              <div className="space-y-5">
                {/* Font Family */}
                <fieldset className="space-y-2">
                  <legend className="font-bold text-sm sm:text-base">글꼴</legend>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(
                      [
                        { id: 'gothic', label: '고딕체', font: "'Noto Sans KR', sans-serif" },
                        { id: 'batang', label: '바탕체', font: "'Noto Serif KR', serif" },
                        { id: 'rounded', label: '둥근 고딕체', font: "'Gowun Dodum', sans-serif" },
                        { id: 'handwriting', label: '손글씨체', font: "'Gaegu', cursive" },
                      ] as { id: FontFamilyOption; label: string; font: string }[]
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        aria-pressed={settings.fontFamily === f.id}
                        onClick={() => onUpdate({ fontFamily: f.id })}
                        className={`min-h-[46px] px-2.5 rounded-lg font-bold text-sm cursor-pointer ${
                          settings.fontFamily === f.id ? 'cd-btn-primary' : 'cd-btn-secondary'
                        }`}
                        style={{ fontFamily: f.font }}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </fieldset>

                {/* Font Size */}
                <div className="cd-subtle rounded-xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="setting-font-size" className="font-bold text-sm sm:text-base">
                      글자 크기 (14pt ~ 40pt)
                    </label>
                    <span className="font-bold text-base tabular-nums">{settings.fontSizePt}pt</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdate({ fontSizePt: Math.max(14, settings.fontSizePt - 2) })
                      }
                      className="cd-btn-secondary min-w-[44px] min-h-[44px] rounded-lg flex items-center justify-center cursor-pointer"
                      aria-label="글자 크기 줄이기"
                    >
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <input
                      id="setting-font-size"
                      type="range"
                      min={14}
                      max={40}
                      step={1}
                      value={settings.fontSizePt}
                      onChange={(e) => onUpdate({ fontSizePt: Number(e.target.value) })}
                      className="flex-1 h-2.5 cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onUpdate({ fontSizePt: Math.min(40, settings.fontSizePt + 2) })
                      }
                      className="cd-btn-secondary min-w-[44px] min-h-[44px] rounded-lg flex items-center justify-center cursor-pointer"
                      aria-label="글자 크기 키우기"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Line Height & Letter Spacing */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <fieldset className="space-y-2">
                    <legend className="font-bold text-sm sm:text-base">줄 간격</legend>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'normal', label: '보통' },
                          { id: 'wide', label: '넓게' },
                          { id: 'extraWide', label: '아주 넓게' },
                        ] as { id: SpacingOption; label: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={settings.lineHeight === opt.id}
                          onClick={() => onUpdate({ lineHeight: opt.id })}
                          className={`min-h-[42px] px-2 rounded-lg font-bold text-xs sm:text-sm cursor-pointer ${
                            settings.lineHeight === opt.id ? 'cd-btn-primary' : 'cd-btn-secondary'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </fieldset>

                  <fieldset className="space-y-2">
                    <legend className="font-bold text-sm sm:text-base">글자 간격</legend>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'normal', label: '보통' },
                          { id: 'wide', label: '넓게' },
                          { id: 'extraWide', label: '아주 넓게' },
                        ] as { id: SpacingOption; label: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={settings.letterSpacing === opt.id}
                          onClick={() => onUpdate({ letterSpacing: opt.id })}
                          className={`min-h-[42px] px-2 rounded-lg font-bold text-xs sm:text-sm cursor-pointer ${
                            settings.letterSpacing === opt.id ? 'cd-btn-primary' : 'cd-btn-secondary'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                </div>

                {/* Highlight Style */}
                <fieldset className="space-y-2">
                  <legend className="font-bold text-sm sm:text-base">핵심 단어 강조</legend>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'none', label: '강조 없음' },
                        { id: 'bold', label: '굵은 글씨' },
                        { id: 'boldColor', label: '굵은 글씨와 색깔' },
                        { id: 'marker', label: '형광펜 표시' },
                        { id: 'underline', label: '밑줄 표시' },
                      ] as { id: HighlightStyleOption; label: string }[]
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={settings.highlightStyle === item.id}
                        onClick={() => onUpdate({ highlightStyle: item.id })}
                        className={`min-h-[42px] px-2.5 rounded-lg font-bold text-xs sm:text-sm cursor-pointer ${
                          settings.highlightStyle === item.id ? 'cd-btn-primary' : 'cd-btn-secondary'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </fieldset>

                {/* Contrast Mode */}
                <fieldset className="space-y-2">
                  <legend className="font-bold text-sm sm:text-base">화면 대비</legend>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: 'default', label: '기본 (크림/진한 글씨)' },
                        { id: 'hc1', label: '고대비 1 (흰 바탕/검정)' },
                        { id: 'hc2', label: '고대비 2 (검정 바탕/흰색)' },
                        { id: 'hc3', label: '고대비 3 (검정 바탕/노랑)' },
                      ] as { id: ContrastModeOption; label: string }[]
                    ).map((mode) => (
                      <button
                        key={mode.id}
                        type="button"
                        aria-pressed={settings.contrastMode === mode.id}
                        onClick={() => onUpdate({ contrastMode: mode.id })}
                        className={`min-h-[42px] px-2.5 rounded-lg font-bold text-xs sm:text-sm cursor-pointer ${
                          settings.contrastMode === mode.id ? 'cd-btn-primary' : 'cd-btn-secondary'
                        }`}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>
                </fieldset>
              </div>
            )}

            {activeTab === 'reading' && (
              <div className="space-y-3.5">
                <fieldset className="space-y-2">
                  <legend className="font-bold text-sm sm:text-base">지문 표시 방식</legend>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      aria-pressed={settings.readingMode === 'full'}
                      onClick={() => onUpdate({ readingMode: 'full' })}
                      className={`min-h-[44px] px-3 rounded-lg font-bold text-sm cursor-pointer ${
                        settings.readingMode === 'full' ? 'cd-btn-primary' : 'cd-btn-secondary'
                      }`}
                    >
                      전체 지문 보기
                    </button>
                    <button
                      type="button"
                      aria-pressed={settings.readingMode === 'sentence'}
                      onClick={() => onUpdate({ readingMode: 'sentence' })}
                      className={`min-h-[44px] px-3 rounded-lg font-bold text-sm cursor-pointer ${
                        settings.readingMode === 'sentence' ? 'cd-btn-primary' : 'cd-btn-secondary'
                      }`}
                    >
                      한 문장씩 보기
                    </button>
                  </div>
                </fieldset>

                {renderToggle(
                  'toggle-passage-img',
                  '대표 삽화 표시',
                  '읽기 페이지에 글의 내용을 돕는 대표 삽화를 보여 줍니다.',
                  settings.showPassageIllustration,
                  (v) => onUpdate({ showPassageIllustration: v })
                )}
                {renderToggle(
                  'toggle-vocab-img',
                  '주요 단어 그림 표시',
                  '주요 단어 뜻풀이 옆에 작은 시각적 상징을 함께 표시합니다.',
                  settings.showVocabImages,
                  (v) => onUpdate({ showVocabImages: v })
                )}
                {renderToggle(
                  'toggle-tts',
                  '전체 읽어주기',
                  '읽기 페이지와 문제 페이지 상단에 전체 읽어주기 버튼을 표시합니다.',
                  settings.enableTTS,
                  (v) => onUpdate({ enableTTS: v })
                )}
                {renderToggle(
                  'toggle-individual-tts',
                  '개별 읽어주기',
                  '문장, 단어, 문제, 선택지를 클릭하거나 Enter 키로 누르면 해당 부분을 읽어 줍니다.',
                  settings.enableIndividualTTS,
                  (v) => onUpdate({ enableIndividualTTS: v })
                )}

                <fieldset className="space-y-2">
                  <legend className="font-bold text-sm sm:text-base">읽기 속도</legend>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'slow', label: '느리게' },
                        { id: 'normal', label: '보통' },
                        { id: 'fast', label: '빠르게' },
                      ] as { id: SpeechRateOption; label: string }[]
                    ).map((rate) => (
                      <button
                        key={rate.id}
                        type="button"
                        aria-pressed={settings.speechRate === rate.id}
                        onClick={() => onUpdate({ speechRate: rate.id })}
                        className={`min-h-[42px] px-3 rounded-lg font-bold text-sm cursor-pointer ${
                          settings.speechRate === rate.id ? 'cd-btn-primary' : 'cd-btn-secondary'
                        }`}
                      >
                        {rate.label}
                      </button>
                    ))}
                  </div>
                </fieldset>

                {renderToggle(
                  'toggle-active-sentence',
                  '현재 읽는 문장 강조',
                  '음성으로 읽고 있는 문장을 시각적으로 강조 표시합니다.',
                  settings.highlightCurrentSentence,
                  (v) => onUpdate({ highlightCurrentSentence: v })
                )}
                {renderToggle(
                  'toggle-sfx',
                  '정오답 효과음',
                  '문제를 풀 때 부드러운 안내 효과음을 재생합니다.',
                  settings.enableSoundEffects,
                  (v) => onUpdate({ enableSoundEffects: v })
                )}
              </div>
            )}

            {activeTab === 'questions' && (
              <div className="space-y-4">
                {onOpenTeacherQuestionConfig && (
                  <div
                    className="rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3"
                    style={{
                      backgroundColor: 'var(--bg-sage)',
                      border: '1px solid var(--border-strong)',
                    }}
                  >
                    <div className="space-y-0.5">
                      <div className="text-sm font-bold">
                        선택지 수(2~5지선다) · 문항 수(1~10문항) · 문제 직접 편집
                      </div>
                      <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                        교사용 맞춤형 문제 설정에서 대주제·차시별 출제 기준과 문항 내용을 조절할 수 있어요.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenTeacherQuestionConfig}
                      className="cd-btn-primary min-h-[40px] px-3.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer"
                    >
                      교사 맞춤 설정 열기
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <fieldset className="space-y-2">
                    <legend className="font-bold text-sm sm:text-base">문제 지문</legend>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        aria-pressed={settings.questionStyle === 'standard'}
                        onClick={() => onUpdate({ questionStyle: 'standard' })}
                        className={`min-h-[42px] px-2.5 rounded-lg font-bold text-xs sm:text-sm cursor-pointer ${
                          settings.questionStyle === 'standard'
                            ? 'cd-btn-primary'
                            : 'cd-btn-secondary'
                        }`}
                      >
                        기본형
                      </button>
                      <button
                        type="button"
                        aria-pressed={settings.questionStyle === 'simple'}
                        onClick={() => onUpdate({ questionStyle: 'simple' })}
                        className={`min-h-[42px] px-2.5 rounded-lg font-bold text-xs sm:text-sm cursor-pointer ${
                          settings.questionStyle === 'simple'
                            ? 'cd-btn-primary'
                            : 'cd-btn-secondary'
                        }`}
                      >
                        간단형
                      </button>
                    </div>
                  </fieldset>

                  <fieldset className="space-y-2">
                    <legend className="font-bold text-sm sm:text-base">문제 제시 방식</legend>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        aria-pressed={settings.questionDisplayMode === 'all'}
                        onClick={() => onUpdate({ questionDisplayMode: 'all' })}
                        className={`min-h-[42px] px-2.5 rounded-lg font-bold text-xs sm:text-sm cursor-pointer ${
                          settings.questionDisplayMode === 'all'
                            ? 'cd-btn-primary'
                            : 'cd-btn-secondary'
                        }`}
                      >
                        전체 보기
                      </button>
                      <button
                        type="button"
                        aria-pressed={settings.questionDisplayMode === 'oneByOne'}
                        onClick={() => onUpdate({ questionDisplayMode: 'oneByOne' })}
                        className={`min-h-[42px] px-2.5 rounded-lg font-bold text-xs sm:text-sm cursor-pointer ${
                          settings.questionDisplayMode === 'oneByOne'
                            ? 'cd-btn-primary'
                            : 'cd-btn-secondary'
                        }`}
                      >
                        한 문제씩 보기
                      </button>
                    </div>
                  </fieldset>
                </div>

                {renderToggle(
                  'toggle-hints',
                  '문제별 힌트',
                  '현재 풀고 있는 문제에 작은 힌트 버튼을 표시해 읽기 페이지의 근거 문장을 강조합니다.',
                  settings.enableHints,
                  (v) => onUpdate({ enableHints: v })
                )}
                {renderToggle(
                  'toggle-pic-cues',
                  '그림 단서 사용',
                  '일반 객관식 선택지에도 이해를 돕는 작은 그림 단서를 함께 표시합니다.',
                  settings.enablePictureCues,
                  (v) => onUpdate({ enablePictureCues: v })
                )}
                {renderToggle(
                  'toggle-writing',
                  '쓰기 활동 사용',
                  '미사용 시 따라 쓰기 문항을 같은 학습 목표의 선택형 문제로 대체합니다.',
                  settings.enableWriting,
                  (v) => onUpdate({ enableWriting: v })
                )}
                {renderToggle(
                  'toggle-coloring',
                  '색칠 활동 사용',
                  '미사용 시 색칠 문항을 같은 학습 목표의 선택형 문제로 대체합니다.',
                  settings.enableColoring,
                  (v) => onUpdate({ enableColoring: v })
                )}
                {renderToggle(
                  'toggle-hand-grade',
                  '손그림 채점 표시',
                  '정답을 맞히면 문제 번호에 빨간 색연필 동그라미를, 활동 완료 시 초록 체크를 표시합니다.',
                  settings.enableHandDrawnGrading,
                  (v) => onUpdate({ enableHandDrawnGrading: v })
                )}
                {renderToggle(
                  'toggle-grade-anim',
                  '채점 애니메이션',
                  '정답 채점 시 동그라미가 손으로 그려지는 짧은 애니메이션을 재생합니다.',
                  settings.enableGradingAnimation,
                  (v) => onUpdate({ enableGradingAnimation: v })
                )}
              </div>
            )}
          </div>

          {/* Live Workbook Preview */}
          <div className="lg:col-span-5 p-5 sm:p-6 space-y-4" style={{ backgroundColor: 'var(--bg-canvas)' }}>
            <h3 className="text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>
              학습 페이지 미리보기
            </h3>

            <div className="cd-page rounded-xl p-5 space-y-4">
              <div className="space-y-1">
                <p
                  className="font-learning rounded px-2 py-0.5"
                  style={{
                    ...previewStyle,
                    backgroundColor: settings.highlightCurrentSentence
                      ? 'var(--sentence-active-bg)'
                      : 'transparent',
                    outline: settings.highlightCurrentSentence
                      ? '1px solid var(--sentence-active-border)'
                      : 'none',
                  }}
                >
                  <HighlightedSentence
                    text="내 이름은 민준입니다."
                    highlights={[
                      { text: '이름', kind: 'vocab' },
                      { text: '민준', kind: 'keyInfo' },
                    ]}
                    highlightStyle={settings.highlightStyle}
                    contrastMode={settings.contrastMode}
                  />
                </p>
                {settings.readingMode === 'full' && (
                  <p className="font-learning px-2 py-0.5" style={previewStyle}>
                    <HighlightedSentence
                      text="나는 그림 그리기를 좋아합니다."
                      highlights={[{ text: '그림 그리기', kind: 'keyInfo' }]}
                      highlightStyle={settings.highlightStyle}
                      contrastMode={settings.contrastMode}
                    />
                  </p>
                )}
              </div>

              <div className="pt-3 space-y-1 text-sm" style={{ borderTop: '1px solid var(--border)' }}>
                <div className="font-bold text-xs" style={{ color: 'var(--highlight-color)' }}>
                  주요 단어 알기
                </div>
                <div className="flex items-center gap-2">
                  {settings.showVocabImages && (
                    <VisualSymbol symbolId="name-tag" alt="이름표" size={24} />
                  )}
                  <span className="font-learning">
                    <strong>이름</strong> : 사람을 부르는 말
                  </span>
                </div>
              </div>

              <div className="pt-3 space-y-1.5" style={{ borderTop: '1px solid var(--border)' }}>
                <p className="font-bold font-learning text-base">
                  <span className="relative inline-flex items-center justify-center tabular-nums mr-1.5 px-0.5">
                    <span>1.</span>
                    {settings.enableHandDrawnGrading && (
                      <HandDrawnGradeMark kind="correct" animate={false} />
                    )}
                  </span>
                  {settings.questionStyle === 'simple'
                    ? '친구의 이름은 무엇인가요?'
                    : '글에 나오는 친구의 이름은 무엇인가요?'}
                </p>
                <div className="flex items-center gap-6 pl-2 text-sm font-learning">
                  <span>① 민준</span>
                  <span>② 지우</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5"
          style={{ borderTop: '1px solid var(--border)' }}
        >
          <div>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="cd-btn-secondary min-h-[42px] px-3.5 rounded-lg font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                기본 설정으로 초기화
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold">초기화할까요?</span>
                <button
                  type="button"
                  onClick={() => {
                    onReset();
                    setConfirmReset(false);
                  }}
                  className="cd-btn-primary min-h-[38px] px-3.5 rounded-lg font-bold text-xs cursor-pointer"
                >
                  확인
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="cd-btn-secondary min-h-[38px] px-3.5 rounded-lg font-bold text-xs cursor-pointer"
                >
                  취소
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cd-btn-primary min-h-[44px] px-5 rounded-lg font-bold text-sm cursor-pointer"
          >
            적용하고 닫기
          </button>
        </div>
      </div>
    </div>
  );
};
