import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import {
  analyzeWebpBuffer,
  INSIGHT_COVER_HEIGHT,
  INSIGHT_COVER_WIDTH,
  isValidInsightCoverWebpBuffer,
} from '../ari-renewal/insight-cover-webp.mjs';
import { inspectInsightCoverWebp, resolveInsightCover } from '../ari-renewal/shared.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const hubSample = path.join(repoRoot, 'scripts/ari-renewal/assets/discovery-small.webp');
const hero1672 = path.join(repoRoot, 'assets/insights/ai-citations-change-daily-and-seasonally/hero.webp');

test('analyzer reads real hub and hero dimensions', () => {
  const hub = analyzeWebpBuffer(fs.readFileSync(hubSample));
  assert.equal(hub.ok, true);
  assert.equal(hub.width, 820);
  assert.equal(hub.height, 560);
  const hero = analyzeWebpBuffer(fs.readFileSync(hero1672));
  assert.equal(hero.ok, true);
  assert.equal(hero.width, INSIGHT_COVER_WIDTH);
  assert.equal(hero.height, INSIGHT_COVER_HEIGHT);
});

test('fake RIFF/WEBP header only is rejected', () => {
  const fake = Buffer.alloc(16);
  fake.write('RIFF', 0);
  fake.writeUInt32LE(8, 4);
  fake.write('WEBP', 8);
  const result = analyzeWebpBuffer(fake);
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'chunk-boundary-gap');
});

test('truncated valid image is rejected', () => {
  const full = fs.readFileSync(hubSample);
  const cut = full.subarray(0, full.length - 40);
  const result = analyzeWebpBuffer(cut);
  assert.equal(result.ok, false);
  assert.match(result.reason, /riff-size-mismatch|chunk-truncated|chunk-boundary-gap/);
});

test('RIFF declared size mismatch is rejected', () => {
  const buf = Buffer.from(fs.readFileSync(hubSample));
  buf.writeUInt32LE(buf.length, 4);
  const result = analyzeWebpBuffer(buf);
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'riff-size-mismatch');
});

test('valid WebP with non-1672 dimensions fails insight cover gate', () => {
  const { assetsRoot } = (() => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ari-cover-'));
    return { assetsRoot: path.join(dir, 'assets') };
  })();
  const slug = 'wrong-dimensions';
  fs.mkdirSync(path.join(assetsRoot, 'insights', slug), { recursive: true });
  fs.writeFileSync(path.join(assetsRoot, 'insights', slug, 'cover.webp'), fs.readFileSync(hubSample));
  assert.equal(isValidInsightCoverWebpBuffer(fs.readFileSync(hubSample)), false);
  const visual = resolveInsightCover(slug, 'AI Search', assetsRoot);
  assert.notEqual(visual.sourceType, 'article-cover');
});

test('valid 1672×941 WebP passes insight cover gate', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ari-cover-'));
  const assetsRoot = path.join(dir, 'assets');
  const slug = 'valid-cover';
  fs.mkdirSync(path.join(assetsRoot, 'insights', slug), { recursive: true });
  fs.copyFileSync(hero1672, path.join(assetsRoot, 'insights', slug, 'cover.webp'));
  const inspected = inspectInsightCoverWebp(path.join(assetsRoot, 'insights', slug, 'cover.webp'));
  assert.equal(inspected.ok, true);
  const visual = resolveInsightCover(slug, 'Research', assetsRoot);
  assert.equal(visual.sourceType, 'article-cover');
  assert.equal(visual.width, INSIGHT_COVER_WIDTH);
  assert.equal(visual.height, INSIGHT_COVER_HEIGHT);
});