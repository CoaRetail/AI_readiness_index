/**
 * ARI Insights Visual Canon v0.4 "Cinematic Editorial Edition" compositor.
 *
 * One text-free cinematic original per article produces two images:
 *   - cover.webp: website use, no text (optional; a failure never blocks hero or publish)
 *   - hero.webp:  SNS / OGP / Buffer use, deep-navy gradient + brand + Japanese headline (required)
 *
 * Uses sharp (resolved from the project, else from the Mac WebP tool next to
 * convert-webp.mjs) and Hiragino Kaku Gothic via sharp's Pango text renderer.
 * No new dependencies. Pillow, GenerateImage, ffmpeg drawtext and bare cwebp
 * are not substitutes.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { INSIGHTS_HERO_CONVERT_WEBP } from './insights-hero-toolchain.mjs';

export const VISUAL_CANON_VERSION = '0.4';
export const VISUAL_SIZE = Object.freeze({ width: 1672, height: 941 });
export const COVER_TARGET_BYTES = 200 * 1024;
export const HERO_TARGET_BYTES = 200 * 1024;

export const HERO_STYLE = Object.freeze({
  brand: Object.freeze({
    text: 'Agent Readiness Insights',
    weight: 'W6',
    px: 46,
    color: '#e8f3ff',
    letterSpacing: 1200,
    left: 96,
    top: 72,
  }),
  accent: Object.freeze({ color: '#3fd0ff', width: 78, height: 7, gap: 28 }),
  headline: Object.freeze({
    weight: 'W7',
    px: 80,
    minPx: 68,
    stepPx: 2,
    color: '#ffffff',
    lineHeight: 1.35,
    maxLines: 2,
    sideMarginRatio: 0.065,
    bottomMarginRatio: 0.09,
    // The headline block must stay in the lower half of the frame.
    minTopRatio: 0.5,
  }),
  bottomGradient: Object.freeze({
    color: '#07132a',
    stops: Object.freeze([[0.47, 0], [0.58, 0.30], [0.68, 0.66], [0.80, 0.82], [1, 0.88]]),
  }),
  topGradient: Object.freeze({
    color: '#06122b',
    stops: Object.freeze([[0, 0.55], [0.24, 0]]),
  }),
});

export const COMPOSE_ERROR_CODES = Object.freeze({
  SHARP_UNAVAILABLE: 'INSIGHTS_SHARP_UNAVAILABLE',
  FONT_MISSING: 'INSIGHTS_HIRAGINO_FONT_MISSING',
  HEADLINE_INVALID: 'HERO_HEADLINE_INVALID',
  HEADLINE_NEEDS_SHORTENING: 'HERO_HEADLINE_NEEDS_SHORTENING',
  ORIGINAL_INVALID: 'VISUAL_ORIGINAL_INVALID',
});

export const SHARP_FALLBACK_MODULE = path.join(path.dirname(INSIGHTS_HERO_CONVERT_WEBP), 'node_modules/sharp/dist/index.mjs');

function composeError(code, message) {
  const error = new Error(code + ': ' + message);
  error.code = code;
  return error;
}

let cachedSharp = null;
export async function loadSharp({ candidates = ['sharp', SHARP_FALLBACK_MODULE], useCache = true } = {}) {
  if (useCache && cachedSharp) return cachedSharp;
  for (const candidate of candidates) {
    try {
      const isPath = path.isAbsolute(candidate);
      if (isPath && !fs.existsSync(candidate)) continue;
      const mod = await import(isPath ? pathToFileURL(candidate).href : candidate);
      const sharp = mod.default || mod;
      if (typeof sharp === 'function') {
        if (useCache) cachedSharp = sharp;
        return sharp;
      }
    } catch { /* try the next candidate */ }
  }
  throw composeError(COMPOSE_ERROR_CODES.SHARP_UNAVAILABLE, 'sharp was not found in the project or at ' + SHARP_FALLBACK_MODULE);
}

