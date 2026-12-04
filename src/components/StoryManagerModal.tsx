import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Download,
  ExternalLink,
  Film,
  Image as ImageIcon,
  RotateCcw,
  Save,
  Upload,
  X,
} from 'lucide-react';
import { LessonQuestion, VocabularyItem } from '../types/literacy';
import { StoryContent, StoryOverride } from '../types/story';
import { applyStoryOverride, paragraphsToPlainText } from '../hooks/useStoryStorage';
import { parseYouTubeInput } from '../utils/youtube';
import { StoryArtwork, isStoryImagePending } from './StoryArtwork';

interface StoryManagerModalProps {
  isOpen: boolean;
  baseStories: StoryContent[];
  overrides: Record<string, StoryOverride>;
  initialStoryId?: string;
  onSaveOverride: (contentId: string, override: StoryOverride) => void;
  onResetStoryOverride: (contentId: string) => void;
  onResetAllOverrides: () => void;
  onExportJson: () => string;
  onImportJson: (jsonText: string) => { ok: boolean; count: number; message: string };
  onClose: () => void;
}

type ManagerTab = 'video' | 'passage' | 'questions';

export const StoryManagerModal: React.FC<StoryManagerModalProps> = ({
  isOpen,
  baseStories,
  overrides,
  initialStoryId,
  onSaveOverride,
  onResetStoryOverride,
  onResetAllOverrides,
  onExportJson,
  onImportJson,
  onClose,
}) => {
  const [selectedId, setSelectedId] = useState<string>(
    initialStoryId || baseStories[0]?.contentId || 'story-folk-01'
  );
  const [activeTab, setActiveTab] = useState<ManagerTab>('video');

  // Draft form state for the currently selected story
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [illustrationPath, setIllustrationPath] = useState('');
  const [illustrationAlt, setIllustrationAlt] = useState('');
  const [passageText, setPassageText] = useState('');
  const [vocabItems, setVocabItems] = useState<VocabularyItem[]>([]);
  const [questions, setQuestions] = useState<LessonQuestion[]>([]);

  const [statusMessage, setStatusMessage] = useState<{
    kind: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);
  const [confirmResetStory, setConfirmResetStory] = useState(false);
  const [confirmResetAll, setConfirmResetAll] = useState(false);

  const importFileRef = useRef<HTMLInputElement | null>(null);
  const imageFileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen && initialStoryId) {
      setSelectedId(initialStoryId);
    }
  }, [isOpen, initialStoryId]);

  const baseStory = useMemo(
    () => baseStories.find((s) => s.contentId === selectedId) || baseStories[0],
    [baseStories, selectedId]
  );

  const mergedStory = useMemo(
    () => (baseStory ? applyStoryOverride(baseStory, overrides[baseStory.contentId]) : undefined),
    [baseStory, overrides]
  );

  // Sync draft state whenever selected story or saved override changes
  useEffect(() => {
    if (!isOpen || !mergedStory) return;
    setTitle(mergedStory.title);
    setSubtitle(mergedStory.subtitle);
    setYoutubeUrl(mergedStory.youtubeUrl);
    setVideoEnabled(mergedStory.videoEnabled !== false);
    setIllustrationPath(mergedStory.illustrationPath);
    setIllustrationAlt(mergedStory.illustrationAlt);
    setPassageText(paragraphsToPlainText(mergedStory.paragraphs));
    setVocabItems(mergedStory.vocabularyItems.map((v) => ({ ...v })));
    setQuestions(
      mergedStory.questions.map((q) => ({
        ...q,
        options: q.options ? q.options.map((o) => ({ ...o })) : undefined,
        sequenceItems: q.sequenceItems ? q.sequenceItems.map((s) => ({ ...s })) : undefined,
        correctOrder: q.correctOrder ? [...q.correctOrder] : undefined,
        writingConfig: q.writingConfig ? { ...q.writingConfig } : undefined,
        inputConfig: q.inputConfig ? { ...q.inputConfig } : undefined,
      }))
    );
    setConfirmResetStory(false);
    setConfirmResetAll(false);
  }, [isOpen, mergedStory]);

  const parsedYouTube = useMemo(() => parseYouTubeInput(youtubeUrl), [youtubeUrl]);

  if (!isOpen || !baseStory || !mergedStory) return null;

  const charCount = passageText.replace(/\s+/g, '').length;
  const hasOverrideForCurrent = Boolean(overrides[baseStory.contentId]);

  const handleSave = () => {
    if (!parsedYouTube.valid) {
      setStatusMessage({
        kind: 'error',
        text: parsedYouTube.errorMessage || '유튜브 주소를 다시 확인해 주세요.',
      });
      setActiveTab('video');
      return;
    }

    const cleanedVocab = vocabItems.map((v) => ({
      ...v,
      word: v.word.trim(),
      definition: v.definition.trim(),
    }));

    const cleanedQuestions = questions.map((q) => ({
      ...q,
      prompt: q.prompt.trim(),
      simplePrompt: (q.simplePrompt || q.prompt).trim(),
      hint: q.hint.trim(),
      options: q.options?.map((o) => ({ ...o, label: o.label.trim() })),
    }));

    onSaveOverride(baseStory.contentId, {
      title: title.trim() || baseStory.title,
      subtitle: subtitle.trim(),
      youtubeUrl: parsedYouTube.watchUrl || '',
      videoEnabled,
      illustrationPath: illustrationPath.trim() || baseStory.illustrationPath,
      illustrationAlt: illustrationAlt.trim() || baseStory.illustrationAlt,
      customPassageText: passageText.trim(),
      vocabularyItems: cleanedVocab,
      questions: cleanedQuestions,
      updatedAt: new Date().toISOString(),
    });

    setStatusMessage({
      kind: 'success',
      text: `‘${title.trim() || baseStory.title}’ 변경 사항이 현재 브라우저에 저장되었습니다.`,
    });
  };

  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setStatusMessage({
        kind: 'error',
        text: '이미지 파일은 2MB 이하로 선택해 주세요.',
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setIllustrationPath(reader.result);
        setStatusMessage({
          kind: 'info',
          text: '새 삽화 이미지를 불러왔습니다. ‘저장하기’를 눌러 반영해 주세요.',
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleExport = () => {
    const jsonString = onExportJson();
    const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'chadok-story-bundle-backup.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setStatusMessage({
      kind: 'success',
      text: '이야기 보따리 설정 백업 파일(JSON)을 내보냈습니다.',
    });
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const result = onImportJson(reader.result);
        setStatusMessage({
          kind: result.ok ? 'success' : 'error',
          text: result.message,
        });
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const updateVocabField = (idx: number, field: 'word' | 'definition', val: string) => {
    setVocabItems((prev) => prev.map((item, i) => (i === idx ? { ...item, [field]: val } : item)));
  };

  const updateQuestionField = (idx: number, patch: Partial<LessonQuestion>) => {
    setQuestions((prev) => prev.map((q, i) => (i === idx ? { ...q, ...patch } : q)));
  };

  const updateQuestionOptionLabel = (qIdx: number, optIdx: number, label: string) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIdx || !q.options) return q;
        return {
          ...q,
          options: q.options.map((opt, oi) => (oi === optIdx ? { ...opt, label } : opt)),
        };
      })
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4"
      style={{ backgroundColor: 'rgba(20, 24, 20, 0.65)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="story-manager-heading"
    >
      <div
        className="cd-page w-full max-w-6xl max-h-[92vh] rounded-2xl flex flex-col overflow-hidden"
        style={{ border: '1px solid var(--border-strong)' }}
      >
        {/* Modal Header */}
        <div
          className="px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 shrink-0"
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          <div>
            <h2 id="story-manager-heading" className="text-lg sm:text-xl font-bold">
              이야기 보따리 교사 영상·콘텐츠 관리
            </h2>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
              동화별 유튜브 영상 링크, 대표 삽화, 읽기 지문, 핵심 어휘, 독해 문제를 자유롭게 관리할 수 있습니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="cd-btn-secondary min-h-[38px] px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>JSON 내보내기</span>
            </button>

            <button
              type="button"
              onClick={() => importFileRef.current?.click()}
              className="cd-btn-secondary min-h-[38px] px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>JSON 불러오기</span>
            </button>
            <input
              ref={importFileRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />

            <button
              type="button"
              onClick={onClose}
              className="cd-btn-secondary min-w-[40px] min-h-[40px] rounded-lg flex items-center justify-center cursor-pointer"
              aria-label="교사 관리 창 닫기"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Inline Status Notification */}
        {statusMessage && (
          <div
            className="px-4 sm:px-6 py-2.5 text-xs sm:text-sm font-semibold flex items-center justify-between gap-3 shrink-0"
            style={{
              backgroundColor:
                statusMessage.kind === 'error' ? '#FDF0ED' : 'var(--bg-sage)',
              color:
                statusMessage.kind === 'error' ? '#9B2C1E' : 'var(--text-primary)',
              borderBottom: '1px solid var(--border)',
            }}
            role="status"
          >
            <span className="inline-flex items-center gap-1.5">
              {statusMessage.kind === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              {statusMessage.text}
            </span>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="text-xs underline cursor-pointer shrink-0"
            >
              닫기
            </button>
          </div>
        )}

        {/* Main 2-Column Workspace */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
          {/* Left Story Selector */}
          <aside
            className="w-full md:w-64 shrink-0 overflow-y-auto p-3 space-y-1.5"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderRight: '1px solid var(--border)',
              borderBottom: '1px solid var(--border)',
            }}
            aria-label="관리할 동화 선택"
          >
            <div className="px-2 py-1 text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
              한국 전래동화 ({baseStories.length}편)
            </div>
            <div className="grid grid-cols-2 md:grid-cols-1 gap-1.5">
              {baseStories.map((s) => {
                const m = applyStoryOverride(s, overrides[s.contentId]);
                const p = parseYouTubeInput(m.youtubeUrl);
                const enabled = m.videoEnabled !== false;
                const hasVid = enabled && !p.isEmpty && p.valid;
                const isSelected = s.contentId === selectedId;
                const isEdited = Boolean(overrides[s.contentId]);
                const needsImage = isStoryImagePending(m.illustrationPath);

                return (
                  <button
                    key={s.contentId}
                    type="button"
                    onClick={() => {
                      setSelectedId(s.contentId);
                      setStatusMessage(null);
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-xl text-xs sm:text-sm transition-colors cursor-pointer ${
                      isSelected ? 'cd-btn-primary' : 'cd-surface'
                    }`}
                  >
                    <div className="font-bold truncate">
                      {String(s.storyNumber).padStart(2, '0')}. {m.title}
                    </div>
                    <div
                      className="text-[11px] mt-0.5 flex flex-wrap items-center gap-1 opacity-85"
                    >
                      <span>{!enabled ? '영상 숨김' : hasVid ? '영상 연결됨' : '영상 없음'}</span>
                      {needsImage && <span>· 이미지 교체 필요</span>}
                      {isEdited && <span>· 수정됨</span>}
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Editor Area */}
          <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-5">
            {/* Editor Sub-tabs */}
            <div
              className="flex flex-wrap items-center gap-2 pb-3"
              style={{ borderBottom: '1px solid var(--border)' }}
            >
              <button
                type="button"
                aria-pressed={activeTab === 'video'}
                onClick={() => setActiveTab('video')}
                className={`min-h-[40px] px-3.5 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer ${
                  activeTab === 'video' ? 'cd-btn-primary' : 'cd-btn-secondary'
                }`}
              >
                영상 · 제목 · 삽화
              </button>
              <button
                type="button"
                aria-pressed={activeTab === 'passage'}
                onClick={() => setActiveTab('passage')}
                className={`min-h-[40px] px-3.5 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer ${
                  activeTab === 'passage' ? 'cd-btn-primary' : 'cd-btn-secondary'
                }`}
              >
                이야기 본문 · 핵심 어휘
              </button>
              <button
                type="button"
                aria-pressed={activeTab === 'questions'}
                onClick={() => setActiveTab('questions')}
                className={`min-h-[40px] px-3.5 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer ${
                  activeTab === 'questions' ? 'cd-btn-primary' : 'cd-btn-secondary'
                }`}
              >
                독해 문제 ({questions.length}문항)
              </button>
            </div>

            {/* TAB 1: Video, Title, Illustration */}
            {activeTab === 'video' && (
              <div className="space-y-5">
                {/* Honest Teacher Guidance Notice */}
                <div
                  className="rounded-xl p-4 text-xs sm:text-sm space-y-1.5 leading-relaxed"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <div className="font-bold" style={{ color: 'var(--text-primary)' }}>
                    교사 영상 연결 및 저장 안내
                  </div>
                  <p>
                    · 전래동화는 영상마다 등장인물이나 결말이 조금씩 다를 수 있습니다. 등록한 유튜브 영상과
                    읽기 지문·문제 내용이 일치하는지 선생님이 직접 확인해 주세요.
                  </p>
                  <p>
                    · 천천히 문해력은 유튜브 영상 내용을 자동으로 분석하지 않으며, 외부 삽입 허용 여부나 광고 표시는
                    유튜브와 영상 게시자의 설정에 따릅니다.
                  </p>
                  <p>
                    · 입력한 링크와 수정 내용은 현재 브라우저에만 저장됩니다. 다른 기기에서 사용하려면
                    상단의 ‘JSON 내보내기 / 불러오기’를 활용해 주세요.
                  </p>
                </div>

                {/* Title & Subtitle */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-xs sm:text-sm font-bold">동화 제목</span>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full min-h-[42px] px-3 rounded-lg text-sm"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-strong)',
                      }}
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs sm:text-sm font-bold">한 줄 소개</span>
                    <input
                      type="text"
                      value={subtitle}
                      onChange={(e) => setSubtitle(e.target.value)}
                      className="w-full min-h-[42px] px-3 rounded-lg text-sm"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-strong)',
                      }}
                    />
                  </label>
                </div>

                {/* YouTube URL Input, Enable Toggle, Restore Default Video & Live Preview */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor="story-yt-input" className="text-xs sm:text-sm font-bold inline-flex items-center gap-1.5">
                      <Film className="w-4 h-4" aria-hidden="true" />
                      유튜브 동화 영상 링크
                    </label>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        aria-pressed={videoEnabled}
                        onClick={() => setVideoEnabled((prev) => !prev)}
                        className={`min-h-[34px] px-3 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                          videoEnabled ? 'cd-btn-primary' : 'cd-btn-secondary'
                        }`}
                      >
                        영상 사용: {videoEnabled ? '켜짐' : '꺼짐 (숨김)'}
                      </button>

                      {baseStory.youtubeUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setYoutubeUrl(baseStory.youtubeUrl);
                            setVideoEnabled(true);
                            setStatusMessage({
                              kind: 'info',
                              text: '기본 유튜브 영상 주소로 되돌렸습니다. ‘저장하기’를 눌러 적용해 주세요.',
                            });
                          }}
                          className="cd-btn-secondary min-h-[34px] px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>기본 영상으로 복원</span>
                        </button>
                      )}

                      {youtubeUrl && (
                        <button
                          type="button"
                          onClick={() => setYoutubeUrl('')}
                          className="text-xs font-semibold underline cursor-pointer"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          링크 비우기
                        </button>
                      )}
                    </div>
                  </div>

                  <input
                    id="story-yt-input"
                    type="text"
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    placeholder="일반 주소(youtube.com/watch?v=...), 공유 주소(youtu.be/...), Shorts 주소 입력"
                    className="w-full min-h-[44px] px-3 rounded-lg text-sm"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: `1px solid ${parsedYouTube.valid ? 'var(--border-strong)' : '#C2410C'}`,
                    }}
                  />

                  <div className="text-[11px] sm:text-xs" style={{ color: 'var(--text-muted)' }}>
                    기본 제공 영상: {baseStory.youtubeUrl || '없음'} · iframe 코드를 직접 넣지 않아도 영상 ID와 시작 시간(t=7s 등)을 자동으로 변환합니다.
                  </div>

                  {!parsedYouTube.valid && (
                    <p className="text-xs font-semibold" style={{ color: '#B91C1C' }}>
                      {parsedYouTube.errorMessage}
                    </p>
                  )}

                  {!parsedYouTube.isEmpty && parsedYouTube.valid && parsedYouTube.embedUrl && parsedYouTube.watchUrl && (
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold" style={{ color: 'var(--accent)' }}>
                          영상 ID: {parsedYouTube.videoId}
                          {parsedYouTube.startSeconds ? ` · 시작 ${parsedYouTube.startSeconds}초` : ''}
                          {' · '}개인정보 보호 강화 모드 (자동 재생 꺼짐)
                        </span>
                        <a
                          href={parsedYouTube.watchUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 underline font-semibold"
                        >
                          <span>유튜브에서 확인</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      </div>
                      <div
                        className="w-full max-w-lg aspect-video rounded-xl overflow-hidden bg-black"
                        style={{ border: '1px solid var(--border)', opacity: videoEnabled ? 1 : 0.5 }}
                      >
                        <iframe
                          key={parsedYouTube.embedUrl}
                          title={`${title} 미리보기 영상`}
                          src={parsedYouTube.embedUrl}
                          className="w-full h-full border-0"
                          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                          referrerPolicy="strict-origin-when-cross-origin"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Representative Illustration Manager */}
                {(() => {
                  const isCurrentImagePending = isStoryImagePending(illustrationPath);
                  return (
                    <div
                      className="pt-4 space-y-3"
                      style={{ borderTop: '1px solid var(--border)' }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-xs sm:text-sm font-bold inline-flex items-center gap-1.5">
                          <ImageIcon className="w-4 h-4" aria-hidden="true" />
                          대표 삽화 설정
                        </div>
                        {isCurrentImagePending && (
                          <span
                            className="text-xs font-bold"
                            style={{ color: 'var(--highlight-color)' }}
                          >
                            이미지 교체 필요
                          </span>
                        )}
                      </div>

                      {isCurrentImagePending && (
                        <p
                          className="text-xs leading-relaxed rounded-lg px-3 py-2"
                          style={{
                            backgroundColor: 'var(--bg-subtle)',
                            border: '1px solid var(--border)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          이 동화는 현재 대표 삽화가 비어 있습니다. ‘내 기기 이미지 올리기’로
                          그림책 삽화(JPG·PNG·WebP, 2MB 이하)를 직접 등록한 뒤 ‘저장하기’를 눌러 주세요.
                        </p>
                      )}

                      <div className="flex flex-col sm:flex-row gap-4 items-start">
                        <div
                          className="w-48 aspect-[4/3] rounded-xl overflow-hidden shrink-0"
                          style={{ border: '1px solid var(--border)' }}
                        >
                          <StoryArtwork
                            src={illustrationPath}
                            alt={illustrationAlt}
                            className="w-full h-full"
                            compact
                          />
                        </div>

                        <div className="flex-1 w-full space-y-2.5">
                          <label className="block space-y-1">
                            <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                              이미지 주소(URL) 직접 입력
                            </span>
                            <input
                              type="text"
                              value={isCurrentImagePending ? '' : illustrationPath}
                              onChange={(e) => setIllustrationPath(e.target.value)}
                              placeholder="https://... 이미지 주소 입력 또는 아래에서 파일 업로드"
                              className="w-full min-h-[40px] px-3 rounded-lg text-xs sm:text-sm"
                              style={{
                                backgroundColor: 'var(--bg-surface)',
                                border: '1px solid var(--border-strong)',
                              }}
                            />
                          </label>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => imageFileRef.current?.click()}
                              className={`${
                                isCurrentImagePending ? 'cd-btn-primary' : 'cd-btn-secondary'
                              } min-h-[38px] px-3.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer`}
                            >
                              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>내 기기 이미지 올리기</span>
                            </button>
                            <input
                              ref={imageFileRef}
                              type="file"
                              accept="image/*"
                              onChange={handleImageFileUpload}
                              className="hidden"
                            />

                            <button
                              type="button"
                              onClick={() => {
                                setIllustrationPath(baseStory.illustrationPath);
                                setIllustrationAlt(baseStory.illustrationAlt);
                              }}
                              className="cd-btn-secondary min-h-[38px] px-3 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer"
                            >
                              기본 삽화로 되돌리기
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* TAB 2: Passage & Vocabulary */}
            {activeTab === 'passage' && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor="story-passage-textarea" className="text-xs sm:text-sm font-bold">
                      이야기 읽기 지문 (빈 줄로 문단 구분)
                    </label>
                    <span className="text-xs tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                      공백 제외 {charCount}자 · 권장 150~350자
                    </span>
                  </div>
                  <textarea
                    id="story-passage-textarea"
                    rows={8}
                    value={passageText}
                    onChange={(e) => setPassageText(e.target.value)}
                    className="w-full p-3.5 rounded-xl text-sm leading-relaxed"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-strong)',
                    }}
                  />
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    아래 핵심 어휘 3개에 입력한 낱말이 지문에 포함되어 있으면 저장 시 자동으로 강조 표시됩니다.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="text-xs sm:text-sm font-bold">핵심 어휘 3개</div>
                  <div className="space-y-2.5">
                    {vocabItems.map((item, idx) => (
                      <div
                        key={item.id}
                        className="rounded-xl p-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5"
                        style={{
                          backgroundColor: 'var(--bg-subtle)',
                          border: '1px solid var(--border)',
                        }}
                      >
                        <input
                          type="text"
                          value={item.word}
                          onChange={(e) => updateVocabField(idx, 'word', e.target.value)}
                          placeholder={`핵심 어휘 ${idx + 1}`}
                          aria-label={`핵심 어휘 ${idx + 1}`}
                          className="min-h-[40px] px-3 rounded-lg text-sm font-bold"
                          style={{
                            backgroundColor: 'var(--bg-surface)',
                            border: '1px solid var(--border-strong)',
                          }}
                        />
                        <input
                          type="text"
                          value={item.definition}
                          onChange={(e) => updateVocabField(idx, 'definition', e.target.value)}
                          placeholder="쉬운 뜻풀이"
                          aria-label={`핵심 어휘 ${idx + 1} 뜻풀이`}
                          className="sm:col-span-2 min-h-[40px] px-3 rounded-lg text-sm"
                          style={{
                            backgroundColor: 'var(--bg-surface)',
                            border: '1px solid var(--border-strong)',
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: Questions Editor */}
            {activeTab === 'questions' && (
              <div className="space-y-4">
                <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                  각 문제의 질문, 보기, 정답, 힌트를 수업에 맞게 직접 수정할 수 있습니다.
                </p>

                {questions.map((q, qIdx) => (
                  <div
                    key={q.id}
                    className="rounded-xl p-4 space-y-3"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold" style={{ color: 'var(--highlight-color)' }}>
                        문제 {qIdx + 1} · {q.type}
                      </span>
                    </div>

                    <label className="block space-y-1">
                      <span className="text-xs font-semibold">질문 문장</span>
                      <input
                        type="text"
                        value={q.prompt}
                        onChange={(e) =>
                          updateQuestionField(qIdx, {
                            prompt: e.target.value,
                            simplePrompt: e.target.value,
                          })
                        }
                        className="w-full min-h-[40px] px-3 rounded-lg text-sm"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border-strong)',
                        }}
                      />
                    </label>

                    {/* Options for choice / mainIdea / pictureChoice / ox */}
                    {q.options && q.options.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-xs font-semibold block">
                          보기 및 정답 선택 (라디오 버튼으로 정답 지정)
                        </span>
                        <div className="space-y-1.5">
                          {q.options.map((opt, optIdx) => (
                            <div key={opt.id} className="flex items-center gap-2">
                              <input
                                type="radio"
                                name={`correct-${q.id}`}
                                checked={q.correctAnswer === opt.id}
                                onChange={() => updateQuestionField(qIdx, { correctAnswer: opt.id })}
                                aria-label={`문제 ${qIdx + 1} 보기 ${optIdx + 1}을 정답으로 선택`}
                                className="w-4 h-4 shrink-0 cursor-pointer"
                              />
                              <input
                                type="text"
                                value={opt.label}
                                onChange={(e) =>
                                  updateQuestionOptionLabel(qIdx, optIdx, e.target.value)
                                }
                                disabled={q.type === 'ox'}
                                className="flex-1 min-h-[38px] px-3 rounded-lg text-sm disabled:opacity-75"
                                style={{
                                  backgroundColor: 'var(--bg-surface)',
                                  border: '1px solid var(--border-strong)',
                                }}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Writing target word */}
                    {q.type === 'writing' && q.writingConfig && (
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold">따라 쓸 낱말</span>
                        <input
                          type="text"
                          value={q.writingConfig.targetWord}
                          onChange={(e) =>
                            updateQuestionField(qIdx, {
                              writingConfig: {
                                targetWord: e.target.value,
                                maxChars: Math.max(2, e.target.value.trim().length),
                              },
                            })
                          }
                          className="w-full max-w-xs min-h-[38px] px-3 rounded-lg text-sm"
                          style={{
                            backgroundColor: 'var(--bg-surface)',
                            border: '1px solid var(--border-strong)',
                          }}
                        />
                      </label>
                    )}

                    {/* Word input answer */}
                    {q.type === 'wordInput' && q.inputConfig && (
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold">정답 낱말</span>
                        <input
                          type="text"
                          value={q.inputConfig.answer}
                          onChange={(e) =>
                            updateQuestionField(qIdx, {
                              inputConfig: {
                                ...q.inputConfig,
                                answer: e.target.value,
                                acceptedAnswers: [e.target.value.trim()],
                              },
                            })
                          }
                          className="w-full max-w-xs min-h-[38px] px-3 rounded-lg text-sm"
                          style={{
                            backgroundColor: 'var(--bg-surface)',
                            border: '1px solid var(--border-strong)',
                          }}
                        />
                      </label>
                    )}

                    {/* Hint */}
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold">힌트 문장</span>
                      <input
                        type="text"
                        value={q.hint}
                        onChange={(e) => updateQuestionField(qIdx, { hint: e.target.value })}
                        className="w-full min-h-[38px] px-3 rounded-lg text-xs sm:text-sm"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border-strong)',
                        }}
                      />
                    </label>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div
          className="px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderTop: '1px solid var(--border)',
          }}
        >
          <div className="flex flex-wrap items-center gap-2">
            {hasOverrideForCurrent && !confirmResetStory && (
              <button
                type="button"
                onClick={() => setConfirmResetStory(true)}
                className="cd-btn-secondary min-h-[40px] px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>이 동화 기본값 복원</span>
              </button>
            )}
            {confirmResetStory && (
              <div className="inline-flex items-center gap-1.5 text-xs">
                <span className="font-semibold">정말 기본값으로 되돌릴까요?</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetStoryOverride(baseStory.contentId);
                    setConfirmResetStory(false);
                    setStatusMessage({
                      kind: 'info',
                      text: `‘${baseStory.title}’ 동화를 기본값으로 복원했습니다.`,
                    });
                  }}
                  className="cd-btn-primary min-h-[34px] px-2.5 rounded-lg font-bold cursor-pointer"
                >
                  복원
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResetStory(false)}
                  className="cd-btn-secondary min-h-[34px] px-2.5 rounded-lg font-bold cursor-pointer"
                >
                  취소
                </button>
              </div>
            )}

            {Object.keys(overrides).length > 0 && !confirmResetAll && (
              <button
                type="button"
                onClick={() => setConfirmResetAll(true)}
                className="text-xs font-semibold underline px-2 cursor-pointer"
                style={{ color: 'var(--text-muted)' }}
              >
                전체 초기화
              </button>
            )}
            {confirmResetAll && (
              <div className="inline-flex items-center gap-1.5 text-xs">
                <span className="font-semibold">모든 동화 수정 내용을 초기화할까요?</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetAllOverrides();
                    setConfirmResetAll(false);
                    setStatusMessage({
                      kind: 'info',
                      text: '이야기 보따리 전체 설정을 기본값으로 초기화했습니다.',
                    });
                  }}
                  className="cd-btn-primary min-h-[34px] px-2.5 rounded-lg font-bold cursor-pointer"
                >
                  전체 복원
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResetAll(false)}
                  className="cd-btn-secondary min-h-[34px] px-2.5 rounded-lg font-bold cursor-pointer"
                >
                  취소
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="cd-btn-secondary min-h-[42px] px-4 rounded-xl text-sm font-bold whitespace-nowrap cursor-pointer"
            >
              닫기
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="cd-btn-primary min-h-[42px] px-5 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>저장하기</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
