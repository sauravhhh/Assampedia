#!/usr/bin/env node
/*
 * build-perf.js — Assampedia homepage performance split.
 *
 * The old homepage was one monolith index.html (~1.8 MB) with every article
 * body inline, so first paint waited for all 1,169 articles. This script
 * splits it into:
 *
 *   index.html        shell only (head/CSS/sidebar/footer + loading text)
 *   home-index.js     order + catLists + subcats + titles/subs + precomputed
 *                     Statistics. Loaded with defer; enough for the homepage,
 *                     search, categories, Recently added and Statistics.
 *   app.js            the existing app code (verbatim except the small gates
 *                     documented in README-INTEGRATION.md). Loaded with defer.
 *   articles-data.js  full article bodies/info. Loaded lazily, only when
 *                     Kapili AI answers a question, an article is edited in
 *                     #admin, or "what links here" runs.
 *   sw.js             service worker, precaches shell + home-index + app.
 *
 * Usage:
 *   node build-perf.js --from-monolith <old-index.html> --out <dir>
 *       One-time split of the monolith. Writes index.html, app.js,
 *       home-index.js, articles-data.js, sw.js into <dir>.
 *
 *   node build-perf.js --refresh <dir>
 *       After articles are added/edited in <dir>/articles-data.js (and the
 *       key appended to order / catLists in <dir>/home-index.js), regenerate
 *       the titles/subs/Statistics inside home-index.js. order, catLists and
 *       subcats are preserved exactly as edited. Also validates that order,
 *       catLists and articles-data.js agree.
 *
 * Adding an article after the split:
 *   1. Add the entry to articles-data.js (before the closing };).
 *   2. Append the key to the end of `order` in home-index.js.
 *   3. Append the key to its catLists[...] array in home-index.js.
 *   4. node build-perf.js --refresh .
 *   5. Update SITE_UPDATED in app.js + the footer date in index.html.
 *   6. Bump the CACHE version in sw.js.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const META = ['about', 'privacy', 'disclaimers', 'contact'];
const DEFAULT_SUB = 'From Assampedia, the free Assam encyclopedia';

function die(msg) { console.error('build-perf: ' + msg); process.exit(1); }
function must(cond, msg) { if (!cond) die(msg); }
function replaceOnce(s, from, to, label) {
  const i = s.indexOf(from);
  must(i >= 0, 'anchor not found: ' + label);
  must(s.indexOf(from, i + 1) < 0, 'anchor not unique: ' + label);
  return s.slice(0, i) + to + s.slice(i + from.length);
}
// Slice from `startAnchor` up to (not including) the next top-level
// `\nconst ` / `\nfunction ` declaration.
function declSlice(script, startAnchor, label) {
  const i = script.indexOf(startAnchor);
  must(i >= 0, 'declaration not found: ' + label);
  const rest = script.slice(i + startAnchor.length);
  const m = rest.match(/\n(const|function) /);
  must(m, 'declaration end not found: ' + label);
  return { text: script.slice(i, i + startAnchor.length + m.index), start: i, end: i + startAnchor.length + m.index };
}
function evalIn(code, extra) {
  const ctx = Object.assign({}, extra || {});
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(code, ctx);
  return ctx;
}
function extractArticleCat(scriptText, catLists) {
  // app.js runs, at load: catLists["Assam"] = articles whose articleCat()
  // falls back to "Assam". Precomputed stats must include that category,
  // so reuse the site's own articleCat() instead of reimplementing it.
  const i = scriptText.indexOf('function articleCat(k){');
  must(i >= 0, 'articleCat() not found (needed for Statistics precompute)');
  const end = scriptText.indexOf('\n}\n', i);
  must(end >= 0, 'articleCat() end not found');
  const ctx = evalIn(scriptText.slice(i, end + 3) + '\nthis.__f=articleCat;', { catLists });
  return ctx.__f;
}
function computeStats(articles, order, catLists, articleCat) {
  // Same algorithm as the homepage renderStats() so output is identical,
  // including the runtime catLists["Assam"] assignment in app.js.
  const keys = order.filter(k => !META.includes(k));
  const effective = Object.assign({}, catLists);
  if ('Assam' in effective && articleCat) {
    effective['Assam'] = keys.filter(k => articleCat(k) === 'Assam');
  }
  const cats = Object.keys(effective).filter(c => Array.isArray(effective[c]))
    .map(c => [c, effective[c].length]).sort((a, b) => b[1] - a[1]);
  const lens = keys.map(k => {
    const t = ((articles[k].body || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
    return { k, words: t ? t.split(' ').length : 0 };
  });
  const totalWords = lens.reduce((s, x) => s + x.words, 0);
  const sorted = [...lens].sort((a, b) => b.words - a.words);
  const longest = sorted[0], shortest = sorted[sorted.length - 1];
  return {
    total: keys.length,
    cats,
    totalWords,
    avg: Math.round(totalWords / lens.length),
    longest: [longest.k, articles[longest.k].title, longest.words],
    shortest: [shortest.k, articles[shortest.k].title, shortest.words],
    newest: [keys[keys.length - 1], articles[keys[keys.length - 1]].title],
    oldest: [keys[0], articles[keys[0]].title],
  };
}
function homeIndexSource(order, catLists, subcats, articles, articleCat) {
  const titles = order.map(k => articles[k].title);
  const subs = {};
  order.forEach(k => { if (articles[k].sub && articles[k].sub !== DEFAULT_SUB) subs[k] = articles[k].sub; });
  const stats = computeStats(articles, order, catLists, articleCat);
  return '// Generated by build-perf.js. Hand-edit only order / catLists / subcats,\n'
    + '// then run: node build-perf.js --refresh .\n'
    + '// Lightweight index for homepage/search/categories/statistics.\n'
    + '// Full bodies live in articles-data.js and load on demand (Kapili AI, #admin edit).\n'
    + 'const order=' + JSON.stringify(order) + ';\n'
    + 'const catLists=' + JSON.stringify(catLists) + ';\n'
    + 'const subcats=' + JSON.stringify(subcats) + ';\n'
    + 'const __titles=' + JSON.stringify(titles) + ';\n'
    + 'const __subs=' + JSON.stringify(subs) + ';\n'
    + 'const articles={};\n'
    + 'order.forEach(function(k,i){articles[k]={title:__titles[i],sub:__subs[k]||'
    + JSON.stringify(DEFAULT_SUB) + '};});\n'
    + 'window.__assamStats=' + JSON.stringify(stats) + ';\n';
}
function validate(articles, order, catLists, label) {
  const keys = Object.keys(articles);
  const missing = order.filter(k => !articles[k]);
  const unlisted = keys.filter(k => !order.includes(k));
  const dupes = order.filter((k, i) => order.indexOf(k) !== i);
  const catMissing = Object.values(catLists).filter(Boolean).flat().filter(k => !articles[k]);
  must(!missing.length, label + ': order keys missing from articles: ' + missing.join(','));
  must(!unlisted.length, label + ': articles missing from order: ' + unlisted.join(','));
  must(!dupes.length, label + ': duplicate order keys: ' + dupes.join(','));
  must(!catMissing.length, label + ': catLists keys missing from articles: ' + catMissing.join(','));
  console.log(label + ': ' + keys.length + ' entries (' + (keys.length - META.length)
    + ' articles + ' + META.length + ' meta), order/catLists consistent');
}

const LOADER = `/* --- Lazy full-data loader (build-perf.js) ---
   Homepage/search/categories/statistics run from home-index.js alone.
   Full article bodies (articles-data.js, plus extraData.js/articleImages.js)
   load only when Kapili AI answers, #admin edits an article, or
   whatLinksHere() runs. Article pages themselves are static (/key/). */
