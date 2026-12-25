/**
 * Structural WebP validation for Insights article covers (no native decode).
 * Verifies RIFF envelope, chunk boundaries, VP8 / VP8L / VP8X headers, and pixel dimensions.
 *
 * Limits (documented for operators):
 * - Does not decompress VP8/VP8L bitstreams (no pixel decode).
 * - Does not validate animation (ANIM/ANMF) or exotic ICC/EXIF payloads beyond chunk bounds.
 * - No dependency on sharp/libwebp; corrupt bitstreams that keep a valid header may pass.
 */

export const INSIGHT_COVER_WIDTH = 1672;
export const INSIGHT_COVER_HEIGHT = 941;

function u32le(buf, off) {
  return buf.readUInt32LE(off);
}

function parseVp8LossyDimensions(buf, start, size) {
  if (size < 10) return null;
  if ((buf[start] & 1) !== 0) return null;
  const p = start + 3;
  if (p + 7 > start + size) return null;
  if (buf[p] !== 0x9d || buf[p + 1] !== 0x01 || buf[p + 2] !== 0x2a) return null;
  const width = ((buf[p + 4] << 8) | buf[p + 3]) & 0x3fff;
  const height = ((buf[p + 6] << 8) | buf[p + 5]) & 0x3fff;
  if (width < 1 || height < 1) return null;
  return { width, height };
}

function parseVp8LosslessDimensions(buf, start, size) {
  if (size < 5) return null;
  if ((buf[start] & 0x3f) !== 0x2f) return null;
  const width = 1 + (((buf[start + 2] & 0x3f) << 8) | buf[start + 1]);
  const height = 1 + (((buf[start + 4] & 0x0f) << 10) | (buf[start + 3] << 2) | (buf[start + 2] >> 6));
  if (width < 1 || height < 1) return null;
  return { width, height };
}

function parseVp8xCanvas(buf, start, size) {
  if (size < 10) return null;
  const width = 1 + (buf[start + 4] | (buf[start + 5] << 8) | (buf[start + 6] << 16));
  const height = 1 + (buf[start + 7] | (buf[start + 8] << 8) | (buf[start + 9] << 16));
  if (width < 1 || height < 1) return null;
  return { width, height, flags: buf[start] };
}

/**
 * @param {Buffer} buf
 * @returns {{ ok: true, width: number, height: number, codec: 'VP8'|'VP8L', vp8x?: boolean } | { ok: false, reason: string, detail?: unknown }}
 */
export function analyzeWebpBuffer(buf) {
  if (!buf || buf.length < 16) return { ok: false, reason: 'too-short' };
  if (buf.toString('ascii', 0, 4) !== 'RIFF') return { ok: false, reason: 'bad-riff-magic' };
  const riffPayload = u32le(buf, 4);
  const fileSize = riffPayload + 8;
  if (fileSize !== buf.length) {
    return { ok: false, reason: 'riff-size-mismatch', detail: { declared: fileSize, actual: buf.length } };
  }
  if (buf.toString('ascii', 8, 12) !== 'WEBP') return { ok: false, reason: 'bad-webp-magic' };

  let offset = 12;
  let vp8x = null;
  /** @type {{ tag: string, dataStart: number, chunkSize: number } | null} */
  let image = null;

  while (offset + 8 <= buf.length) {
    const tag = buf.toString('ascii', offset, offset + 4);
    const chunkSize = u32le(buf, offset + 4);
    const dataStart = offset + 8;
    if (chunkSize > buf.length - dataStart) {
      return { ok: false, reason: 'chunk-truncated', detail: { tag, chunkSize } };
    }
    const padded = chunkSize + (chunkSize & 1);
    const next = dataStart + padded;
    if (next > fileSize) return { ok: false, reason: 'chunk-overflow', detail: { tag } };

    if (tag === 'VP8X') {
      vp8x = parseVp8xCanvas(buf, dataStart, chunkSize);
      if (!vp8x) return { ok: false, reason: 'vp8x-invalid' };
    }
    if (tag === 'VP8 ' || tag === 'VP8L') {
      image = { tag, dataStart, chunkSize };
    }

    offset = next;
  }

  if (offset !== fileSize) {
    return { ok: false, reason: 'chunk-boundary-gap', detail: { offset, fileSize } };
  }
  if (!image) return { ok: false, reason: 'missing-vp8-chunk' };

  const dims =
    image.tag === 'VP8 '
      ? parseVp8LossyDimensions(buf, image.dataStart, image.chunkSize)
      : parseVp8LosslessDimensions(buf, image.dataStart, image.chunkSize);
  if (!dims) return { ok: false, reason: 'image-header-invalid', detail: { codec: image.tag } };

  if (vp8x && (vp8x.width !== dims.width || vp8x.height !== dims.height)) {
    return {
      ok: false,
      reason: 'vp8x-dimension-mismatch',
      detail: { vp8x, image: dims },
    };
  }

  if (dims.width > 16383 || dims.height > 16383) {
    return { ok: false, reason: 'dimension-out-of-range', detail: dims };
  }

  return {
    ok: true,
    width: dims.width,
    height: dims.height,
    codec: image.tag === 'VP8 ' ? 'VP8' : 'VP8L',
    vp8x: Boolean(vp8x),
  };
}

/**
 * @param {Buffer} buf
 */
export function isValidInsightCoverWebpBuffer(buf) {
  const analysis = analyzeWebpBuffer(buf);
  if (!analysis.ok) return false;
  return (
    analysis.width === INSIGHT_COVER_WIDTH &&
    analysis.height === INSIGHT_COVER_HEIGHT
  );
}