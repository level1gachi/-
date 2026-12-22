// 使い方: node build/build.js && python3 build/og.py  → public/ を生成
const fs=require('fs'),vm=require('vm'),path=require('path');
const BASE='https://worker.level1gachi.workers.dev';
const R=p=>path.join(__dirname,p),OUT=path.join(__dirname,'..','public');
const src=fs.readFileSync(R('source.html'),'utf8');
const css=src.match(/<style>([\s\S]*?)<\/style>/)[1];
const siteDesc=src.match(/<meta name="description" content="([^"]*)"/)[1];
let js=src.match(/<script>([\s\S]*?)<\/script>/)[1];js=js.slice(0,js.indexOf('// ===== ルーター'));
const el=()=>({classList:{toggle(){}},setAttribute(){},content:"",set innerHTML(v){},set onclick(v){}});
const A=vm.runInNewContext(js+';({home,articles,categories,cat,analysis,services,post,page,POSTS,C,PG,P})',{document:{title:'',querySelector:()=>el(),createElement:el,head:{appendChild(){}}},window:{},location:{}});
const body=src.match(/<body>([\s\S]*?)<main id="app">/)[1];
// 公式SNS（2026-12-22 hai君スクショ確認）
const SNS={x:'https://x.com/level1_sugoude',instagram:'https://www.instagram.com/level1_sugoude/'};
const foot=src.match(/<footer>[\s\S]*?<\/footer>/)[0].replace('</nav>',
`<a href="${SNS.x}" target="_blank" rel="noopener noreferrer">公式X</a><a href="${SNS.instagram}" target="_blank" rel="noopener noreferrer">公式Instagram</a></nav>`);
const M={home:'/',articles:'/articles/',categories:'/categories/',analysis:'/analysis/',services:'/services/',about:'/about/',contact:'/contact/',privacy:'/privacy/',disclosure:'/disclosure/'};
Object.keys(A.C).forEach(k=>{if(k!='biz')M['cat-'+k]='/category/'+k+'/'});
A.POSTS.forEach(p=>M[p.id]='/articles/'+p.id+'/');
const fix=h=>h.replace(/href="#([^"]*)"/g,(m,x)=>M[x]?`href="${M[x]}"`:m);
const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const S='｜Level1の凄腕';
// 記事ページ末尾の共有ボタンと回遊導線（関連記事はsource.html側で生成済みのため重複させない）
const shareCss='.share{margin:40px 0 0;padding:18px;border:1px solid var(--line);border-radius:14px;background:var(--card)}'
+'.share-title{font-weight:700;margin-bottom:12px}'
+'.share-btns{display:flex;flex-wrap:wrap;gap:10px}'
+'.share-btn{flex:1 1 140px;display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:10px 14px;border:1px solid var(--b);border-radius:99px;background:none;color:var(--g);font:inherit;font-size:14px;font-weight:700;cursor:pointer;text-align:center}'
+'.share-btn:hover{border-color:var(--g);color:var(--tx)}'
+'.copy-msg{min-height:1.6em;margin:8px 0 0!important;color:var(--g);font-size:13px}'
+'.art-nav{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0 0;padding:0}'
+'.art-nav a{flex:1 1 160px;display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:10px 14px;border:1px solid var(--line);border-radius:12px;color:var(--mu);font-size:14px;text-align:center}'
+'.art-nav a:hover{border-color:var(--b);color:var(--g)}'
+'@media(max-width:480px){.share{padding:14px}.share-btn{flex-basis:100%}.art-nav a{flex-basis:100%}}';
const shareScript='<script>(function(){var b=document.querySelector(".copy-link");if(!b)return;var m=document.querySelector(".copy-msg");'
+'function done(ok){m.textContent=ok?"リンクをコピーしました":"コピーできませんでした。URLを長押ししてコピーしてください";'
+'if(ok){var t=b.textContent;b.textContent="コピーしました";setTimeout(function(){b.textContent=t},2000)}}'
+'b.addEventListener("click",function(){var u=b.getAttribute("data-url");'
+'function fallback(){var ta=document.createElement("textarea");ta.value=u;ta.setAttribute("readonly","");'
+'ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();'
+'try{done(document.execCommand("copy"))}catch(e){done(false)}document.body.removeChild(ta)}'
+'if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(u).then(function(){done(true)},fallback)}else fallback()})})();</script>';
function articleFooter(p,url){const post=p.post;
const x='https://twitter.com/intent/tweet?text='+encodeURIComponent(post.t)+'&url='+encodeURIComponent(url);
const line='https://line.me/R/msg/text/'+encodeURIComponent(post.t+'\n'+url);
const catHref=post.c=='biz'?'/analysis/':'/category/'+post.c+'/';
return '<section class="share" aria-label="この記事を共有"><div class="share-title">この記事を共有</div>'
+'<div class="share-btns"><a class="share-btn" href="'+esc(x)+'" target="_blank" rel="noopener noreferrer">Xで共有</a>'
+'<a class="share-btn" href="'+esc(line)+'" target="_blank" rel="noopener noreferrer">LINEで送る</a>'
+'<button type="button" class="share-btn copy-link" data-url="'+esc(url)+'">リンクをコピー</button></div>'
+'<p class="copy-msg" aria-live="polite"></p></section>'
+'<nav class="art-nav" aria-label="他の記事を見る"><a href="'+catHref+'">'+esc(A.C[post.c][0])+'の記事一覧</a>'
+'<a href="/articles/">最新記事一覧</a><a href="/">トップへ戻る</a></nav>'}
const pages=[],add=(r,html,t,d,o={})=>pages.push({r,html,t,d,...o});
add('home',A.home(),'Level1の凄腕｜ニュースの先に、次の可能性を。',siteDesc);
add('articles',A.articles(),'最新記事'+S,'Level1の凄腕の最新記事一覧。AI・テクノロジー、企業・市場分析、お金・投資、ビジネス・収益機会の記事を掲載。');
add('categories',A.categories(),'カテゴリー一覧'+S,'Level1の凄腕のカテゴリー一覧。AI・テクノロジー、企業・市場分析、お金・投資、ビジネス・収益機会、セキュリティ・リスク。');
add('analysis',A.analysis(),'企業・市場分析'+S,'ニュースをきっかけに見つかった成長市場や企業を、成長性・株価の水準・リスクの視点で整理する、企業・市場分析の記事一覧。');
add('services',A.services(),'おすすめサービス・比較'+S,'AIサービスを比較するときの観点と掲載方針。現在、掲載中の提携サービスはありません。');
const pd={about:'Level1の凄腕の編集方針、投資関連の記事の方針、運営者情報。',contact:'Level1の凄腕へのお問い合わせ方法。公式XまたはInstagramのDMから受け付けています。',privacy:'Level1の凄腕のプライバシーポリシー。取得する情報、利用目的、第三者提供、アクセス解析の利用状況などを掲載。',disclosure:'Level1の凄腕の広告・アフィリエイト表記。現在、広告案件は掲載していません。'};
for(const k of Object.keys(pd))add(k,A.page(k),A.PG[k][0]+S,pd[k]);
for(const k of Object.keys(A.C))if(k!='biz'){const n=A.POSTS.some(p=>p.c==k||p.c2==k);add('cat-'+k,A.cat(k),A.C[k][0]+S,A.C[k][1],{noindex:!n})}
A.POSTS.forEach(p=>add(p.id,A.post(p),p.seo,p.desc,{post:p}));
const toggle='<script>document.getElementById("bg").onclick=function(){var o=document.getElementById("nv").classList.toggle("open");this.setAttribute("aria-expanded",o)}</script>';
const legacy='<script>(function(){var m='+JSON.stringify(Object.fromEntries(Object.entries(M).filter(e=>e[0]!='home')))+',h=location.hash.slice(1);if(m[h])location.replace(m[h])})()</script>';
const fav='<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 100 100\'%3E%3Ctext y=\'.9em\' font-size=\'90\'%3E👁️%3C/text%3E%3C/svg%3E">';
// Googleタグ（GA4計測、2026-12-22設置）
const googleTag='<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-WJ5R6LLV"></script>'
+'<script>window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag(\'js\', new Date());</script>';
function render(p){const url=p.r?BASE+M[p.r]:'',img=BASE+'/og/'+(p.post?p.post.id:'default')+'.png';
const homeLd=p.r=='home'?`<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@graph":[{"@type":"WebSite",name:"Level1の凄腕",url:BASE+"/",description:siteDesc,inLanguage:"ja",publisher:{"@id":BASE+"/#organization"}},{"@type":"Organization","@id":BASE+"/#organization",name:"Level1の凄腕",url:BASE+"/",sameAs:[SNS.x,SNS.instagram]}]})}</script>`:'';
const ld=homeLd+(p.post?`<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"Article",headline:p.post.t,description:p.d,image:[img],datePublished:p.post.d,dateModified:p.post.u||p.post.d,inLanguage:"ja",author:{"@type":"Organization",name:"Level1の凄腕 編集部"},publisher:{"@type":"Organization",name:"Level1の凄腕"},mainEntityOfPage:url})}</script>`:'');
const m=(k,v,c)=>`<meta ${k}="${v}" content="${esc(c)}">`;
return `<!DOCTYPE html><html lang="ja"><head>${googleTag}<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="google-site-verification" content="ZcESGa23sFBflQTwH45c-fLMtwtZU7nkNgS_YIqkjf4"><title>${esc(p.t)}</title>${m('name','description',p.d)}${p.noindex?'<meta name="robots" content="noindex,follow">':''}${url?`<link rel="canonical" href="${url}">`:''}${m('property','og:type',p.post?'article':'website')}${m('property','og:site_name','Level1の凄腕')}${m('property','og:locale','ja_JP')}${m('property','og:title',p.t)}${m('property','og:description',p.d)}${url?m('property','og:url',url):''}${m('property','og:image',img)}${m('property','og:image:width','1200')}${m('property','og:image:height','630')}${m('property','og:image:alt',p.t)}${m('name','twitter:card','summary_large_image')}${m('name','twitter:title',p.t)}${m('name','twitter:description',p.d)}${m('name','twitter:image',img)}${p.post?m('property','article:published_time',p.post.d)+m('property','article:modified_time',p.post.u||p.post.d):''}${m('name','theme-color','#05070d')}${m('name','color-scheme','dark')}${fav}<style>${css}${p.post?shareCss:''}</style>${ld}</head><body>${fix(body)}<main id="app">${fix(p.post?p.html.replace('</article>',articleFooter(p,url)+'</article>'):p.html)}</main>${fix(foot)}${toggle}${p.post?shareScript:''}${p.r=='home'?legacy:''}</body></html>`}
const write=(f,s)=>{const q=path.join(OUT,f);fs.mkdirSync(path.dirname(q),{recursive:true});fs.writeFileSync(q,s)};
for(const p of pages)write(M[p.r].slice(1)+'index.html',render(p));
write('404.html',render({r:'',html:'<div class="w"><div class="pg"><h1>ページが見つかりません</h1><p>お探しのページは移動または削除された可能性があります。</p><p><a href="/" style="color:var(--g);text-decoration:underline">トップページへ戻る</a></p></div></div>',t:'ページが見つかりません'+S,d:'お探しのページは見つかりませんでした。',noindex:true}));
const sm=pages.filter(p=>!p.noindex).map(p=>`<url><loc>${BASE}${M[p.r]}</loc>${p.post?`<lastmod>${p.post.u||p.post.d}</lastmod>`:''}</url>`).join('');
write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sm}</urlset>\n`);
write('robots.txt',`User-agent: *\nAllow: /\n\nSitemap: ${BASE}/sitemap.xml\n`);
fs.writeFileSync(R('meta.json'),JSON.stringify([{id:'default',t:'ニュースの先に、次の可能性を。',c:'AI・テクノロジー・企業・お金'},...A.POSTS.map(p=>({id:p.id,t:p.t,c:A.C[p.c][0]}))]));
console.log(pages.length+1,'pages');