window.__fullDataReady=false;
let __fullDataPromise=null;
function __loadScript(src){return new Promise(function(res,rej){const s=document.createElement('script');s.src=src;s.onload=function(){res();};s.onerror=function(){rej(new Error('Failed to load '+src));};document.head.appendChild(s);});}
function ensureFullData(){
  if(window.__fullDataReady) return Promise.resolve();
  if(__fullDataPromise) return __fullDataPromise;
  __fullDataPromise=Promise.all([__loadScript('extraData.js').catch(function(){}),__loadScript('articleImages.js').catch(function(){})])
    .then(function(){return __loadScript('articles-data.js');})
    .then(function(){window.__fullDataReady=true;})
    .catch(function(e){__fullDataPromise=null;throw e;});
  return __fullDataPromise;
}
`;

const STUBS = `<script>
/* Early-click stubs: the shell paints before home-index.js/app.js (defer)
   execute. Queue navigation/search calls and replay them at boot (app.js);
   menu/search-overlay open-close work immediately. */
window.__assamQueue=[];
['renderHome','goKapili','randomArticle','renderRecent','renderStats','renderCategory','searchPage','overlayFilter'].forEach(function(n){
  window[n]=function(){window.__assamQueue.push([n,Array.prototype.slice.call(arguments)]);};
});
function toggleMenu(){document.getElementById('sidebar').classList.toggle('open');document.getElementById('menuoverlay').classList.toggle('show');}
function closeMenu(){document.getElementById('sidebar').classList.remove('open');document.getElementById('menuoverlay').classList.remove('show');}
function openSearch(){var o=document.getElementById('searchoverlay');document.getElementById('q2').value=document.getElementById('q').value;o.classList.add('open');overlayFilter();setTimeout(function(){document.getElementById('q2').focus();},50);}
function closeSearch(){document.getElementById('q').value=document.getElementById('q2').value;document.getElementById('searchoverlay').classList.remove('open');if(typeof filterList==='function')filterList();}
</script>
`;

function buildApp(script) {
  // App code = everything from renderHome to the end of the main script,
  // minus catLists/subcats (now in home-index.js), plus lazy-data gates.
  const start = script.indexOf('\nfunction renderHome');
  must(start >= 0, 'renderHome not found');
  let app = script.slice(start + 1);
  // Drop the service-worker registration line; re-added after boot below.
  app = replaceOnce(app,
    "restoreView();\nif('serviceWorker' in navigator){ navigator.serviceWorker.register('sw.js').catch(()=>{}); }",
    `/* Boot: replay any clicks queued before app.js loaded (see index.html
   stubs). A queued navigation wins over restoreView(); a queued search
   overlay fill runs after restoreView() so the homepage still renders. */
