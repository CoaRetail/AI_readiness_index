import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  COMPOSE_ERROR_CODES,
  COVER_TARGET_BYTES,
  HERO_STYLE,
  HERO_TARGET_BYTES,
  VISUAL_CANON_VERSION,
  VISUAL_SIZE,
  chooseLineBreak,
  composeInsightsCover,
  composeInsightsHero,
  fitHeadline,
  legalBreakPoints,
  listCoverMissingWarnings,
  loadSharp,
  normalizeHeadline,
  resolveHeroFonts,
  resolveHiraginoFont,
} from '../lib/insights-visual-compose.mjs';
import { PROTECTED_ABIS_SLUGS } from '../lib/prepublish-editorial-gate.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

let sharp = null;
try { sharp = await loadSharp(); } catch { sharp = null; }
let fonts = null;
try { fonts = resolveHeroFonts(); } catch { fonts = null; }
const renderSkip = !sharp ? 'sharp not available on this host' : (!fonts ? 'Hiragino Kaku Gothic not available on this host' : false);

const W = VISUAL_SIZE.width;
const H = VISUAL_SIZE.height;
const MAX_WIDTH = W - Math.round(W * HERO_STYLE.headline.sideMarginRatio) * 2;
// Simple deterministic estimator for pure layout tests: full-width 1em, ASCII 0.55em.
const estimate = (text, px) => [...text].reduce((sum, ch) => sum + (/[ -~]/.test(ch) ? 0.55 : 1), 0) * px;

async function syntheticOriginal(dir, { noise = false } = {}) {
  const file = path.join(dir, noise ? 'original-noise.png' : 'original-1.png');
  const svg = Buffer.from('<svg width="' + W + '" height="' + H + '" xmlns="http://www.w3.org/2000/svg"><defs>'
    + '<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c3354"/><stop offset="1" stop-color="#050b18"/></linearGradient>'
    + '<radialGradient id="glow"><stop offset="0" stop-color="#7fe7ff" stop-opacity="0.9"/><stop offset="1" stop-color="#7fe7ff" stop-opacity="0"/></radialGradient></defs>'
    + '<rect width="100%" height="100%" fill="url(#bg)"/><circle cx="836" cy="420" r="260" fill="url(#glow)"/>'
    + '<rect x="726" y="360" width="220" height="140" rx="6" fill="#d9cdb4"/></svg>');
  let image = sharp(svg).resize(W, H);
  if (noise) {
    const grain = await sharp({ create: { width: W, height: H, channels: 3, noise: { type: 'gaussian', mean: 128, sigma: 90 } } }).png().toBuffer();
    image = sharp(await image.png().toBuffer()).composite([{ input: grain, blend: 'overlay' }]);
  }
  await image.png().toFile(file);
  return file;
}

function tmpDir() { return fs.mkdtempSync(path.join(os.tmpdir(), 'ari-visual-compose-')); }

test('canon version and hero standard match the approved v0.4 spec', () => {
  assert.equal(VISUAL_CANON_VERSION, '0.4');
  assert.deepEqual(VISUAL_SIZE, { width: 1672, height: 941 });
  assert.equal(HERO_STYLE.brand.text, 'Agent Readiness Insights');
  assert.equal(HERO_STYLE.brand.px, 46);
  assert.equal(HERO_STYLE.brand.weight, 'W6');
  assert.equal(HERO_STYLE.brand.color, '#e8f3ff');
  assert.deepEqual({ ...HERO_STYLE.accent }, { color: '#3fd0ff', width: 78, height: 7, gap: 28 });
  assert.equal(HERO_STYLE.headline.px, 80);
  assert.equal(HERO_STYLE.headline.weight, 'W7');
  assert.equal(HERO_STYLE.headline.lineHeight, 1.35);
  assert.equal(HERO_STYLE.headline.maxLines, 2);
  assert.equal(HERO_STYLE.headline.sideMarginRatio, 0.065);
  assert.equal(HERO_STYLE.headline.bottomMarginRatio, 0.09);
  assert.ok(HERO_STYLE.headline.minPx >= 68);
  assert.equal(HERO_STYLE.bottomGradient.color, '#07132a');
  assert.deepEqual(HERO_STYLE.bottomGradient.stops.map((s) => [...s]), [[0.47, 0], [0.58, 0.30], [0.68, 0.66], [0.80, 0.82], [1, 0.88]]);
  assert.equal(COVER_TARGET_BYTES, 200 * 1024);
  assert.equal(HERO_TARGET_BYTES, 200 * 1024);
});

