# ARI Insights Visual Canon v0.4 — Cinematic Editorial Edition

Status: Authoritative for automated ARI Insights image generation (approved by Human visual review, ARI-INSIGHTS-VISUAL-RENEWAL-002C, 2026-12-16). Supersedes v0.3.

## What changed from v0.3

v0.3 required TYPOGRAPHIC MODE ONLY, a white background and no photography, with the headline drawn by the image model. v0.4 replaces that whole mode. Those v0.3 rules no longer apply:

- No more typographic-only images and no image-model-drawn text. The image model now makes a text-free photograph; text is typeset afterwards by code.
- Photography is now the default: one cinematic, photorealistic editorial photograph per article.
- The white or very light neutral background is replaced by the deep navy / cobalt / cyan palette below.

Everything about the storage, verification, and cleanup lifecycle carries over from v0.3 unless this document says otherwise.

## Purpose

Give every Insights article a unified, premium editorial visual identity that is recognisable at a glance on the website and in SNS timelines. The image is a topic identity, not a visual explanation; the article body carries the explanation.

## One original, two images

Each article gets exactly one text-free original from Codex Native image generation. Two images are derived from it with sharp; the image model is never called again for them.

| File | Use | Text | Required |
|---|---|---|---|
| `assets/insights/<slug>/hero.webp` | SNS, OGP (`og:image`, `twitter:image`), Buffer `mediaUrl`, `canonicalHeroUrl` | Brand + Japanese headline | Yes (unchanged publish requirement) |
| `assets/insights/<slug>/cover.webp` | Website article cover / cards | None | No (optional; never blocks hero, publish, or Buffer) |

`og:image`, `twitter:image`, Buffer `mediaUrl`, and `canonicalHeroUrl` keep pointing at `hero.webp`. `cover.webp` is never referenced by them.

## Original image (generation)

- Mode: CINEMATIC EDITORIAL PHOTOGRAPHY, TEXT-FREE ORIGINAL.
- One photorealistic editorial photograph, 16:9 landscape, 1672×941.
- A single clear subject that works as a visual metaphor for the article, frontal or calm eye-level view, kept inside the central 40% of the frame. Calm, continuous texture reaches all four edges.
- Palette: deep navy shadows, cobalt ambient light, cyan highlights, at most one warm amber accent. Natural shallow depth of field, subtle film grain, cinematic lighting, restrained and intelligent mood.
- The lower third stays calm and darker so the hero headline can sit there.
- Absolutely no text, letters, numbers, labels, signage, stamps, logos, brand marks, watermarks, signatures, UI screens, or fake writing. No ABIS advertising or logos.
- No people, hands, robots, humanoids, brains, AI chips, server racks, city skylines, network-particle graphics, or generic AI imagery.
- Crop safety: centre crops at 16:9, 2.55:1, 1.9:1, and 1.1:1 must keep the subject.
- Variety: do not repeat the subject, composition, background, or viewpoint of the last 20 article visuals; the 3 newest (shown on the top page) must be clearly different. The worker passes the recent visual subjects it has recorded into the brief.

## Required pre-generation brief (`visual-brief.json`)

```text
ARTICLE:
PRIMARY_TOPIC:
VISUAL_SUBJECT:
COMPOSITION:
HERO_HEADLINE:   one or two Japanese lines for hero.webp
RATIONALE:
```

HERO_HEADLINE states the article's core fact accurately as the article and its primary sources support it. At most about 18 full-width characters per line. No exaggeration, no sales or urgency wording, no invented numbers, and never `article` as a title or headline.

## Quality gate (`quality.json`)

Boolean fields, all required: `NO_TEXT`, `NO_LOGO`, `PHOTOREAL_CINEMATIC`, `ARTICLE_RELEVANT`, `CENTER_SUBJECT`, `CROP_SAFE`, `NOT_REPEATING_RECENT`, `VISUAL_CANON_PASS`, plus numeric `width` and `height`. The original must be 1672×941. Any visible text, logo, or fake writing in the original is FAIL.

## cover.webp standard

- 1672×941 WebP, no text, no logo.
- Target 200 KB or less (quality steps down from 82 to 50). Exceeding the target is reported but does not fail.
- Same crop-safety and variety rules as the original.
- A cover failure logs `COVER_GENERATION_WARNING` and the run continues with hero, publish, and Buffer unchanged. Production QA (`npm run validate:insights:prepublish`) reports `COVER_MISSING` as a non-blocking warning.