(function(){
  const q=(window.__assamQueue||[]).splice(0);
  const nav=['renderHome','goKapili','randomArticle','renderRecent','renderStats','renderCategory','searchPage'];
  const run=function(item){try{window[item[0]].apply(null,item[1]);}catch(e){}};
  if(q.some(function(item){return nav.indexOf(item[0])>=0;})){ q.forEach(run); }
  else { restoreView(); q.forEach(run); }
})();
if('serviceWorker' in navigator){ navigator.serviceWorker.register('sw.js').catch(()=>{}); }`,
    'boot tail');
  // catLists / subcats move to home-index.js.
  for (const name of ['catLists', 'subcats']) {
    const d = declSlice(app, 'const ' + name + '=', name);
    app = app.slice(0, d.start) + '/* ' + name + ' lives in home-index.js (build-perf.js). */'
      + app.slice(d.end);
  }
  // Kapili: gate the answer computation on full data; prefetch on page open.
  app = replaceOnce(app, '  const words=askWords(q);',
    `  if(!window.__fullDataReady){
    box.innerHTML='<p style="color:#54595f">Kapili AI is loading the articles\\u2026</p>';
    ensureFullData().then(function(){askAssampedia();}).catch(function(){box.innerHTML='<p>Could not load the articles. Check your connection and try again.</p>';});
    return;
  }
  const words=askWords(q);`, 'askAssampedia gate');
  app = replaceOnce(app,
    "  closeMenu(); window.scrollTo({top:0,behavior:'smooth'});\n}\nfunction goKapili(){",
    `  closeMenu(); window.scrollTo({top:0,behavior:'smooth'});
  /* Opening Kapili means a question is likely: fetch bodies in idle time
     so the first answer is instant. Homepage visitors never pay this. */
  if(window.requestIdleCallback) requestIdleCallback(function(){ensureFullData().catch(function(){});},{timeout:2000});
  else setTimeout(function(){ensureFullData().catch(function(){});},300);
}
function goKapili(){`, 'renderKapili prefetch');
  // Statistics: use precomputed stats from home-index.js (identical output,
  // no bodies needed); fall back to the original computation if absent.
  const statsStart = app.indexOf("  const total=order.filter(k=>![\"about\",\"privacy\",\"disclaimers\",\"contact\"].includes(k)).length;");
  must(statsStart >= 0, 'renderStats total anchor not found');
  const rowsLine = "  const rows=cats.map(x=>`<tr><td><a href=\"#\" onclick=\"renderCategory('${x.c}');return false\">${x.c}</a></td><td>${x.n}</td></tr>`).join('');";
  const rowsAt = app.indexOf(rowsLine, statsStart);
  must(rowsAt >= 0, 'renderStats rows anchor not found');
  const hiAt = app.indexOf('  const hi=`<h2>Highlights</h2>', rowsAt);
  must(hiAt >= 0, 'renderStats highlights anchor not found');
  app = app.slice(0, statsStart)
    + `  const _st=window.__assamStats;
  const total=_st?_st.total:order.filter(k=>!["about","privacy","disclaimers","contact"].includes(k)).length;
  const cats=_st?_st.cats.map(x=>({c:x[0],n:x[1]})):Object.keys(catLists).filter(c=>Array.isArray(catLists[c])).map(c=>({c:c,n:catLists[c].length})).sort((a,b)=>b.n-a.n);
`
    + rowsLine + '\n'
    + `  let totalWords,avg,longest,shortest,newest,oldest;
  if(_st){ totalWords=_st.totalWords; avg=_st.avg; longest={k:_st.longest[0],words:_st.longest[2]}; shortest={k:_st.shortest[0],words:_st.shortest[2]}; newest=_st.newest[0]; oldest=_st.oldest[0]; }
  else {
    const keys=order.filter(k=>!["about","privacy","disclaimers","contact"].includes(k));
    const lens=keys.map(k=>{const t=((articles[k].body||'').replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ').trim());return {k:k,words:t?t.split(' ').length:0};});
    totalWords=lens.reduce((s,x)=>s+x.words,0);
    const sorted=[...lens].sort((a,b)=>b.words-a.words);
    longest=sorted[0]; shortest=sorted[sorted.length-1];
    avg=Math.round(totalWords/lens.length);
    newest=keys[keys.length-1]; oldest=keys[0];
  }
`
    + app.slice(hiAt);
  // Admin edit + what-links-here need bodies: load on demand, then re-run.
  app = replaceOnce(app, 'function adminEdit(k){\n  const a=articles[k]; if(!a) return;',
    `function adminEdit(k){
  if(!window.__fullDataReady){
    const e=document.getElementById('admErr'); if(e) e.textContent='Loading article data\\u2026';
    ensureFullData().then(function(){const e2=document.getElementById('admErr'); if(e2) e2.textContent=''; adminEdit(k);})
      .catch(function(){const e3=document.getElementById('admErr'); if(e3) e3.textContent='Could not load article data. Check your connection and try Edit again.';});
    return;
  }
  const a=articles[k]; if(!a) return;`, 'adminEdit gate');
  app = replaceOnce(app, 'function whatLinksHere(){\n  const title=window._lastTitle||\'Assam\';',
    `function whatLinksHere(){
  const title=window._lastTitle||'Assam';
  if(!window.__fullDataReady){
    document.getElementById('article').innerHTML='<h1>Pages that link to "'+title+'"</h1><div class="sub">From Assampedia, the free Assam encyclopedia</div><p>Loading articles\\u2026</p>';
    ensureFullData().then(function(){whatLinksHere();}).catch(function(){document.getElementById('article').innerHTML='<h1>Pages that link to "'+title+'"</h1><p>Could not load the articles. Check your connection and try again.</p>';});
    return;
  }`, 'whatLinksHere gate');
  // Admin publish instructions point at the new files.
  app = replaceOnce(app,
    "return '// Replace the existing \"'+key+'\" entry in the articles object with:\\n'+entry+',\\n// The key stays in order and in its category list, so no order or category change is needed.';",
    "return '// Replace the existing \"'+key+'\" entry in articles-data.js with:\\n'+entry+',\\n// The key stays in order and in its category list, so no order or category change is needed.\\n// Then run: node build-perf.js --refresh . and bump the CACHE version in sw.js.';",
    'adminCodeFor edit text');
  app = replaceOnce(app,
    "return '// 1) Add this entry to the articles object (just before the closing };):\\n'+entry+',\\n// 2) Append \"'+key+'\" to the end of the order array.\\n// 3) Append \"'+key+'\" to catLists[\"'+cat+'\"].';",
    "return '// 1) Add this entry to articles-data.js (just before the closing };):\\n'+entry+',\\n// 2) Append \"'+key+'\" to the end of the order array in home-index.js.\\n// 3) Append \"'+key+'\" to catLists[\"'+cat+'\"] in home-index.js.\\n// 4) Run: node build-perf.js --refresh . and bump the CACHE version in sw.js.';",
    'adminCodeFor add text');
  // Leaflet CSS was render-blocking in <head> for a map that only the
  // (redirected) in-page article view used; load it with the map instead.
  app = replaceOnce(app, '  if(window.L) draw();',
    `  if(!document.querySelector('link[href*="leaflet"]')){const l=document.createElement('link');l.rel='stylesheet';l.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';document.head.appendChild(l);}
  if(window.L) draw();`, 'leaflet css lazy');
  return LOADER + app;
}

