// Applies only to Vercel's freshly assembled static output. No changes to source articles or publishing state.
import {readFileSync,writeFileSync,existsSync,mkdirSync,cpSync,readdirSync} from 'node:fs';
import {dirname,resolve,join} from 'node:path';
import assert from 'node:assert/strict';
import {live,root,cleanResources,icons,fill,textOnly,abis,practice,header,footer,topics,classify,cover} from './shared.mjs';

const preview=process.argv[2]==='--preview';
const src=resolve(preview ? process.argv[3] : 'public_build');
const dest=resolve(preview?'dist':'public_build');
const read=path=>readFileSync(join(src,path),'utf8');
const template=file=>readFileSync(new URL(file,import.meta.url),'utf8');
const home=read('index.html'), archive=read('insights/index.html'), news=read('news/index.html');
assert(!home.includes('data-cinema'),'Run after a clean build:all');
assert(existsSync(join(src,'assets/homepage-public-check.js'))&&existsSync(join(src,'assets/sitewide-cta-tracking.js')), 'Missing public scripts');
assert(!existsSync(join(src,'insights/_scheduled')), 'Never process scheduled pages');
const changes=new Map();
const items=[];
for(const [block,slug] of archive.matchAll(/<a\b[^>]*\bdata-insight-slug="([a-z0-9-]+)"[^>]*>[\s\S]*?<\/a>/g)){
  const date=block.match(/datetime="([0-9-]+)"/)?.[1];
  const title=textOnly(block.match(/<h3>([\s\S]*?)<\/h3>/)?.[1]);
  const href='/insights/'+slug+'/';
  const file='insights/'+slug+'/index.html';
  assert(date && title && block.includes('href="'+href+'"'),'Check public card: '+slug);
  const html=cleanResources(read(file));
  const body=html.match(/<article\b[\s\S]*?<\/article>/)?.[0];
  assert(body && html.includes('rel="canonical"') && !/name="robots"[^>]*noindex/i.test(html),'Check publication status: '+slug);
  const topic=classify(slug,title);
  const length=textOnly(body.split('<section class="related-insights">')[0]).replace(/\s+/g,'').length;
  items.push({file,html,href,date,title,topic,slug,minutes:Math.max(1,Math.ceil(length/500)),art:cover(slug,topic)});
}
assert(items.length>=3 && items.length===(archive.match(/data-insight-slug="/g)||[]).length && new Set(items.map(c=>c.slug)).size===items.length,'Insights index changed — check card markup');
items.sort((a,b)=>b.date.localeCompare(a.date));
const localPages=new Set(['/','/insights/','/framework/','/news/','/research/','/evidence/','/whitepaper/','/services/','/cases/','/sample/','/guides/','/agent-readiness/','/methodology.html','/improve.html','/dental.html',...items.map(i=>i.href)]);
const legacyFooter=/<footer class="(?:site|research)-footer">[\s\S]*?<\/footer>|<footer class="footer">[\s\S]*?<\/footer>/;
const tracking='<script src="/assets/sitewide-cta-tracking.js" defer></script>';
const imports='<link rel="stylesheet" href="'+root+'hub.css">\n<script defer src="'+root+'hub.js"></script>';
const fontHead=source=>source.split('<style>')[0].replace(/<link [^>]*href="[^"]*assets\/[^"]+\.css"[^>]*>/g,'').replace('Inter:wght@400;500;600&','Inter:wght@400;500;600;700&');
function shell(source,name,body) {
  assert(source.includes('<style>') && !fontHead(source).includes('</head>'));
  return fontHead(source)+imports+'</head>\n<body class="ar-new">'+header(name)+body+footer+tracking+
    (name==='home'&&!preview?'<script src="/assets/homepage-public-check.js" defer></script>':'')+'</body></html>';
}
function adapt(html,name){
  // Preserve editorial styles, schema, article text, source links, and analytics.
  assert(html.includes('<header class="nav">') && html.includes('<footer class="'),name+' shell changed');
  const result=html.replace(/<header class="nav">[\s\S]*?<\/header>/,()=>header(name))
    .replace(legacyFooter,()=>footer)
    .replace('<main>','<main id="main">')
    .replace('<body>','<body class="ar-inner">')
    .replace('<head>','<head>\n')
    .replace('</head>',imports+'</head>')
    .replace("nav.classList.toggle('scrolled'","nav?.classList.toggle('scrolled'")
    .replace("grid.querySelectorAll(childSel)","grid.querySelectorAll(':scope '+childSel)");
  return result.includes('/assets/sitewide-cta-tracking.js')?result:result.replace('</body>',tracking+'</body>');
}
function activeLabel(file){
  const map={'dental.html':'Benchmarks','methodology.html':'Methodology','improve.html':'Advisory'};
  if(map[file])return map[file];
  if(file.startsWith('evidence/'))return 'Evidence';
  if(file.startsWith('whitepaper/'))return 'Whitepaper';
  if(file.startsWith('services/'))return 'Services';
  if(file.startsWith('cases/'))return 'Cases';
  if(file.startsWith('guides/'))return 'Resources';
  if(file.startsWith('sample/'))return 'Resources';
  if(file.startsWith('agent-readiness/')||file.startsWith('oisummit/'))return 'Agent Readiness';
  return 'Insights';
}
function attachHub(html){
  let result=html;
  if(!result.includes('ari-hub/hub.css'))result=result.replace('</head>',imports+'</head>');
  if(!result.includes('/assets/sitewide-cta-tracking.js'))result=result.replace('</body>',tracking+'</body>');
  if(!/\bar-(inner|new)\b/.test(result))result=result.replace(/<body([^>]*)>/,(full,attrs)=>{
    if(/class="/.test(attrs))return full.replace(/class="/,'class="ar-inner ');
    return '<body class="ar-inner"'+attrs+'>';
  });
  return result;
}
function unifyFooter(html,file){
  if(html.includes('id="hub-nav"'))return html;
  if(html.includes('<header class="nav">'))return adapt(html,activeLabel(file));
  let result=html;
  if(legacyFooter.test(result))result=result.replace(legacyFooter,()=>footer);
  else if(!result.includes('ar-foot'))result=result.replace('</body>',footer+'</body>');
  return attachHub(result);
}
function listHtml(dir=''){
  const out=[];
  const full=join(src,dir);
  if(!existsSync(full))return out;
  for(const ent of readdirSync(full,{withFileTypes:true})){
    const rel=dir?dir+'/'+ent.name:ent.name;
    if(ent.isDirectory()){
      if(['report','crucial_data','assets','api'].includes(ent.name))continue;
      out.push(...listHtml(rel));
    }else if(ent.name.endsWith('.html'))out.push(rel);
  }
  return out;
}
function photo(key){return '<img alt="" loading="lazy" decoding="async" width="832" height="466" src="'+root+key+'.webp">'}
function card(item,index) {
  const {date,title,href,topic,minutes,art,slug}=item;
  return `<a class="ar-story" href="${href}" data-topic="${topic}" data-insight-slug="${slug}">
  ${index<3?'<div class="ar-thumbnail">'+photo(art).replace('loading="lazy"','loading="eager"')+'</div>':''}
  <div class="ar-storyline"><span class="ar-storymeta"><b>${topic}</b><time datetime="${date}">${date.replaceAll('-','.')}</time></span>
  <h3>${title}</h3></div>
  <span class="ar-length">${icons.time}約${minutes}分</span>
  </a>`;
}
const checkSource=home.match(/<div class="company-check-card">[\s\S]*?(?=\s*<\/div>\s*<\/section>)/)?.[0];
assert(checkSource?.includes('data-public-check-form')&&checkSource.includes('data-public-check-result')&&checkSource.includes('class="company-check-next"'));
const check=preview?`<a class="ar-btn ar-ink" href="${live}/#company-check" target="_blank" rel="noopener">${icons.search}公式サイトで無料チェック${icons.windows}</a><p class="ar-note">URLの確認は、Agent Readinessの公式サイトで行います。メールアドレスは不要です。</p>`:
  checkSource.replace('<div class="company-check-next">','<div class="company-check-next">'+abis('ABIS Foundationで店舗情報を公開する','/ja/download','homepage_check_result','btn btn-secondary'));
const newsList=[...news.matchAll(/<time datetime="([0-9-]+)">[^<]+<\/time>[\s\S]*?<h3><a href="(https:\/\/[^"]+)"[^>]*>([^<]+)<\/a>/g)]
  .slice(0,3).map(([,date,href,title])=>`<a class="ar-newsitem" href="${href}" target="_blank" rel="noopener"><time datetime="${date}">${date.replaceAll('-','.')}</time><span>${title}</span>${icons.windows}</a>`).join('');
assert(newsList,'News format changed');
const top=fill(template('home.html'),{
  ...icons,latest:items.slice(0,3).map(card).join(''),check,news:newsList,
  stills:['discovery-small','recommendation-small','action-small'].map(photo).join(''),
  official:abis('ABIS公式サイトを見る','','implementation','ar-btn ar-ink'),
  options:abis('<span>Foundation<small>店舗情報をAIに公開する</small></span>','/ja/download','implementation','ar-option')+
    abis('<span>Starter<small>予約受付まで接続する</small></span>','/ja/download#starter','implementation','ar-option')+
    abis('<span>Sandbox<small>依頼と実行結果の照合を検証する</small></span>','/sandbox/v3/','implementation','ar-option')
});
changes.set('index.html',shell(home,'home',top));
const listing=`<main id="main" class="ar-page ar-wrap ar-index">
  <p class="ar-kicker">Agent Readiness Research Hub</p>
  <h1>Insights</h1>
  <p class="ar-intro">AI検索、エージェント、企業の実務をめぐる調査やニュースを読み解きます。</p>
  <div class="ar-search" hidden>
    <label>${icons.search}<input type="search" placeholder="記事を検索" aria-label="記事タイトルを検索" maxlength="100"></label>
    <div class="ar-filters" role="group" aria-label="カテゴリー">${['すべて',...topics].map((t,i)=>'<button type="button" aria-pressed="'+(!i)+'">'+t+'</button>').join('')}</div>
    <div class="ar-results" role="status"></div>
  </div>
  <section aria-label="記事" class="ar-library" id="insights-list">${items.map(card).join('\n')}</section>
  <div class="ar-list-actions"><button type="button" hidden class="ar-btn ar-ink" data-more>さらに読み込む</button><button type="button" hidden class="ar-btn ar-ink" data-reset>条件をクリア</button></div>
  ${practice('','insights_archive')}
  <div class="ar-actions"><a href="/research/" class="ar-link">調査研究を見る</a><a href="/whitepaper/2026/free/" class="ar-link" data-funnel-cta data-cta-id="insights_index_whitepaper" data-cta-type="LEARN" data-placement="insights_index_end">無料ガイドを見る</a></div>
</main>`;
changes.set('insights/index.html',shell(archive,'Insights',listing));
for(const item of items){
  const {html,topic,minutes,file,art}=item;
  let page=adapt(html,'Insights');
  page=page.replace(/(<figure class="insight-hero"[^>]*>\s*<img [^>]*>\s*<\/figure>)\s*\1/g,"$1");
  const marker='<section class="related-insights">';
  assert(page.includes(marker),'Check related articles '+file);
  page=page.replace(marker,()=>practice(topic)+marker)
    .replace('<span class="article-tag">Column</span>',`<span class="article-tag">${topic}</span>　約${minutes}分`)
    .replace(/<figure class="insight-hero"[^>]*>[\s\S]*?<\/figure>/,()=>'<figure class="insight-hero ar-photo">'+photo(art).replace('loading="lazy"','loading="eager"')+'</figure>')
    .replace('← Insights 一覧に戻る','Insights 一覧に戻る');
  let n=0;
  const toc=[];
  page=page.replace(/<h2>([^<]+)<\/h2>/g,(m,label,offset)=>{
    if(offset>page.indexOf('data-ari-implementation')||/^(次のリソース|関連リソース|関連Insights)$/.test(label))return m;
    const id='ari-section-'+(++n);
    toc.push('<li><a href="#'+id+'">'+label+'</a></li>');
    return '<h2 id="'+id+'">'+label+'</h2>';
  });
  if(toc.length>1)page=page.replace('<h2 id="ari-section-1">',()=>'<details class="ar-toc"><summary>この記事の目次'+icons.down+'</summary><ol>'+toc.join('')+'</ol></details><h2 id="ari-section-1">');
  changes.set(file,page);
}
for(const name of ['Framework','Research','News']){
  const file=name.toLowerCase()+'/index.html';
  let page=adapt(read(file),name);
  if(name==='Framework')page=page.replace('</main>',()=>'<div class="ar-wrap">'+practice('','framework_end')+'</div></main>');
  changes.set(file,page);
}
for(const file of listHtml()){
  if(changes.has(file))continue;
  const html=read(file);
  const next=unifyFooter(html,file);
  if(next!==html)changes.set(file,next);
}
function forPreview(page,path){
  // Private static mirror: no GA, no real form, use live URLs for services not mirrored.
  const from=live+'/'+path;
  return page.replace('</head>','<meta name="robots" content="noindex,nofollow"></head>')
    .replace(/<script[^>]*\bsrc="(?!\/assets\/ari-hub\/)[^"]+"[^>]*><\/script>/g,'')
    .replace(/<link[^>]+(?:favicon.ico|apple-touch-icon.png|hub-animations.css)[^>]*>/g,'')
    .replace(/<a\b([^>]*?)href="([^"]+)"/g,(full,attrs,url)=>{
       if(/^(?:https?:|mailto:|tel:|#)/.test(url))return full;
       const absolute=new URL(url,from);
       const clean=absolute.pathname.replace(/index\.html$/,'');
       const local=localPages.has(clean)||localPages.has(clean+'/');
       if(absolute.origin!==live)return full;
       return '<a'+attrs+'href="'+(local?(localPages.has(clean)?clean:clean+'/')+absolute.search+absolute.hash:absolute.href)+'"';
    });
}
for(const [path,body] of changes){
  const before=read(path);
  const metas=s=>s.match(/<link rel="canonical"[^>]*>|<script type="application\/ld\+json">[\s\S]*?<\/script>|<title>[\s\S]*?<\/title>/g);
  assert.deepEqual(metas(body),metas(before),'SEO metadata changed: '+path);
  const h1=(body.match(/<h1\b/g)||[]).length;
  const needsSingleH1=['index.html','dental.html','methodology.html','improve.html','framework/index.html','news/index.html','research/index.html','evidence/index.html','whitepaper/index.html','services/index.html'].includes(path)||(path.startsWith('insights/')&&!path.includes('_scheduled'));
  if(needsSingleH1)assert.equal(h1,1,'Heading '+path);
  assert(!body.includes('data-scheduled-slug')&&!body.includes('/insights/_scheduled/'),'Scheduled content');
  for(const [,slug] of body.matchAll(/href="\/insights\/([a-z0-9-]+)\/"/g)){
    if(!localPages.has('/insights/'+slug+'/')&&!existsSync(join(src,'insights',slug,'index.html')))console.warn('Existing unlisted article link:',slug);
  }
  if(preview)changes.set(path,forPreview(body,path));
}
for(const [path,body] of changes){
  mkdirSync(dirname(join(dest,path)),{recursive:true});
  writeFileSync(join(dest,path),body);
}
if(preview) for(const f of ['favicon.svg','assets/sitewide-cta.css','assets/insights/hero.css','assets/framework'])cpSync(join(src,f),join(dest,f),{recursive:true});
cpSync(new URL('assets',import.meta.url),join(dest,root),{recursive:true});
console.log('Agent Readiness | '+(preview?'Static preview':'Vercel output')+' | '+items.length+' Insights | '+changes.size+' pages | '+items[0].date);
