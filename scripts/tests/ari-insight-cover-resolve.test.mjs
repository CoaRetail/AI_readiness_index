import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import {
  cover,
  isValidInsightCoverWebp,
  photoImg,
  resolveInsightCover,
  root,
} from '../ari-renewal/shared.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const hubSample = path.join(repoRoot, 'scripts/ari-renewal/assets/discovery-small.webp');
const hero1672 = path.join(repoRoot, 'assets/insights/ai-citations-change-daily-and-seasonally/hero.webp');

function tempAssets() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ari-cover-'));
  const assets = path.join(dir, 'assets', 'insights');
  fs.mkdirSync(assets, { recursive: true });
  return { dir, assetsRoot: path.join(dir, 'assets') };
}

function writeWebp(dir, name, bytes) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, name), bytes);
}

test('TEST 01 cover.webp present → article-cover', () => {
  const { assetsRoot } = tempAssets();
  const slug = 'fixture-article-cover';
  writeWebp(path.join(assetsRoot, 'insights', slug), 'cover.webp', fs.readFileSync(hero1672));
  const visual = resolveInsightCover(slug, 'AI Search', assetsRoot);
  assert.equal(visual.sourceType, 'article-cover');
  assert.equal(visual.src, `/assets/insights/${slug}/cover.webp`);
  assert.equal(visual.width, 1672);
});

test('TEST 02 no cover.webp → category hub fallback', () => {
  const { assetsRoot } = tempAssets();
  const visual = resolveInsightCover('popular-brands-third-party-citations', 'Business', assetsRoot);
  assert.equal(visual.sourceType, 'category-fallback');
  assert.match(visual.src, /^\/assets\/ari-hub\//);
  assert.notEqual(visual.src, '/assets/insights/popular-brands-third-party-citations/hero.webp');
});

test('TEST 03 hero.webp only → hub fallback not hero', () => {
  const { assetsRoot } = tempAssets();
  const slug = 'hero-only-fixture';
  writeWebp(path.join(assetsRoot, 'insights', slug), 'hero.webp', fs.readFileSync(hubSample));
  const visual = resolveInsightCover(slug, 'Technology', assetsRoot);
  assert.match(visual.src, /^\/assets\/ari-hub\//);
  assert.doesNotMatch(visual.src, /hero\.webp/);
});

test('TEST 04 cover and hero coexist → web uses cover path only', () => {
  const { assetsRoot } = tempAssets();
  const slug = 'dual-asset-fixture';
  const dir = path.join(assetsRoot, 'insights', slug);
  const bytes = fs.readFileSync(hero1672);
  writeWebp(dir, 'cover.webp', bytes);
  writeWebp(dir, 'hero.webp', bytes);
  const visual = resolveInsightCover(slug, 'Research', assetsRoot);
  assert.equal(visual.sourceType, 'article-cover');
  assert.equal(visual.src, `/assets/insights/${slug}/cover.webp`);
});

test('TEST 05 invalid cover.webp → fallback and build-safe validation', () => {
  const { assetsRoot } = tempAssets();
  const slug = 'bad-cover-fixture';
  fs.mkdirSync(path.join(assetsRoot, 'insights', slug), { recursive: true });
  fs.writeFileSync(path.join(assetsRoot, 'insights', slug, 'cover.webp'), 'not-webp');
  assert.equal(isValidInsightCoverWebp(path.join(assetsRoot, 'insights', slug, 'cover.webp')), false);
  const visual = resolveInsightCover(slug, 'AI Search', assetsRoot);
  assert.notEqual(visual.sourceType, 'article-cover');
});

test('photoImg embeds resolved src and source type', () => {
  const html = photoImg({ src: '/assets/insights/x/cover.webp', width: 1672, height: 941, sourceType: 'article-cover' }, { eager: true });
  assert.match(html, /src="\/assets\/insights\/x\/cover\.webp"/);
  assert.match(html, /data-cover-source="article-cover"/);
  assert.match(html, /loading="eager"/);
});

test('category cover keys remain stable', () => {
  assert.equal(cover('apple-watch-ai-agent-wrist-approval', 'AI Agents'), 'watch');
  assert.equal(cover('unknown-slug', 'AI Search'), 'network');
});