## hero.webp standard

Typeset with sharp and Hiragino Kaku Gothic on the same original.

- Canvas: 1672×941 WebP, target 200 KB or less.
- Brand: `Agent Readiness Insights`, Hiragino Kaku Gothic W6, 46 px, `#e8f3ff`, top-left (x 96, y 72).
- Accent line: cyan `#3fd0ff`, 78×7 px, rounded, vertically centred on the brand, 28 px gap before the brand text.
- Headline: Hiragino Kaku Gothic W7, 80 px, white, left-aligned, at most 2 lines, line height 1.35.
- Margins: left and right 6.5% of the width (109 px); bottom 9% of the height (85 px).
- Bottom gradient: deep navy `#07132a`, maximum 88% opacity. Stops: 47% → 0, 58% → 0.30, 68% → 0.66, 80% → 0.82, bottom → 0.88. A light top gradient (`#06122b`, 0.55 → 0 over the top 24%) keeps the brand readable. The central subject and its light stay visible.
- Adaptive sizing: Japanese line breaking follows kinsoku rules and prefers phrase boundaries. If the headline does not fit in 2 lines at 80 px, the size steps down by 2 px to a floor of 68 px. If it still does not fit, the hero is not produced and the copy is flagged `HERO_HEADLINE_NEEDS_SHORTENING`. Text is never clipped or allowed to overflow.
- Fonts: Hiragino Kaku Gothic is resolved from the system font folders (override with `ARI_HIRAGINO_FONT_DIR`). If it is missing, the run stops as a toolchain failure instead of substituting another font.

## Approved baseline

The approved reference is the 002B/002C trial: a quiet mail-sorting room at night with a wall of wooden-and-steel pigeonholes, one sealed blank envelope in the exact centre rim-lit in cyan with a small row of cyan indicator lights, a warm amber desk lamp at lower left, deep navy shadows. Hero headline over the deep navy gradient: 「Cloudflare、ページに関する情報を／検索・AIサービスと共有」. The trial images themselves are kept outside the repository.

## Tooling

- Original: Codex Native (`codex exec`, ChatGPT login). No `OPENAI_API_KEY`, no Images API, no model flag.
- Derivation and typesetting: sharp (from the project, else the Mac WebP tool next to `convert-webp.mjs`) and Hiragino Kaku Gothic.
- Pillow, Cursor GenerateImage, ffmpeg `drawtext`, and bare `cwebp` are not substitutes.

## Asset lifecycle and storage

```text
Native generation (text-free original PNG) → quality gate
→ sharp: hero.webp (required) + cover.webp (optional)
→ deploy → production verification → temporary PNG cleanup
```

Permanent per-article images:

```text
assets/insights/<slug>/hero.webp    KEEP (source of truth for SNS / OGP / Buffer)
assets/insights/<slug>/cover.webp   KEEP when produced (website only)
original / generation-*.png         DO NOT COMMIT (outside Git or .gitignore)
social.webp, 1200×630 derivatives   DO NOT COMMIT
visual tests, alternates            DO NOT COMMIT
```

No `social.webp` is a permanent production asset. A 1200×630 derivative, when needed, is made from `hero.webp` at handoff time with fixed settings, verified, and cleaned up.

Do not delete temporary or original files until all of the following pass: Git push, production deployment, production article HTTP 200, hero HTTP 200, HTML image reference, `og:image`, and production image load. Never delete `hero.webp` or `cover.webp` as part of cleanup. On failure or `UNKNOWN`, retain recovery assets and mark cleanup `FAILED`.

Cleanup status values: `PENDING`, `VERIFIED`, `CLEANED`, `FAILED`.

## Cleanup report

```text
GENERATED:
OPTIMIZED:
DEPLOYED:
PRODUCTION VERIFIED:
DELETED:
RETAINED:
FINAL STORAGE:
GIT STATUS:
```

## Update boundary

v0.4 applies to newly generated visuals. It does not regenerate, replace, or delete existing article images, change existing scheduled articles, or alter the publish schedule, Buffer, IndexNow, or the Human approval flow. Existing heroes made under v0.3 stay valid.