test('headline policy rejects article placeholders, sales copy and more than 2 lines', () => {
  assert.deepEqual(normalizeHeadline(['Cloudflare、ページに関する情報を', '検索・AIサービスと共有']), { ok: true, lines: ['Cloudflare、ページに関する情報を', '検索・AIサービスと共有'] });
  assert.equal(normalizeHeadline('article').ok, false);
  assert.equal(normalizeHeadline('  Article ').reason, 'placeholder_article');
  assert.equal(normalizeHeadline('').ok, false);
  assert.equal(normalizeHeadline('今すぐ対策を').reason, 'sales_or_urgency_copy');
  assert.equal(normalizeHeadline('一行目\n二行目\n三行目').reason, 'too_many_lines');
});

test('Japanese line breaking follows kinsoku and keeps Latin words whole', () => {
  const points = legalBreakPoints('Cloudflare、ページ').map((p) => p.index);
  const chars = [...'Cloudflare、ページ'];
  for (const index of points) {
    assert.notEqual(chars[index], '、', 'no line may start with 、');
    assert.notEqual(chars[index], 'ー', 'no line may start with ー');
    assert.ok(!(/[A-Za-z]/.test(chars[index - 1]) && /[A-Za-z]/.test(chars[index])), 'no split inside a Latin word');
  }
  const lines = chooseLineBreak('Cloudflare、ページに関する情報を検索・AIサービスと共有', { widthOf: (t) => estimate(t, 80), maxWidth: MAX_WIDTH });
  assert.equal(lines.length, 2);
  assert.ok(lines.every((line) => estimate(line, 80) <= MAX_WIDTH));
  assert.ok(!/^[、。・ー]/.test(lines[1]));
});

test('fit logic steps down within the floor and never exceeds the width', () => {
  const fits = fitHeadline(['短い見出し'], { estimate, maxWidth: MAX_WIDTH });
  assert.deepEqual({ ok: fits.ok, px: fits.px }, { ok: true, px: 80 });
  // 19 full-width characters per line: too wide at 80px (1520 > 1454) but fits at 76px (1444).
  const wide = fitHeadline(['あいうえおかきくけこさしすせそたちつて', '短い二行目'], { estimate, maxWidth: MAX_WIDTH });
  assert.equal(wide.ok, true);
  assert.ok(wide.px < 80 && wide.px >= HERO_STYLE.headline.minPx);
  assert.ok(wide.lines.every((line) => estimate(line, wide.px) <= MAX_WIDTH));
  const tooLong = fitHeadline(['あいうえおかきくけこさしすせそたちつてとなにぬねの', '二行目'], { estimate, maxWidth: MAX_WIDTH });
  assert.deepEqual(tooLong, { ok: false, reason: COMPOSE_ERROR_CODES.HEADLINE_NEEDS_SHORTENING });
  const longSingle = fitHeadline(['あ'.repeat(60)], { estimate, maxWidth: MAX_WIDTH });
  assert.equal(longSingle.ok, false);
});