export const HIRAGINO_FONT_DIRS = Object.freeze([
  '/System/Library/Fonts',
  '/System/Library/Fonts/Supplemental',
  '/Library/Fonts',
  path.join(os.homedir(), 'Library/Fonts'),
]);

const HIRAGINO_FILES = Object.freeze({
  W6: [
    ['ヒラギノ角ゴシック W6.ttc', 'Hiragino Sans'],
    ['HiraginoSans-W6.ttc', 'Hiragino Sans'],
    ['Hiragino Sans W6.ttc', 'Hiragino Sans'],
    ['ヒラギノ角ゴ ProN W6.otf', 'Hiragino Kaku Gothic ProN'],
    ['HiraKakuProN-W6.otf', 'Hiragino Kaku Gothic ProN'],
  ],
  W7: [
    ['ヒラギノ角ゴシック W7.ttc', 'Hiragino Sans'],
    ['HiraginoSans-W7.ttc', 'Hiragino Sans'],
    ['Hiragino Sans W7.ttc', 'Hiragino Sans'],
    ['ヒラギノ角ゴ StdN W8.otf', 'Hiragino Kaku Gothic StdN'],
    ['ヒラギノ角ゴ ProN W6.otf', 'Hiragino Kaku Gothic ProN'],
  ],
});

/** Finds a Hiragino Kaku Gothic file for a weight, trying known names and folders. */
export function resolveHiraginoFont(weight, { dirs = HIRAGINO_FONT_DIRS, existsSync = fs.existsSync, env = process.env } = {}) {
  const searchDirs = [env.ARI_HIRAGINO_FONT_DIR, ...dirs].filter(Boolean);
  for (const dir of searchDirs) {
    for (const [file, family] of HIRAGINO_FILES[weight] || []) {
      const fontPath = path.join(dir, file);
      if (existsSync(fontPath)) {
        const style = /W\d/.exec(file)?.[0] || weight;
        return { path: fontPath, family, weight: style, pango: family + (family === 'Hiragino Sans' ? ' ' + style : '') };
      }
    }
  }
  return null;
}

export function resolveHeroFonts(options = {}) {
  const brand = resolveHiraginoFont(HERO_STYLE.brand.weight, options);
  const headline = resolveHiraginoFont(HERO_STYLE.headline.weight, options);
  if (!brand || !headline) {
    throw composeError(COMPOSE_ERROR_CODES.FONT_MISSING, 'Hiragino Kaku Gothic ' + [!brand && 'W6', !headline && 'W7'].filter(Boolean).join(', ') + ' not found');
  }
  return { brand, headline };
}

// --- Headline policy and Japanese line breaking ---------------------------

const SALES_OR_URGENCY = /今すぐ|今だけ|限定|急げ|お見逃し|必見|衝撃|驚愕|最強|完全攻略|激変|無料で|申し込み|お問い合わせ/;

