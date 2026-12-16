import {existsSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {analyzeWebpBuffer,isValidInsightCoverWebpBuffer,INSIGHT_COVER_WIDTH,INSIGHT_COVER_HEIGHT} from './insight-cover-webp.mjs';

export {analyzeWebpBuffer,INSIGHT_COVER_WIDTH,INSIGHT_COVER_HEIGHT} from './insight-cover-webp.mjs';

export const live = 'https://readiness.coaretail.com';
export const root = '/assets/ari-hub/';
const SLUG_RE=/^[a-z0-9-]+$/;
const HUB_CARD={width:832,height:466};
const ARTICLE_COVER={width:1672,height:941};
const GENERIC_HUB_KEY='discovery-small';
const paths = {
  search:'<circle cx="10.75" cy="10.75" r="7.5"/><path d="m16.5 16.5 5 5"/>',
  book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
  report:'<path d="M14 2H5a1 1 0 0 0-1 1v18a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V8zM14 2v6h6M8 17v-3m4 3V11m4 6v-4"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.1"/><rect x="14" y="3" width="7" height="7" rx="1.1"/><rect x="3" y="14" width="7" height="7" rx="1.1"/><rect x="14" y="14" width="7" height="7" rx="1.1"/>',
  pause:'<path stroke-width="3.4" d="M8 5v14m8 0V5"/>',
  play:'<path fill="currentColor" d="M6 4v16l14-8Z"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  plus:'<path d="M4 12h16"/><path d="M12 4v16"/>',
  menu:'<path d="M2 6h20M2 12h20M2 18h20"/>',
  close:'<path d="M4 4l16 16M20 4 4 20"/>',
  research:'<path d="M3 3v18h18M7 16v-5m6 5V5m6 11v-7"/>',
  method:'<rect x="5" y="4" width="15" height="18" rx="2"/><rect x="9" y="2" width="7" height="4" fill="white" rx="1"/><path d="M9 11h7m-7 5h5"/>',
  database:'<ellipse cx="12" cy="5.5" rx="9" ry="3.5"/><path d="M3 5.5v13c0 4.5 18 4.5 18 0v-13M3 12c0 4.5 18 4.5 18 0"/>',
  windows:'<rect x="3" y="7" width="14" height="14" rx="1.5"/><path d="M7 4V3h14v14h-1"/>',
  time:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>'
};
export const icons = Object.fromEntries(Object.entries(paths).map(([k,v])=> [k,
  '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="ar-ic ar-ic-'+k+'">'+v+'</svg>']));
export function fill(template, values) {
  return template.replace(/{{(\w+)}}/g,(_,key)=>{
    if(!Object.hasOwn(values,key)) throw new Error('Missing template field '+key);
    return values[key];
  });
}
export function textOnly(s='') {return s.replace(/<[^>]+>/g,'').trim()}

const brand = `<a class="ar-brand" href="/" aria-label="Agent Readiness Research Hub ホーム">
  <svg aria-hidden="true" width="50" height="34" viewBox="0 0 200 114" fill="currentColor">
    <path d="M38 87L79 8H89L137 102C99 116 16 112 4 87Q-4 70 12 54C0 91 63 94 103 87L84 46L55 92Z"/>
    <path d="M64 75L70 64H87L94 75ZM138 96V8H155V68C203 47 188 17 161 10C212 17 211 56 155 81V96Z"/>
  </svg>
  <span>Agent Readiness<small>Research Hub</small></span></a>`;
export function abis(label,page='',placement='implementation',cls='ar-link') {
  const id = 'abis_'+(page.split('/').filter(Boolean).at(-1)||'home');
  return `<a href="https://abis.coaretail.com${page||'/'}" class="${cls}" target="_blank" rel="noopener" data-funnel-cta data-cta-id="${id}" data-cta-type="LEARN" data-placement="${placement}">${label}${icons.windows}</a>`;
}
export function header(active='') {
  const item=(href,label)=>'<a href="'+href+'"'+(active===label?' aria-current="page"':'')+'>'+label+'</a>';
  return `<a class="ar-skip" href="#main">本文へ移動</a>
<header class="ar-mast${active==='home'?' ar-glass':''}">
 <div class="ar-bar">
 ${brand}
 <nav aria-label="メインメニュー" id="ar-nav" class="ar-nav">
  ${item('/insights/','Insights')}
  ${item('/framework/','Framework')}
  <details class="ar-drop">
    <summary>Research ${icons.down}</summary>
    <div>${item('/research/','Research')} ${item('/evidence/','Evidence')} ${item('/whitepaper/','Whitepaper')} ${item('/methodology.html','Methodology')} ${item('/dental.html','Benchmarks')}</div>
  </details>
  ${item('/news/','News')}
  ${abis('Implementation','','global_nav','ar-implnav')}
 </nav>
 <a class="ar-report" href="/report/" data-funnel-cta data-cta-id="homepage_report" data-cta-type="REPORT" data-placement="global_nav">${icons.report}診断レポート</a>
 <button type="button" aria-label="メニューを開く" aria-controls="ar-nav" aria-expanded="false" class="ar-burger">${icons.menu}${icons.close}</button>
 </div>
</header>`;
}
export const footer=`<footer id="hub-nav" class="ar-foot"><div class="ar-wrap">
 <div class="ar-footgrid">
  <div>${brand}<p>Open Research by Coa Retail</p></div>
  <div><b>Agent Readiness</b><a href="/agent-readiness/">Agent Readinessとは</a><a href="/framework/">Framework</a><a href="/insights/">Insights</a><a href="/news/">News</a></div>
  <div><b>Research</b><a href="/research/">Research</a><a href="/research/#updates">Research Updates</a><a href="/evidence/">Evidence</a><a href="/methodology.html">Methodology</a><a href="/dental.html">Benchmarks</a></div>
  <div><b>Resources</b><a href="/whitepaper/">Whitepaper</a><a href="/whitepaper/2026/free/" data-funnel-cta data-placement="footer" data-cta-type="LEARN" data-cta-id="homepage_primary_whitepaper">無料ガイド</a><a href="/report/">Company Report</a><a href="/services/">Services</a>${abis('ABIS','','footer','ar-footout')}</div>
 </div>
 <div class="ar-legal"><a href="https://www.coaretail.com/">© Coa Retail G.K.</a><a href="/research/#principles">Principles</a><a href="/research/#citation">Citation Policy</a><a href="/research/#faq">FAQ</a></div>
</div></footer>`;

export const topics=['AI Search','Agent Commerce','AI Agents','Technology','Research','Business','Implementation'];
export function classify(slug,title){
  const t=slug+' '+title;
  if(/payment|book(ing)?|commerce|merchant|pay$|^pay |purchas|checkout|shopping|shopify|reservation|availability|予約|決済|買い物|購入/i.test(t)) return topics[1];
  if(/watch|muse|multi-agent|agent(ic)?-(handoff|experience|marketing)|ウェアラブル|エージェント間/i.test(t)) return topics[2];
  if(/MCP|cloudflare|crawler|protocol|robots|security|学習|api\b|token|クロール/i.test(t)) return topics[3];
  if(/(schema|wordpress|execution|^exec\b|html|files|faq|checklist|semantic|ops-|実装|構造化|整備)/i.test(t))return topics[6];
  if(/brand|業種|business|competitor|marketing|reviews|price|hiring|policy|消費者|企業|店舗|顧客|業界/i.test(t))return topics[5];
  if(/study|predict|survey|how-many|research|trial|論文|調査|実験|検証|ベンチマーク/i.test(t))return topics[4];
  return topics[0];
}
export function cover(slug,topic){
  if(slug.includes('watch'))return 'watch';
  if(slug.includes('restaurant')||slug==='book')return 'action-small';
  if(slug==='popular-brands-third-party-citations')return 'network';
  if(slug==='search-referrals-fall-ai-visits-still-small')return 'glass';
  if(slug==='predicting-answer-engine-cite-share')return 'tech';
  return ['network','action-small','recommendation-small','tech','discovery-small','glass','tech'][topics.indexOf(topic)];
}
export function inspectInsightCoverWebp(filePath){
  if(!filePath||!existsSync(filePath))return {ok:false,reason:'missing'};
  try{
    const buf=readFileSync(filePath);
    const analysis=analyzeWebpBuffer(buf);
    if(!analysis.ok)return analysis;
    if(analysis.width!==INSIGHT_COVER_WIDTH||analysis.height!==INSIGHT_COVER_HEIGHT){
      return {ok:false,reason:'dimension-mismatch',detail:{width:analysis.width,height:analysis.height,expected:{width:INSIGHT_COVER_WIDTH,height:INSIGHT_COVER_HEIGHT}}};
    }
    return analysis;
  }catch(error){return {ok:false,reason:'read-failed',detail:String(error?.message||error)};}
}
export function isValidInsightCoverWebp(filePath){
  return inspectInsightCoverWebp(filePath).ok===true;
}
export function resolveInsightCover(slug,topic,assetsRoot){
  if(!SLUG_RE.test(slug||''))return {src:root+GENERIC_HUB_KEY+'.webp',...HUB_CARD,sourceType:'generic-fallback'};
  const coverPath=join(assetsRoot,'insights',slug,'cover.webp');
  const inspected=inspectInsightCoverWebp(coverPath);
  if(inspected.ok)return {src:`/assets/insights/${slug}/cover.webp`,width:inspected.width,height:inspected.height,sourceType:'article-cover'};
  const hubKey=topics.includes(topic)?cover(slug,topic):GENERIC_HUB_KEY;
  return {src:root+hubKey+'.webp',...HUB_CARD,sourceType:hubKey===GENERIC_HUB_KEY?'generic-fallback':'category-fallback'};
}
export function photoImg(visual,{eager=false}={}){
  const loading=eager?'eager':'lazy';
  return `<img alt="" loading="${loading}" decoding="async" width="${visual.width}" height="${visual.height}" src="${visual.src}" data-cover-source="${visual.sourceType}">`;
}
export function practice(topic,placement='insight_end'){
  let [title,copy,label,page]=({
    'AI Search':['AIに見つかった後、何を伝えるか。','検索で紹介されたとき、AIが公式の営業時間やサービス内容を参照できるように。コア・リテールが開発するABISで、事業情報を公開する方法を紹介します。','ABISの仕組みを見る',''],
    'Agent Commerce':['AIからの予約に、どう対応するか。','利用者が希望を伝えてから、空席を確認し、予約内容を確かめるまで。コア・リテールのABISで、架空の店舗を使った予約デモを体験できます。','ABISの予約デモを見る','/ja'],
    'Technology':['AIの返答と、事業者の記録は一致するか。','コア・リテールのABIS Sandboxでは、合成データを使って依頼内容と実行結果を照合する手順を検証できます。','Sandboxの検証方法を見る','/sandbox/v3/'],
    'Implementation':['公式サイトでAI向けに情報を公開する。','コア・リテールのABIS Foundationは、店舗の基本情報をAI向けに公開できる無料のWordPressプラグインです。予約や決済の実行機能は含みません。','ABIS Foundationを見る','/ja/download']
  })[topic]||['Agent Readinessを自社サイトで実践する。','AIが事業内容を正しく読み取れるように、どの情報をどう公開するか。実装方法のひとつとして、コア・リテールが開発するABISを紹介します。','ABISについて詳しく見る',''];
  return `<aside data-ari-implementation class="ar-practice"><span class="ar-kicker">Related Implementation</span><h2>${title}</h2><p>${copy}</p>${abis(label,page,placement)}</aside>`;
}

// Four older articles contain five exact copies of the same generated links.
// Match only this complete legacy run, leaving the final resource links in place.
const legacy = `<h2>次のリソース</h2>
      <p>Research Hubの知見を、自社の理解・比較・推薦・行動準備へつなげます。</p>
<h2>関連リソース</h2>
      <p>Agent Readiness Framework は、AIが企業を理解・比較・推薦・実行するまでの状態を評価する基準です。個別技術を点ではなく仕組みとしてつなぐ視点を Research Hub で公開しています。 <a href="/framework/">Framework</a> <a href="/research/">Research Hub</a> <a href="/report/">ARI診断</a> <a href="/insights/">← Insights 一覧に戻る</a></p>
`;
export function cleanResources(source) {
  const last = '<h2>次のリソース</h2>';
  return source.replace(legacy.repeat(5)+last,last);
}
