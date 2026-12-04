import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Square, Volume2 } from 'lucide-react';
import {
  LessonQuestion,
  QuestionAnswerRecord,
  TeacherSettings,
} from '../types/literacy';
import { WorkbookQuestionItem } from './WorkbookQuestionItem';

interface QuestionPageProps {
  lessonId: string;
  questions: LessonQuestion[];
  settings: TeacherSettings;
  scaleFactor: number;
  compact: boolean;
  answers?: Record<string, QuestionAnswerRecord>;
  activeQuestionId: string | null;
  activeQuestionIdx: number;
  isReadingQuestions: boolean;
  allAnswered: boolean;
  shortfallMessage?: string | null;
  onOpenTeacherConfig?: () => void;
  onActivateQuestion: (questionId: string) => void;
  onChangeQuestionIdx: (idx: number) => void;
  onToggleReadQuestions: () => void;
  onSpeakSingle: (text: string, itemId: string) => void;
  onHighlightEvidence: (sentenceId: string) => void;
  onRecordAnswer: (record: Omit<QuestionAnswerRecord, 'updatedAt'>) => void;
  onCompleteLesson: () => void;
}

export const QuestionPage: React.FC<QuestionPageProps> = ({
  lessonId,
  questions,
  settings,
  scaleFactor,
  compact,
  answers,
  activeQuestionId,
  activeQuestionIdx,
  isReadingQuestions,
  allAnswered,
  shortfallMessage,
  onOpenTeacherConfig,
  onActivateQuestion,
  onChangeQuestionIdx,
  onToggleReadQuestions,
  onSpeakSingle,
  onHighlightEvidence,
  onRecordAnswer,
  onCompleteLesson,
}) => {
  const answeredCount = questions.filter((q) => answers?.[q.id]?.answered).length;
  const correctObjectiveCount = questions.filter(
    (q) => answers?.[q.id]?.isObjective && answers?.[q.id]?.isCorrect
  ).length;
  const totalObjectiveCount = questions.filter(
    (q) => q.type !== 'writing' && !(q.type === 'coloring' && q.coloringConfig?.freeColoring)
  ).length;

  return (
    <section
      aria-labelledby="question-page-title"
      className={`cd-page flex flex-col justify-between ${
        compact ? 'p-5 sm:p-7' : 'p-6 sm:p-9'
      }`}
    >
      <div className={compact ? 'space-y-4' : 'space-y-6'}>
        {/* Top Meta + Single Read-Questions Button */}
        <div
          className="flex items-center justify-between gap-2 pb-2.5"
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          <div className="flex items-baseline gap-2 flex-wrap">
            <h2 id="question-page-title" className="text-sm sm:text-base font-bold">
              문제를 풀어요
            </h2>
            <span className="text-xs font-semibold tabular-nums" style={{ color: 'var(--text-muted)' }}>
              총 {questions.length}문항
            </span>
          </div>

          {settings.enableTTS && settings.enableQuestionTTS && questions.length > 0 && (
            <button
              type="button"
              onClick={onToggleReadQuestions}
              className={`min-h-[40px] px-3 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                isReadingQuestions ? 'cd-btn-primary' : 'cd-btn-secondary'
              }`}
              aria-label={isReadingQuestions ? '문제 읽어주기 정지' : '문제 전체 읽어주기'}
            >
              {isReadingQuestions ? (
                <>
                  <Square className="w-3.5 h-3.5" aria-hidden="true" />
                  읽기 정지
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                  문제 읽어주기
                </>
              )}
            </button>
          )}
        </div>

        {/* Informative notice when teacher filter/count exceeds available matching questions */}
        {shortfallMessage && (
          <div
            role="status"
            className="rounded-xl px-3.5 py-2.5 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              border: '1px solid var(--border)',
              color: 'var(--text-secondary)',
            }}
          >
            <span>{shortfallMessage}</span>
            {onOpenTeacherConfig && (
              <button
                type="button"
                onClick={onOpenTeacherConfig}
                className="font-bold underline underline-offset-2 whitespace-nowrap cursor-pointer"
                style={{ color: 'var(--highlight-color)' }}
              >
                교사 맞춤 설정 열기
              </button>
            )}
          </div>
        )}

        {/* Questions List — Paper Workbook Spacing, Natural Expansion for 6~10 Questions */}
        {questions.length === 0 ? (
          <div className="cd-subtle rounded-xl p-6 text-center space-y-3">
            <p className="text-sm font-bold">표시할 수 있는 문제가 없습니다.</p>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
              교사 맞춤 설정에서 문제 유형이나 문항 사용 여부를 조정해 주세요.
            </p>
            {onOpenTeacherConfig && (
              <button
                type="button"
                onClick={onOpenTeacherConfig}
                className="cd-btn-primary min-h-[42px] px-4 rounded-lg text-xs sm:text-sm font-bold cursor-pointer"
              >
                교사 맞춤 설정 열기
              </button>
            )}
          </div>
        ) : settings.questionDisplayMode === 'all' ? (
          <div className={compact ? 'space-y-4' : 'space-y-6'}>
            {questions.map((q, idx) => (
              <WorkbookQuestionItem
                key={`${lessonId}-${q.id}-${q.type}-${(q.options || []).map((o) => o.id).join('_')}`}
                question={q}
                index={idx}
                settings={settings}
                scaleFactor={scaleFactor}
                compact={compact}
                isActive={activeQuestionId ? activeQuestionId === q.id : idx === 0}
                savedAnswer={answers?.[q.id]}
                onActivate={() => onActivateQuestion(q.id)}
                onSpeakText={onSpeakSingle}
                onHighlightEvidence={onHighlightEvidence}
                onRecordAnswer={onRecordAnswer}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-5">
            {questions[activeQuestionIdx] && (
              <WorkbookQuestionItem
                key={`${lessonId}-${questions[activeQuestionIdx].id}-${questions[activeQuestionIdx].type}-${(questions[activeQuestionIdx].options || []).map((o) => o.id).join('_')}`}
                question={questions[activeQuestionIdx]}
                index={activeQuestionIdx}
                settings={settings}
                scaleFactor={scaleFactor}
                compact={compact}
                isActive
                savedAnswer={answers?.[questions[activeQuestionIdx].id]}
                onActivate={() => onActivateQuestion(questions[activeQuestionIdx].id)}
                onSpeakText={onSpeakSingle}
                onHighlightEvidence={onHighlightEvidence}
                onRecordAnswer={onRecordAnswer}
              />
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                disabled={activeQuestionIdx === 0}
                onClick={() => onChangeQuestionIdx(Math.max(0, activeQuestionIdx - 1))}
                className="cd-btn-secondary min-h-[44px] px-4 rounded-lg text-sm font-bold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                이전 문제
              </button>
              <span className="text-sm font-bold tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                {activeQuestionIdx + 1} / {questions.length}
              </span>
              <button
                type="button"
                disabled={activeQuestionIdx >= questions.length - 1}
                onClick={() =>
                  onChangeQuestionIdx(Math.min(questions.length - 1, activeQuestionIdx + 1))
                }
                className="cd-btn-secondary min-h-[44px] px-4 rounded-lg text-sm font-bold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
              >
                다음 문제
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* Quiet Completion Trigger */}
        {questions.length > 0 && (
          <div
            className="pt-4 flex flex-wrap items-center justify-between gap-3"
            style={{ borderTop: '1px solid var(--border)' }}
          >
            <div className="text-xs sm:text-sm tabular-nums space-x-2" style={{ color: 'var(--text-secondary)' }}>
              <span>
                {allAnswered
                  ? '모든 문제를 마쳤어요.'
                  : `${answeredCount} / ${questions.length} 문항 완료`}
              </span>
              {totalObjectiveCount > 0 && answeredCount > 0 && (
                <span>· 정답 {correctObjectiveCount}/{totalObjectiveCount}</span>
              )}
            </div>

            <button
              type="button"
              disabled={!allAnswered}
              onClick={onCompleteLesson}
              className="cd-btn-primary min-h-[44px] px-5 rounded-lg text-sm font-bold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              학습 완료하기
            </button>
          </div>
        )}
      </div>

      {/* Page Number Footer */}
      <div
        className="pt-4 mt-4 text-center text-xs font-bold tabular-nums"
        style={{ color: 'var(--text-muted)' }}
      >
        2
      </div>
    </section>
  );
};