test('Hiragino font resolution uses known names, an override folder, and reports missing fonts', () => {
  const fake = new Set(['/custom/fonts/HiraginoSans-W7.ttc', '/System/Library/Fonts/ヒラギノ角ゴシック W6.ttc']);
  const existsSync = (p) => fake.has(p);
  assert.equal(resolveHiraginoFont('W7', { existsSync, env: { ARI_HIRAGINO_FONT_DIR: '/custom/fonts' } }).path, '/custom/fonts/HiraginoSans-W7.ttc');
  const w6 = resolveHiraginoFont('W6', { existsSync, env: {} });
  assert.equal(w6.pango, 'Hiragino Sans W6');
  assert.equal(resolveHiraginoFont('W7', { existsSync: () => false, env: {} }), null);
  assert.throws(() => resolveHeroFonts({ existsSync: () => false, env: {} }), (error) => error.code === COMPOSE_ERROR_CODES.FONT_MISSING);
});

test('COVER_MISSING warnings are non-blocking and only list slugs without cover.webp', () => {
  const root = tmpDir();
  fs.mkdirSync(path.join(root, 'assets/insights/has-cover'), { recursive: true });
  fs.writeFileSync(path.join(root, 'assets/insights/has-cover/cover.webp'), 'x');
  const warnings = listCoverMissingWarnings(['has-cover', 'no-cover', 'no-cover'], { root });
  assert.deepEqual(warnings, [{ code: 'COVER_MISSING', slug: 'no-cover', severity: 'warning', blocking: false }]);
  fs.rmSync(root, { recursive: true, force: true });
});

test('one original produces hero.webp and cover.webp at 1672x941 WebP within targets', { skip: renderSkip }, async () => {
  const dir = tmpDir();
  const original = await syntheticOriginal(dir);
  const heroOutput = path.join(dir, 'assets/insights/sample/hero.webp');
  const coverOutput = path.join(dir, 'assets/insights/sample/cover.webp');
  const hero = await composeInsightsHero({ originalPath: original, heroOutput, headline: ['Cloudflare、ページに関する情報を', '検索・AIサービスと共有'] });
  const cover = await composeInsightsCover({ originalPath: original, coverOutput });
  for (const file of [heroOutput, coverOutput]) {
    const meta = await sharp(file).metadata();
    assert.equal(meta.format, 'webp');
    assert.equal(meta.width, 1672);
    assert.equal(meta.height, 941);
  }
  assert.ok(cover.bytes <= COVER_TARGET_BYTES && cover.overTarget === false, 'cover within 200KB');
  assert.ok(hero.bytes <= HERO_TARGET_BYTES, 'hero within 200KB');
  assert.equal(fs.statSync(coverOutput).size, cover.bytes);
  assert.deepEqual(fs.readdirSync(path.dirname(heroOutput)).sort(), ['cover.webp', 'hero.webp'], 'no temporary files left');
  // Headline geometry: 80px, 2 lines, inside the margins, bottom margin 9%.
  assert.equal(hero.headline.px, 80);
  assert.equal(hero.headline.lines.length, 2);
  assert.equal(hero.headline.left, Math.round(W * 0.065));
  assert.ok(hero.headline.left + hero.headline.width <= W - hero.headline.left);
  assert.equal(hero.headline.bottomMargin, Math.round(H * 0.09));
  assert.equal(hero.brand.px, 46);
  // Text is really drawn on hero and absent from cover: compare bright pixels in the headline box.
  const box = { left: hero.headline.left, top: hero.headline.top, width: hero.headline.width, height: hero.headline.height };
  const bright = async (file) => {
    const { data } = await sharp(file).extract(box).greyscale().raw().toBuffer({ resolveWithObject: true });
    let n = 0; for (const v of data) if (v > 235) n += 1; return n / data.length;
  };
  const heroBright = await bright(heroOutput);
  const coverBright = await bright(coverOutput);
  assert.ok(heroBright > 0.05, 'Japanese headline renders visible glyphs (' + heroBright + ')');
  assert.ok(coverBright < 0.01, 'cover has no text (' + coverBright + ')');
  fs.rmSync(dir, { recursive: true, force: true });
});