function fromMonolith(srcPath, outDir) {
  const html = fs.readFileSync(srcPath, 'utf8');
  const mainAt = html.indexOf('<script>\nconst articles=');
  must(mainAt >= 0, 'main script (const articles) not found in ' + srcPath);
  const scriptEnd = html.lastIndexOf('</script>');
  const script = html.slice(mainAt + '<script>\n'.length, scriptEnd);

  // --- articles-data.js: verbatim articles object + inline image additions.
  const renderHomeAt = script.indexOf('\nfunction renderHome');
  must(renderHomeAt >= 0, 'renderHome not found');
  const orderDecl = declSlice(script, 'const order=', 'order');
  const dataPart = script.slice(0, orderDecl.start).replace(/\s+$/, '');
  must(dataPart.startsWith('const articles={'), 'articles object anchor mismatch');
  const articlesData = '// Full article bodies. Loaded lazily by app.js (Kapili AI / #admin edit /\n'
    + '// what-links-here); the homepage itself runs from home-index.js.\n'
    + '// Add new entries just before the closing }; of the object below, append the\n'
    + '// key to order + catLists in home-index.js, then: node build-perf.js --refresh .\n'
    + 'window.__articlesFull=' + dataPart.slice('const articles='.length) + '\n'
    + '(function(){var full=window.__articlesFull;for(var k in full){'
    + 'if(articles[k])Object.assign(articles[k],full[k]);else articles[k]=full[k];}})();\n';

  // --- Evaluate data declarations to build home-index.js + validate.
  const catDecl = declSlice(script, 'const catLists=', 'catLists');
  const subDecl = declSlice(script, 'const subcats=', 'subcats');
  const ctx = evalIn(
    dataPart + ';\n' + orderDecl.text + ';\n' + catDecl.text + ';\n' + subDecl.text
    + ';\nthis.__x={articles:articles,order:order,catLists:catLists,subcats:subcats};');
  const { articles, order, catLists, subcats } = ctx.__x;
  validate(articles, order, catLists, 'monolith');
  const homeIndex = homeIndexSource(order, catLists, subcats, articles,
    extractArticleCat(script, catLists));

  // --- app.js
  const app = buildApp(script);

  // --- index.html shell: everything before the CDN data scripts, verbatim,
  // minus render-blocking Leaflet CSS, plus stubs + defer scripts + loading.
  const cdnAt = html.indexOf('<script src="https://cdn.jsdelivr.net/gh/sauravhhh/Assampedia@main/extraData.js"></script>');
  must(cdnAt >= 0 && cdnAt < mainAt, 'extraData CDN script anchor not found');
  let shell = html.slice(0, cdnAt);
  shell = replaceOnce(shell,
    '<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">\n', '',
    'leaflet css link');
  shell = replaceOnce(shell, '<main class="article" id="article"></main>',
    '<main class="article" id="article"><h1>Welcome to Assampedia</h1>'
    + '<div class="sub">The free Assam encyclopedia — not affiliated with Wikipedia or Wikimedia.</div>'
    + '<p>Loading articles…</p>'
    + '<noscript><p>Assampedia needs JavaScript for search and categories. '
    + 'Articles are also available at addresses like <a href="/assam/">assampedia.com/assam/</a>.</p></noscript></main>',
    'article placeholder');
  const indexHtml = shell + STUBS
    + '<script defer src="home-index.js"></script>\n'
    + '<script defer src="app.js"></script>\n'
    + '</body>\n</html>\n';

  // --- sw.js: same network-first strategy, precache the split shell files.
  const sw = "const CACHE = 'assampedia-v19';\n"
    + "const FILES = ['./', './index.html', './home-index.js', './app.js', './manifest.json', './icon-192.png', './icon-512.png'];\n"
    + "self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });\n"
    + "self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });\n"
    + "self.addEventListener('fetch', e => {\n"
    + "  if (e.request.method !== 'GET') return;\n"
    + "  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(cache => cache.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));\n"
    + "});\n";

  fs.mkdirSync(outDir, { recursive: true });
  const files = {
    'index.html': indexHtml, 'app.js': app, 'home-index.js': homeIndex,
    'articles-data.js': articlesData, 'sw.js': sw,
  };
  for (const [name, content] of Object.entries(files)) {
    fs.writeFileSync(path.join(outDir, name), content);
    console.log(name + ': ' + Buffer.byteLength(content) + ' bytes');
  }
}