/** Accepts a string (\n separates lines) or an array of lines. */
export function normalizeHeadline(input) {
  const raw = Array.isArray(input) ? input.map((part) => String(part ?? '')) : String(input ?? '').split(/\r?\n/);
  const lines = raw.map((line) => line.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const joined = lines.join('');
  if (!joined) return { ok: false, reason: 'empty' };
  if (/^article$/i.test(joined.trim())) return { ok: false, reason: 'placeholder_article' };
  if (SALES_OR_URGENCY.test(joined)) return { ok: false, reason: 'sales_or_urgency_copy' };
  if (lines.length > HERO_STYLE.headline.maxLines) return { ok: false, reason: 'too_many_lines' };
  return { ok: true, lines };
}

const NO_LINE_START = new Set([...'、。，．,.・：:；;？?！!ー－―〜～）)」』】〕〉》］]｝}’”ぁぃぅぇぉっゃゅょゎゕゖァィゥェォッャュョヮヵヶ々ゝゞヽヾ…‥％%']);
const NO_LINE_END = new Set([...'（(「『【〔〈《［[｛{‘“']);
const PUNCTUATION_BREAK_AFTER = new Set([...'、。，,：:']);
const PARTICLE_BREAK_AFTER = new Set([...'をはがでへともにの']);

function charClass(ch) {
  if (/[A-Za-z0-9]/.test(ch)) return 'A';
  if (/[\u3041-\u309f]/.test(ch)) return 'H';
  if (/[\u30a0-\u30ff\uff66-\uff9f]/.test(ch)) return 'K';
  if (/[\u4e00-\u9fff\u3400-\u4dbf々〆]/.test(ch)) return 'C';
  if (/\s/.test(ch)) return 'S';
  return 'P';
}

/**
 * Legal places to break a Japanese line (kinsoku shori, no split inside Latin
 * words), each with a score adjustment: phrase boundaries (punctuation, a
 * particle before a new word) are preferred; breaks inside a kanji, katakana or
 * hiragana run are penalised so words are not split.
 */
export function legalBreakPoints(text) {
  const chars = [...text];
  const points = [];
  for (let i = 1; i < chars.length; i += 1) {
    const before = chars[i - 1];
    const after = chars[i];
    if (NO_LINE_START.has(after) || NO_LINE_END.has(before)) continue;
    const cb = charClass(before);
    const ca = charClass(after);
    if (cb === 'A' && ca === 'A') continue;
    let bonus = 0;
    if (PUNCTUATION_BREAK_AFTER.has(before) || cb === 'S') bonus = 0.15;
    else if (PARTICLE_BREAK_AFTER.has(before) && ca !== 'H') bonus = 0.12;
    else if (cb === ca && (cb === 'C' || cb === 'K' || cb === 'H')) bonus = -0.2;
    else if (cb !== ca) bonus = 0.03;
    points.push({ index: i, bonus });
  }
  return points;
}

/** Picks the best 1- or 2-line break for text, or null when nothing fits. widthOf is sync. */
export function chooseLineBreak(text, { widthOf, maxWidth }) {
  if (widthOf(text) <= maxWidth) return [text];
  const chars = [...text];
  let best = null;
  for (const point of legalBreakPoints(text)) {
    const first = chars.slice(0, point.index).join('').trimEnd();
    const second = chars.slice(point.index).join('').trimStart();
    if (!first || !second) continue;
    const widest = Math.max(widthOf(first), widthOf(second));
    if (widest > maxWidth) continue;
    const score = widest / maxWidth - point.bonus;
    if (!best || score < best.score) best = { score, lines: [first, second] };
  }
  return best ? best.lines : null;
}

/**
 * Chooses font size and lines. Steps down from px to minPx; never returns a
 * layout whose estimated line width exceeds maxWidth.
 * estimate(text, px) returns a width in pixels.
 */
export function fitHeadline(lines, {
  estimate,
  maxWidth,
  px = HERO_STYLE.headline.px,
  minPx = HERO_STYLE.headline.minPx,
  stepPx = HERO_STYLE.headline.stepPx,
  maxLines = HERO_STYLE.headline.maxLines,
} = {}) {
  for (let size = px; size >= minPx; size -= stepPx) {
    const widthOf = (text) => estimate(text, size);
    let chosen;
    if (lines.length > 1) chosen = lines.every((line) => widthOf(line) <= maxWidth) ? lines : null;
    else chosen = chooseLineBreak(lines[0], { widthOf, maxWidth });
    if (chosen && chosen.length <= maxLines) return { ok: true, px: size, lines: chosen };
  }
  return { ok: false, reason: COMPOSE_ERROR_CODES.HEADLINE_NEEDS_SHORTENING };
}

// --- Rendering ----------------------------------------------------------------

const escapeMarkup = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function renderText(sharp, markup, font, size, width = 3000) {
  const raw = await sharp({ text: { text: markup, fontfile: font.path, font: font.pango + ' ' + size, width, rgba: true, dpi: 72 } }).png().toBuffer();
  const trimmed = await sharp(raw).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 }).png().toBuffer({ resolveWithObject: true });
  return { buffer: trimmed.data, width: trimmed.info.width, height: trimmed.info.height };
}