test('a single-string headline is broken into at most 2 lines without clipping', { skip: renderSkip }, async () => {
  const dir = tmpDir();
  const original = await syntheticOriginal(dir);
  const hero = await composeInsightsHero({ originalPath: original, heroOutput: path.join(dir, 'hero.webp'), headline: 'Cloudflare、ページに関する情報を検索・AIサービスと共有' });
  assert.ok(hero.headline.lines.length <= 2);
  assert.ok(hero.headline.px >= HERO_STYLE.headline.minPx);
  assert.ok(hero.headline.left + hero.headline.width <= W - hero.headline.left);
  assert.ok(hero.headline.top >= Math.round(H * HERO_STYLE.headline.minTopRatio));
  assert.ok(hero.headline.lines.every((line) => !/^[、。・ー]/.test(line)));
  fs.rmSync(dir, { recursive: true, force: true });
});

test('an over-long headline is flagged for shortening and writes no hero', { skip: renderSkip }, async () => {
  const dir = tmpDir();
  const original = await syntheticOriginal(dir);
  const heroOutput = path.join(dir, 'hero.webp');
  await assert.rejects(
    composeInsightsHero({ originalPath: original, heroOutput, headline: 'Cloudflare、ページの存在や読み込み状態や変更の有無と関心度を検索・AIサービスと共有する方針を発表' }),
    (error) => error.code === COMPOSE_ERROR_CODES.HEADLINE_NEEDS_SHORTENING,
  );
  assert.equal(fs.existsSync(heroOutput), false);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('a heavy-grain original reports the cover byte target instead of failing', { skip: renderSkip }, async () => {
  const dir = tmpDir();
  const original = await syntheticOriginal(dir, { noise: true });
  const cover = await composeInsightsCover({ originalPath: original, coverOutput: path.join(dir, 'cover.webp') });
  assert.equal(cover.ok, true);
  assert.equal(typeof cover.overTarget, 'boolean');
  assert.equal(cover.overTarget, cover.bytes > COVER_TARGET_BYTES);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('an invalid original fails the cover with a clear code', { skip: !sharp && 'sharp not available on this host' }, async () => {
  const dir = tmpDir();
  await assert.rejects(
    composeInsightsCover({ originalPath: path.join(dir, 'missing.png'), coverOutput: path.join(dir, 'cover.webp') }),
    (error) => error.code === COMPOSE_ERROR_CODES.ORIGINAL_INVALID,
  );
  assert.equal(fs.existsSync(path.join(dir, 'cover.webp')), false);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('tmvu-05 reports COVER_MISSING as a warning without changing the exit code', () => {
  const schedule = JSON.parse(fs.readFileSync(path.join(repoRoot, 'insights/_scheduled/schedule.json'), 'utf8'));
  const entry = schedule.articles.find((a) => a.status === 'scheduled'
    && !fs.existsSync(path.join(repoRoot, 'assets/insights', a.slug, 'cover.webp')));
  if (!entry) return;
  const run = spawnSync(process.execPath, ['scripts/tmvu-05-validate.mjs', '--slug', entry.slug, '--json'], { cwd: repoRoot, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const out = JSON.parse(run.stdout);
  assert.ok(out.warnings.some((w) => w.code === 'COVER_MISSING' && w.slug === entry.slug && w.blocking === false));
  const blockedNonAbis = out.results.some((r) => r.status === 'BLOCKED' && !PROTECTED_ABIS_SLUGS.has(r.slug));
  assert.equal(run.status, blockedNonAbis ? 1 : 0, 'exit code depends only on the editorial gate');
  const source = fs.readFileSync(path.join(repoRoot, 'scripts/tmvu-05-validate.mjs'), 'utf8');
  const warningBlock = source.slice(source.indexOf('const warnings ='), source.indexOf('if (jsonOut)'));
  assert.doesNotMatch(warningBlock, /exitCode/);
});
