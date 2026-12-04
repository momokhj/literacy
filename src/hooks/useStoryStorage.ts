import { useCallback, useEffect, useState } from 'react';
import {
  HighlightTarget,
  LessonQuestion,
  PassageParagraph,
  VocabularyItem,
} from '../types/literacy';
import {
  DEFAULT_STORY_BUNDLE_STORE,
  StoryBundleStore,
  StoryContent,
  StoryExportPayload,
  StoryOverride,
} from '../types/story';

const STORY_BUNDLE_STORAGE_KEY = 'chadok_story_bundle_overrides_v1';

function safeLoadStoryStore(): StoryBundleStore {
  try {
    const raw = window.localStorage.getItem(STORY_BUNDLE_STORAGE_KEY);
    if (!raw) return DEFAULT_STORY_BUNDLE_STORE;
    const parsed = JSON.parse(raw) as Partial<StoryBundleStore>;
    if (!parsed || typeof parsed !== 'object' || !parsed.overrides || typeof parsed.overrides !== 'object') {
      return DEFAULT_STORY_BUNDLE_STORE;
    }
    return {
      version: 1,
      overrides: parsed.overrides,
    };
  } catch {
    return DEFAULT_STORY_BUNDLE_STORE;
  }
}

/**
 * Converts a story's paragraphs into plain multi-paragraph text for teacher editing.
 */
export function paragraphsToPlainText(paragraphs: PassageParagraph[]): string {
  return paragraphs
    .map((p) => p.sentences.map((s) => s.text).join(' '))
    .join('\n\n');
}

/**
 * Splits teacher-edited plain multi-paragraph text back into structured PassageParagraphs
 * while automatically highlighting occurrences of the story's core vocabulary words.
 */
export function plainTextToParagraphs(
  contentId: string,
  plainText: string,
  vocabWords: string[]
): PassageParagraph[] {
  const cleanedWords = vocabWords.map((w) => w.trim()).filter(Boolean);
  const rawBlocks = plainText
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  if (rawBlocks.length === 0) {
    return [
      {
        id: `${contentId}-p1`,
        kind: 'paragraph',
        sentences: [
          {
            id: `${contentId}-s1`,
            text: '',
            highlights: [],
          },
        ],
      },
    ];
  }

  let sentenceCounter = 1;
  return rawBlocks.map((block, pIdx) => {
    // Split sentences gently on ., !, ? followed by space or end
    const matches = block.match(/[^.!?]+[.!?]*/g) || [block];
    const sentenceTexts = matches.map((s) => s.trim()).filter(Boolean);
    const sentences = (sentenceTexts.length > 0 ? sentenceTexts : [block]).map((text) => {
      const highlights: HighlightTarget[] = cleanedWords
        .filter((word) => text.includes(word))
        .map((word) => ({ text: word, kind: 'vocab' }));
      const sId = `${contentId}-s${sentenceCounter}`;
      sentenceCounter += 1;
      return {
        id: sId,
        text,
        highlights,
      };
    });

    return {
      id: `${contentId}-p${pIdx + 1}`,
      kind: 'paragraph' as const,
      sentences,
    };
  });
}

/**
 * Merges a base StoryContent with any teacher overrides saved in LocalStorage.
 */
