import assert from 'node:assert/strict';
import { readFileSync,existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { cleanResources,textOnly,classify,resolveInsightCover } from './shared.mjs';

const preview = process.argv.includes('--preview');
const folder = preview ? 'dist' : 'public_build';
const out = file => readFileSync(resolve(folder,file),'utf8');
const front=out('index.html'), list=out('insights/index.html');
const links=[...list.matchAll(/data-insight-slug="([a-z0-9-]+)"/g)].map(m=>m[1]);
const topics=new Set([...list.matchAll(/data-topic="([^"]+)"/g)].map(m=>m[1]));
assert(links.length>=3 && links.length===new Set(links).size);
assert.equal(front.match(/class="ar-frame\b/g).length,3);
assert.deepEqual([...front.matchAll(/data-insight-slug="([a-z0-9-]+)"/g)].map(m=>m[1]),links.slice(0,3));
assert(!list.includes('data-scheduled-slug')&&!existsSync(resolve(folder,'insights/_scheduled')));
assert(!existsSync(resolve(folder,'insights/_social'))&&!existsSync(resolve(folder,'crucial_data')));
if(!preview){
  assert(existsSync('public_build/report/index.html'),'Report application missing');
  for(const key of ['data-public-check-form','data-public-check-input','data-public-check-result','data-public-check-findings','homepage-public-check.js','/assets/ga4.js','homepage_check_result','https://abis.coaretail.com/ja/download'])assert(front.includes(key),key);
  const source=readFileSync('insights/index.html','utf8');
  assert.deepEqual(new Set(links),new Set([...source.matchAll(/data-insight-slug="([^"]+)"/g)].map(m=>m[1])));
}
const assetsRoot=resolve(folder,'assets');
const coverStats={articleCover:0,categoryFallback:0,genericFallback:0};
function assertBuiltImageAsset(assetPath){
  if(assetPath.startsWith('/assets/ari-hub/'))assert(existsSync(resolve(folder,'.'+assetPath)),assetPath);
  else if(/^\/assets\/insights\/[a-z0-9-]+\/cover\.webp$/.test(assetPath))assert(existsSync(resolve(folder,'.'+assetPath)),assetPath);
  else assert.fail('Unexpected insight image asset: '+assetPath);
}
const listMeta=Object.fromEntries([...list.matchAll(/<a\b[^>]*\bdata-insight-slug="([a-z0-9-]+)"[^>]*>[\s\S]*?<\/a>/g)].map(m=>{
  const slug=m[1];
  const title=textOnly(m[0].match(/<h3>([\s\S]*?)<\/h3>/)?.[1]);
  return [slug,{title,topic:classify(slug,title)}];
}));
const targets={};
for(const slug of links){
  const file='insights/'+slug+'/index.html',page=out(file);
  assert(page.includes('class="insight-hero ar-photo"'),'Missing visual: '+slug);
  assert.match(page,/property="og:image"[^>]+hero\.webp/,slug+' og:image');
  assert.match(page,/name="twitter:image"[^>]+hero\.webp/,slug+' twitter:image');
  const heroBlock=page.match(/<figure class="insight-hero ar-photo">[\s\S]*?<\/figure>/)?.[0]||'';
  assert(!heroBlock.includes('/hero.webp'),slug+' web hero must not use hero.webp');
  const img=heroBlock.match(/<img [^>]*>/)?.[0]||'';
  const src=img.match(/src="([^"]+)"/)?.[1];
  const sourceType=img.match(/data-cover-source="([^"]+)"/)?.[1];
  assert(src&&sourceType,slug+' cover metadata');
  const topic=listMeta[slug]?.topic||classify(slug,textOnly(page.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1]));
  const expected=resolveInsightCover(slug,topic,assetsRoot);
  assert.equal(src,expected.src,slug+' cover src');
  assert.equal(sourceType,expected.sourceType,slug+' cover source');
  assert.equal(Number(img.match(/width="(\d+)"/)?.[1]),expected.width,slug+' width');
  assert.equal(Number(img.match(/height="(\d+)"/)?.[1]),expected.height,slug+' height');
  coverStats[expected.sourceType==='article-cover'?'articleCover':expected.sourceType==='category-fallback'?'categoryFallback':'genericFallback']++;
  assertBuiltImageAsset(src);
  assert.equal((page.match(/data-ari-implementation/g)||[]).length,1,slug);
  assert(page.indexOf('data-ari-implementation')<page.indexOf('<section class="related-insights">'));
  const call=page.match(/<aside data-ari-implementation[\s\S]*?<\/aside>/)[0];
  const link=call.match(/href="(https:\/\/abis.coaretail.com\/[^"]*)"/)?.[1];
  assert(link&&call.includes('data-placement="insight_end"'),slug);
  targets[link]=(targets[link]||0)+1;
  assert(page.includes('rel="canonical"') && page.includes('application/ld+json'));
  if(!preview){
    const before=cleanResources(readFileSync(file,'utf8'));
    const copy=s=>[...s.matchAll(/<(p|h1|h2|h3|blockquote)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>textOnly(m[2])).filter(Boolean);
    const published=copy(before.match(/<article\b[\s\S]*?<\/article>/)[0]);
    const now=copy(page.match(/<article\b[\s\S]*?<\/article>/)[0].replace(/<aside data-ari-implementation[\s\S]*?<\/aside>/,''));
    assert.deepEqual(now,published,'Article changed: '+slug);
    assert(page.includes('sitewide-cta-tracking.js')&&page.includes('/assets/ga4.js'));
  }
}
const hubShell=['index.html','framework/index.html','news/index.html','research/index.html','insights/index.html',...links.map(s=>'insights/'+s+'/index.html')];
const hubFooter=['dental.html','methodology.html','improve.html','evidence/index.html','whitepaper/index.html','services/index.html','cases/index.html','sample/index.html','guides/index.html'];
for(const file of hubShell){
  const body=out(file);
  assert(!body.includes('{{') && body.includes('id="main"') && body.includes('ar-mast'),file);
  assert(body.includes('id="hub-nav"')&&body.includes('© Coa Retail G.K.'),file);
  assert.equal((body.match(/<h1\b/g)||[]).length,1,file);
  if(preview)assert(body.includes('noindex')&&!body.includes('/assets/ga4.js')&&!body.includes('data-public-check-form'));
  for(const [,asset] of body.matchAll(/(?:src|href|srcset)="(\/assets\/(?:ari-hub\/[^"]+|insights\/[a-z0-9-]+\/cover\.webp))"/g))assertBuiltImageAsset(asset);
}
for(const file of hubFooter){
  if(!existsSync(resolve(folder,file)))continue;
  const body=out(file);
  assert(body.includes('id="hub-nav"')&&body.includes('© Coa Retail G.K.')&&!/<footer class="(?:research|site)-footer">/.test(body)&&!/<footer class="footer">/.test(body),file);
  assert(body.includes('ari-hub/hub.css'),file);
}
console.log('PASS', {folder, articles:links.length,topics:topics.size,targets,coverStats});