/** Width estimator built from per-character advance measured once at 100px. */
export async function createWidthEstimator(sharp, font, text) {
  const ref = 100;
  const pad = 'あ';
  const base = (await renderText(sharp, escapeMarkup(pad + pad), font, ref)).width;
  const widths = new Map();
  for (const ch of new Set([...text])) {
    const w = (await renderText(sharp, escapeMarkup(pad + ch + pad), font, ref)).width;
    widths.set(ch, Math.max(0, w - base));
  }
  return (value, px) => [...value].reduce((sum, ch) => sum + (widths.get(ch) ?? ref), 0) * (px / ref);
}

function gradientSvg(width, height) {
  const stops = (spec) => spec.stops.map(([offset, opacity]) => '<stop offset="' + offset + '" stop-color="' + spec.color + '" stop-opacity="' + opacity + '"/>').join('');
  return Buffer.from('<svg width="' + width + '" height="' + height + '" xmlns="http://www.w3.org/2000/svg"><defs>'
    + '<linearGradient id="top" x1="0" y1="0" x2="0" y2="1">' + stops(HERO_STYLE.topGradient) + '</linearGradient>'
    + '<linearGradient id="bot" x1="0" y1="0" x2="0" y2="1">' + stops(HERO_STYLE.bottomGradient) + '</linearGradient>'
    + '</defs><rect width="' + width + '" height="' + height + '" fill="url(#top)"/><rect width="' + width + '" height="' + height + '" fill="url(#bot)"/></svg>');
}

function accentSvg(width, height, y) {
  const a = HERO_STYLE.accent;
  return Buffer.from('<svg width="' + width + '" height="' + height + '" xmlns="http://www.w3.org/2000/svg"><rect x="' + HERO_STYLE.brand.left + '" y="' + y + '" width="' + a.width + '" height="' + a.height + '" rx="' + a.height / 2 + '" fill="' + a.color + '"/></svg>');
}

async function prepareBase(sharp, originalPath) {
  if (!originalPath || !fs.existsSync(originalPath)) throw composeError(COMPOSE_ERROR_CODES.ORIGINAL_INVALID, 'original image not found');
  const { width, height } = VISUAL_SIZE;
  try {
    return await sharp(originalPath).resize(width, height, { fit: 'cover', position: 'centre' }).toColourspace('srgb').removeAlpha().png().toBuffer();
  } catch (error) {
    throw composeError(COMPOSE_ERROR_CODES.ORIGINAL_INVALID, error.message);
  }
}

async function encodeWebp(sharp, pipelineFactory, { targetBytes, startQuality, minQuality, step }) {
  let quality = startQuality;
  let buffer;
  for (; quality >= minQuality; quality -= step) {
    buffer = await pipelineFactory().webp({ quality, effort: 6 }).toBuffer();
    if (buffer.length <= targetBytes) return { buffer, quality, overTarget: false };
  }
  return { buffer, quality: quality + step, overTarget: true };
}

function writeAtomic(file, buffer) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.tmp-' + process.pid;
  fs.writeFileSync(tmp, buffer);
  fs.renameSync(tmp, file);
}

/** cover.webp: text-free 1672x941 WebP from the original. Target <= 200KB (not a hard limit). */
export async function composeInsightsCover({ originalPath, coverOutput, sharp = null, targetBytes = COVER_TARGET_BYTES } = {}) {
  const lib = sharp || await loadSharp();
  const base = await prepareBase(lib, originalPath);
  const encoded = await encodeWebp(lib, () => lib(base), { targetBytes, startQuality: 82, minQuality: 50, step: 4 });
  writeAtomic(coverOutput, encoded.buffer);
  return { ok: true, path: coverOutput, bytes: encoded.buffer.length, quality: encoded.quality, overTarget: encoded.overTarget, ...VISUAL_SIZE };
}