function refresh(dir) {
  const homePath = path.join(dir, 'home-index.js');
  const dataPath = path.join(dir, 'articles-data.js');
  must(fs.existsSync(homePath), homePath + ' not found');
  must(fs.existsSync(dataPath), dataPath + ' not found');
  const homeCtx = evalIn(fs.readFileSync(homePath, 'utf8')
    + ';\nthis.__x={order:order,catLists:catLists,subcats:subcats};');
  const { order, catLists, subcats } = homeCtx.__x;
  // articles-data.js merges into `articles` and touches `articleImages`;
  // provide both so it can run standalone here.
  const dataCtx = evalIn(fs.readFileSync(dataPath, 'utf8'), { articles: {}, articleImages: {} });
  const articles = dataCtx.__articlesFull;
  must(articles && typeof articles === 'object', 'window.__articlesFull not found in articles-data.js');
  validate(articles, order, catLists, 'refresh');
  const appPath = path.join(dir, 'app.js');
  must(fs.existsSync(appPath), appPath + ' not found (needed for articleCat)');
  const out = homeIndexSource(order, catLists, subcats, articles,
    extractArticleCat(fs.readFileSync(appPath, 'utf8'), catLists));
  fs.writeFileSync(homePath, out);
  console.log('home-index.js regenerated: ' + Buffer.byteLength(out) + ' bytes');
  console.log('Reminder: update SITE_UPDATED in app.js + footer date in index.html, bump CACHE in sw.js.');
}

const args = process.argv.slice(2);
if (args[0] === '--from-monolith' && args[1] && args[2] === '--out' && args[3]) {
  fromMonolith(args[1], args[3]);
} else if (args[0] === '--refresh' && args[1]) {
  refresh(args[1]);
} else {
  console.error('Usage:\n  node build-perf.js --from-monolith <old-index.html> --out <dir>\n  node build-perf.js --refresh <dir>');
  process.exit(1);
}
