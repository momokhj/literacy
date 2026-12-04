const VIDEO_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;

/**
 * Parses YouTube timestamp parameter strings like:
 * - "7" -> 7
 * - "7s" -> 7
 * - "1m30s" -> 90
 * - "1h2m3s" -> 3723
 */
export function parseYouTubeTimestamp(raw: string | null | undefined): number | null {
  if (!raw) return null;
  const cleaned = raw.trim().toLowerCase();
  if (!cleaned) return null;

  if (/^\d+$/.test(cleaned)) {
    const secs = Number(cleaned);
    return Number.isFinite(secs) && secs > 0 ? Math.floor(secs) : null;
  }

  const match = cleaned.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/);
  if (!match) return null;

  const hours = match[1] ? Number(match[1]) : 0;
  const minutes = match[2] ? Number(match[2]) : 0;
  const seconds = match[3] ? Number(match[3]) : 0;
  const total = hours * 3600 + minutes * 60 + seconds;
  return Number.isFinite(total) && total > 0 ? Math.floor(total) : null;
}

/**
 * Extracts a valid 11-character YouTube video ID from common YouTube URL formats:
 * - https://www.youtube.com/watch?v=VIDEO_ID
 * - https://m.youtube.com/watch?v=VIDEO_ID
 * - https://youtu.be/VIDEO_ID
 * - https://www.youtube.com/shorts/VIDEO_ID
 * - https://www.youtube.com/embed/VIDEO_ID
 * - https://www.youtube-nocookie.com/embed/VIDEO_ID
 * - Raw 11-character video ID
 */
export function extractYouTubeVideoId(rawInput: string | undefined | null): string | null {
  if (!rawInput) return null;
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  if (VIDEO_ID_REGEX.test(trimmed)) {
    return trimmed;
  }

  let candidate = trimmed;
  if (!/^https?:\/\//i.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  try {
    const parsed = new URL(candidate);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');

    if (host === 'youtu.be') {
      const seg = parsed.pathname.split('/').filter(Boolean)[0];
      return seg && VIDEO_ID_REGEX.test(seg) ? seg : null;
    }

    if (
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'music.youtube.com' ||
      host === 'youtube-nocookie.com'
    ) {
      const vParam = parsed.searchParams.get('v');
      if (vParam && VIDEO_ID_REGEX.test(vParam)) {
        return vParam;
      }

      const parts = parsed.pathname.split('/').filter(Boolean);
      if (
        parts.length >= 2 &&
        (parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live' || parts[0] === 'v')
      ) {
        const idPart = parts[1];
        return idPart && VIDEO_ID_REGEX.test(idPart) ? idPart : null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

/**
 * Extracts optional start time (in seconds) from YouTube URLs (?t=7s, &start=7, #t=1m10s).
 */
export function extractYouTubeStartSeconds(rawInput: string | undefined | null): number | null {
  if (!rawInput) return null;
  const trimmed = rawInput.trim();
  if (!trimmed || VIDEO_ID_REGEX.test(trimmed)) return null;

  let candidate = trimmed;
  if (!/^https?:\/\//i.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  try {
    const parsed = new URL(candidate);
    const fromT = parseYouTubeTimestamp(parsed.searchParams.get('t'));
    if (fromT !== null) return fromT;

    const fromStart = parseYouTubeTimestamp(parsed.searchParams.get('start'));
    if (fromStart !== null) return fromStart;

    if (parsed.hash) {
      const hashMatch = parsed.hash.match(/t=([0-9hms]+)/i);
      if (hashMatch) {
        return parseYouTubeTimestamp(hashMatch[1]);
      }
    }
  } catch {
    return null;
  }

  return null;
}

/**
 * Builds a privacy-enhanced YouTube embed URL (youtube-nocookie.com)
 * with autoplay strictly disabled and optional start time preserved.
 */
export function getYouTubeEmbedUrl(videoId: string, startSeconds?: number | null): string {
  const params = new URLSearchParams();
  if (startSeconds && startSeconds > 0) {
    params.set('start', String(Math.floor(startSeconds)));
  }
  params.set('rel', '0');
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?${params.toString()}`;
}

/**
 * Builds the canonical YouTube watch URL for fallback links and printable QR codes.
 */
export function getYouTubeWatchUrl(videoId: string, startSeconds?: number | null): string {
  const base = `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
  if (startSeconds && startSeconds > 0) {
    return `${base}&t=${Math.floor(startSeconds)}s`;
  }
  return base;
}

export interface ParsedYouTubeInput {
  isEmpty: boolean;
  valid: boolean;
  videoId: string | null;
  startSeconds: number | null;
  embedUrl: string | null;
  watchUrl: string | null;
  errorMessage: string | null;
}

export function parseYouTubeInput(rawInput: string | undefined | null): ParsedYouTubeInput {
  const trimmed = (rawInput || '').trim();
  if (!trimmed) {
    return {
      isEmpty: true,
      valid: true,
      videoId: null,
      startSeconds: null,
      embedUrl: null,
      watchUrl: null,
      errorMessage: null,
    };
  }

  const videoId = extractYouTubeVideoId(trimmed);
  if (!videoId) {
    return {
      isEmpty: false,
      valid: false,
      videoId: null,
      startSeconds: null,
      embedUrl: null,
      watchUrl: null,
      errorMessage:
        '올바른 유튜브 주소(youtube.com/watch?v=..., youtu.be/..., shorts/...)를 입력해 주세요.',
    };
  }

  const startSeconds = extractYouTubeStartSeconds(trimmed);

  return {
    isEmpty: false,
    valid: true,
    videoId,
    startSeconds,
    embedUrl: getYouTubeEmbedUrl(videoId, startSeconds),
    watchUrl: getYouTubeWatchUrl(videoId, startSeconds),
    errorMessage: null,
  };
}