/** hero.webp: original + gradients + brand + Japanese headline (max 2 lines, never clipped). */
export async function composeInsightsHero({ originalPath, heroOutput, headline, sharp = null, fonts = null, targetBytes = HERO_TARGET_BYTES } = {}) {
  const normalized = normalizeHeadline(headline);
  if (!normalized.ok) throw composeError(COMPOSE_ERROR_CODES.HEADLINE_INVALID, normalized.reason);
  const lib = sharp || await loadSharp();
  const resolvedFonts = fonts || resolveHeroFonts();
  const { width: W, height: H } = VISUAL_SIZE;
  const h = HERO_STYLE.headline;
  const side = Math.round(W * h.sideMarginRatio);
  const bottom = Math.round(H * h.bottomMarginRatio);
  const maxWidth = W - side * 2;
  const maxBlockHeight = H - bottom - Math.round(H * h.minTopRatio);

  const estimate = await createWidthEstimator(lib, resolvedFonts.headline, normalized.lines.join(''));
  let fit = fitHeadline(normalized.lines, { estimate, maxWidth });
  let block = null;
  // Verify the real rendering; step down further if the estimate was optimistic.
  while (fit.ok) {
    const markup = '<span foreground="' + h.color + '" line_height="' + h.lineHeight + '">' + fit.lines.map(escapeMarkup).join('\n') + '</span>';
    const rendered = await renderText(lib, markup, resolvedFonts.headline, fit.px);
    if (rendered.width <= maxWidth && rendered.height <= maxBlockHeight) { block = rendered; break; }
    if (fit.px - h.stepPx < h.minPx) { fit = { ok: false, reason: COMPOSE_ERROR_CODES.HEADLINE_NEEDS_SHORTENING }; break; }
    fit = fitHeadline(normalized.lines, { estimate, maxWidth, px: fit.px - h.stepPx });
  }
  if (!fit.ok || !block) throw composeError(COMPOSE_ERROR_CODES.HEADLINE_NEEDS_SHORTENING, 'headline does not fit in ' + h.maxLines + ' lines at >= ' + h.minPx + 'px; shorten the copy');

  const b = HERO_STYLE.brand;
  const a = HERO_STYLE.accent;
  const brand = await renderText(lib, '<span foreground="' + b.color + '" letter_spacing="' + b.letterSpacing + '">' + escapeMarkup(b.text) + '</span>', resolvedFonts.brand, b.px);
  const accentY = Math.round(b.top + brand.height / 2 - a.height / 2);
  const headTop = H - bottom - block.height;
  const base = await prepareBase(lib, originalPath);
  const layers = [
    { input: gradientSvg(W, H) },
    { input: accentSvg(W, H, accentY) },
    { input: brand.buffer, left: b.left + a.width + a.gap, top: b.top },
    { input: block.buffer, left: side, top: headTop },
  ];
  const encoded = await encodeWebp(lib, () => lib(base).composite(layers), { targetBytes, startQuality: 84, minQuality: 60, step: 3 });
  writeAtomic(heroOutput, encoded.buffer);
  return {
    ok: true,
    path: heroOutput,
    bytes: encoded.buffer.length,
    quality: encoded.quality,
    overTarget: encoded.overTarget,
    ...VISUAL_SIZE,
    headline: { lines: fit.lines, px: fit.px, lineHeight: h.lineHeight, width: block.width, height: block.height, left: side, top: headTop, bottomMargin: H - (headTop + block.height) },
    brand: { px: b.px, width: brand.width, height: brand.height },
  };
}

// --- Production QA helper (non-blocking) ----------------------------------------

/** COVER_MISSING warnings for slugs without assets/insights/<slug>/cover.webp. Never blocking. */
export function listCoverMissingWarnings(slugs, { root, existsSync = fs.existsSync } = {}) {
  return [...new Set(slugs)].filter(Boolean)
    .filter((slug) => !existsSync(path.join(root, 'assets', 'insights', slug, 'cover.webp')))
    .map((slug) => ({ code: 'COVER_MISSING', slug, severity: 'warning', blocking: false }));
}