export function applyStoryOverride(
  baseStory: StoryContent,
  override?: StoryOverride
): StoryContent {
  if (!override) return baseStory;

  const vocabularyItems: VocabularyItem[] =
    override.vocabularyItems && override.vocabularyItems.length > 0
      ? override.vocabularyItems
      : baseStory.vocabularyItems;

  const coreVocabulary = vocabularyItems.map((v) => v.word).filter(Boolean);

  const paragraphs =
    typeof override.customPassageText === 'string' && override.customPassageText.trim().length > 0
      ? plainTextToParagraphs(baseStory.contentId, override.customPassageText, coreVocabulary)
      : baseStory.paragraphs;

  const validSentenceIds = new Set(paragraphs.flatMap((p) => p.sentences.map((s) => s.id)));
  const firstSentenceId = paragraphs[0]?.sentences[0]?.id || `${baseStory.contentId}-s1`;

  const rawQuestions: LessonQuestion[] =
    override.questions && override.questions.length > 0
      ? override.questions
      : baseStory.questions;

  const questions = rawQuestions.map((q) => ({
    ...q,
    evidenceSentenceId: validSentenceIds.has(q.evidenceSentenceId)
      ? q.evidenceSentenceId
      : firstSentenceId,
  }));

  return {
    ...baseStory,
    title: override.title !== undefined && override.title.trim() ? override.title.trim() : baseStory.title,
    subtitle: override.subtitle !== undefined ? override.subtitle : baseStory.subtitle,
    youtubeUrl: override.youtubeUrl !== undefined ? override.youtubeUrl.trim() : baseStory.youtubeUrl,
    videoEnabled:
      override.videoEnabled !== undefined
        ? override.videoEnabled
        : baseStory.videoEnabled ?? true,
    illustrationPath:
      override.illustrationPath !== undefined &&
      override.illustrationPath.trim() &&
      !override.illustrationPath.trim().startsWith('svg:') &&
      !override.illustrationPath.trim().startsWith('needs-image:')
        ? override.illustrationPath.trim()
        : baseStory.illustrationPath,
    illustrationAlt:
      override.illustrationAlt !== undefined && override.illustrationAlt.trim()
        ? override.illustrationAlt.trim()
        : baseStory.illustrationAlt,
    paragraphs,
    vocabularyItems,
    coreVocabulary,
    questions,
  };
}

export function useStoryStorage() {
  const [storyStore, setStoryStore] = useState<StoryBundleStore>(() => safeLoadStoryStore());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORY_BUNDLE_STORAGE_KEY, JSON.stringify(storyStore));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [storyStore]);

  const saveStoryOverride = useCallback((contentId: string, override: StoryOverride) => {
    setStoryStore((prev) => ({
      version: 1,
      overrides: {
        ...prev.overrides,
        [contentId]: {
          ...override,
          updatedAt: new Date().toISOString(),
        },
      },
    }));
  }, []);

  const resetStoryOverride = useCallback((contentId: string) => {
    setStoryStore((prev) => {
      const next = { ...prev.overrides };
      delete next[contentId];
      return {
        version: 1,
        overrides: next,
      };
    });
  }, []);

  const resetAllStoryOverrides = useCallback(() => {
    setStoryStore(DEFAULT_STORY_BUNDLE_STORE);
  }, []);

  const exportStoryOverridesJson = useCallback((): string => {
    const payload: StoryExportPayload = {
      app: 'chadok-story-bundle',
      version: 1,
      exportedAt: new Date().toISOString(),
      overrides: storyStore.overrides,
    };
    return JSON.stringify(payload, null, 2);
  }, [storyStore]);

  const importStoryOverridesJson = useCallback(
    (jsonText: string): { ok: boolean; count: number; message: string } => {
      try {
        const parsed = JSON.parse(jsonText) as Partial<StoryExportPayload>;
        if (
          !parsed ||
          typeof parsed !== 'object' ||
          parsed.app !== 'chadok-story-bundle' ||
          !parsed.overrides ||
          typeof parsed.overrides !== 'object'
        ) {
          return {
            ok: false,
            count: 0,
            message: '이야기 보따리 설정 파일 형식이 올바르지 않습니다.',
          };
        }

        const entries = Object.entries(parsed.overrides).filter(
          ([key, val]) => Boolean(key) && val && typeof val === 'object'
        );

        const nextOverrides: Record<string, StoryOverride> = {};
        for (const [key, val] of entries) {
          nextOverrides[key] = {
            ...(val as StoryOverride),
            updatedAt: (val as StoryOverride).updatedAt || new Date().toISOString(),
          };
        }

        setStoryStore({
          version: 1,
          overrides: nextOverrides,
        });

        return {
          ok: true,
          count: entries.length,
          message: `동화 설정 ${entries.length}편을 성공적으로 불러왔습니다.`,
        };
      } catch {
        return {
          ok: false,
          count: 0,
          message: 'JSON 파일을 읽을 수 없습니다. 파일이 손상되지 않았는지 확인해 주세요.',
        };
      }
    },
    []
  );

  const getMergedStory = useCallback(
    (baseStory: StoryContent): StoryContent => {
      return applyStoryOverride(baseStory, storyStore.overrides[baseStory.contentId]);
    },
    [storyStore.overrides]
  );

  return {
    storyStore,
    saveStoryOverride,
    resetStoryOverride,
    resetAllStoryOverrides,
    exportStoryOverridesJson,
    importStoryOverridesJson,
    getMergedStory,
  };
}
