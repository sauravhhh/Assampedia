/* --- Lazy full-data loader (build-perf.js) ---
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
function renderHome(){
  const _prevView3=window._currentView; window._currentView='home'; window._currentKey=null; window._lastTitle='Assampedia';
  try{ localStorage.setItem('assampedia-view', JSON.stringify({type:'home'})); }catch(e){}
  if(location.hash){ history.replaceState(null,'',location.pathname+location.search); }
  const meta=['about','privacy','disclaimers','contact'];
  const total=order.filter(k=>!meta.includes(k)).length;
  const cats=['Districts','Cities','Nature and wildlife','Culture and festivals','History and people','Assamese cuisine','Transport','Politics','Parliamentary constituency','Tourist destinations','Assembly constituency','Guwahati localities','Ethnic groups','Languages'];
  const palette=[['#1b6b3a','#e4f2e7'],['#1d6fa5','#e3f0f8'],['#2e7d32','#e6f4e3'],['#c2437a','#fbe7f0'],['#c0532b','#fbe9e0'],['#b7791f','#fdf3da'],['#0f766e','#dff3f0'],['#7c4dbd','#efe8fb'],['#2563eb','#e4ebfd'],['#d97706','#fdf0d5'],['#9333ea','#f3e8fd'],['#db2777','#fce4f1'],['#059669','#dcf5ec'],['#b91c1c','#fde8e8']];
  const catLinks=cats.map((c,i)=>`<a class="cattile" style="--c:${palette[i][0]};--bg:${palette[i][1]}" href="#" onclick="renderCategory('${c}');return false"><span>${c}</span><b>${catLists[c].length}</b></a>`).join('');
  const feat=[
    ['assam','Brahmaputra and Barak valleys.','#1b6b3a','#e4f2e7'],
    ['kaziranga','Home of the one-horned rhino.','#2e7d32','#e9f6e4'],
    ['bihu','Spring festival, Assamese New Year.','#b7791f','#fdf3da'],
    ['kamakhya','Temple on Nilachal Hill, Guwahati.','#c0532b','#fbe9e0']
  ].map(f=>`<a class="feattile" style="--c:${f[2]};--bg:${f[3]}" href="/${f[0]}/"><b>${articles[f[0]].title}</b><span>${f[1]}</span><span class="featgo">\u2192</span></a>`).join('');
  const recent=order.filter(k=>!meta.includes(k)).slice(-8).reverse().map((k,i)=>`<li><a href="/${k}/"><span class="rnum" style="--c:${palette[i][0]};--bg:${palette[i][1]}">${i+1}</span><span>${articles[k].title}</span></a></li>`).join('');
  document.getElementById('article').innerHTML=`
  <section class="homehero">
    <div class="herodots" aria-hidden="true"><i style="background:#1b6b3a"></i><i style="background:#e9a13b"></i><i style="background:#c0532b"></i><i style="background:#1d6fa5"></i><i style="background:#c2437a"></i></div>
    <h1>Welcome to Assampedia</h1>
    <p class="homeintro">The free encyclopedia of Assam \u2014 its land, people, culture and history.</p>
    <div class="homestats" aria-label="Assampedia at a glance">
      <div><b style="color:#1b6b3a">${total.toLocaleString('en-IN')}</b><span>articles</span></div>
      <div><b style="color:#b7791f">${cats.length}</b><span>categories</span></div>
      <div><b style="color:#1d6fa5">${SITE_UPDATED.replace(' December ',' Dec ')}</b><span>last updated</span></div>
    </div>
    <div class="homeactions">
      <button type="button" class="homebtn amber" onclick="randomArticle()">Random article</button>
      <button type="button" class="homebtn blue" onclick="closeMenu();goKapili()">Ask Kapili AI</button>
      <a class="homebtn rust" href="/assammap/">Map of Assam</a>
    </div>
    <p class="heronote">Not affiliated with Wikipedia or Wikimedia.</p>
  </section>
  <h2 class="homesec" style="--c:#1b6b3a">Featured</h2>
  <div class="featgrid">${feat}</div>
  <h2 class="homesec" style="--c:#b7791f">Browse by category</h2>
  <nav class="catgrid" aria-label="Browse by category">${catLinks}</nav>
  <h2 class="homesec" style="--c:#c0532b">Recently added</h2>
  <ol class="recentlist">${recent}</ol>
  <p class="homemore"><a href="#" onclick="renderRecent();return false">See all recently added \u2192</a></p>
  <h2 class="homesec" style="--c:#1d6fa5">Explore</h2>
  <div class="exploregrid">
    <a class="exploretile" style="--c:#1b6b3a;--bg:#e4f2e7" href="/assammap/"><b>Map of Assam</b><span>Districts and places</span></a>
    <a class="exploretile" style="--c:#b7791f;--bg:#fdf3da" href="#" onclick="randomArticle();return false"><b>Random article</b><span>Discover something new</span></a>
    <a class="exploretile" style="--c:#1d6fa5;--bg:#e3f0f8" href="#" onclick="renderStats();return false"><b>Statistics</b><span>Assampedia in numbers</span></a>
    <a class="exploretile" style="--c:#c2437a;--bg:#fbe7f0" href="/about/"><b>About</b><span>What Assampedia is</span></a>
  </div>`;
  window._lastArticle=document.getElementById('article').innerHTML;
  (document.getElementById('tab-article')||{}).className='on';
  closeMenu(); window.scrollTo(0,0);
}
function wiki(s){
  const esc=s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const titles={}; Object.keys(articles).forEach(k=>{titles[articles[k].title.toLowerCase()]=k;});
  const alias={brahmaputra:'brahmaputra',kaziranga:'kaziranga',kamakhya:'kamakhya'};
  function linkKey(t){
    const low=t.trim().toLowerCase();
    if(titles[low]) return titles[low];
    const nk=low.replace(/[^a-z0-9]/g,'');
    if(articles[nk]) return nk;
    if(alias[nk]) return alias[nk];
    return null;
  }
  function inline(x){
    x=x.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g,(m,t,txt)=>{const k=linkKey(t); return k?`<a href="/${k}/">${txt}</a>`:txt;});
    x=x.replace(/\[\[([^\]]+)\]\]/g,(m,t)=>{const k=linkKey(t); return k?`<a href="/${k}/">${t}</a>`:t;});
    x=x.replace(/'''(.+?)'''/g,'<b>$1</b>');
    x=x.replace(/''(.+?)''/g,'<i>$1</i>');
    return x;
  }
  const lines=esc.split('\n'); let html=''; let para=[]; let list=null; let table=null;
  function flushPara(){ if(para.length){ html+='<p>'+inline(para.join(' '))+'</p>'; para=[]; } }
  function flushList(){ if(list){ html+='<'+list.tag+'>'+list.items.map(i=>'<li>'+inline(i)+'</li>').join('')+'</'+list.tag+'>'; list=null; } }
  function tableCells(line){ return line.split('|').map(c=>c.trim()).filter((c,i,arr)=>!(i===0&&c==='')&&!(i===arr.length-1&&c==='')); }
  function flushTable(){
    if(!table) return;
    const rowHtml=(cells,tag)=>'<tr>'+cells.map(c=>'<'+tag+'>'+inline(c)+'</'+tag+'>').join('')+'</tr>';
    html+='<table class="wikitable">';
    if(table.head.length) html+='<thead>'+table.head.map(c=>rowHtml(c,'th')).join('')+'</thead>';
    if(table.body.length) html+='<tbody>'+table.body.map(c=>rowHtml(c,'td')).join('')+'</tbody>';
    html+='</table>';
    table=null;
  }
  lines.forEach(ln=>{
    const line=ln.trim();
    if(!line){ flushPara(); flushList(); flushTable(); return; }
    if(/^-{3,}$/.test(line.replace(/[\s|:]/g,''))){
      if(table){ table.split=true; } else { flushPara(); flushList(); html+='<hr>'; }
      return;
    }
    if(line.indexOf('|')===0&&line.slice(1).indexOf('|')>=0){
      flushPara(); flushList();
      if(!table) table={head:[],body:[],split:false};
      (table.split?table.body:table.head).push(tableCells(line));
      return;
    }
    flushTable();
    let m=line.match(/^===\s*(.+?)\s*===$/);
    if(m){ flushPara(); flushList(); html+='<h3>'+inline(m[1])+'</h3>'; return; }
    m=line.match(/^==\s*(.+?)\s*==$/);
    if(m){ flushPara(); flushList(); html+='<h2>'+inline(m[1])+'</h2>'; return; }
    if(line.startsWith('* ')){ flushPara(); if(!list||list.tag!=='ul'){ flushList(); list={tag:'ul',items:[]}; } list.items.push(line.slice(2)); return; }
    if(line.startsWith('# ')){ flushPara(); if(!list||list.tag!=='ol'){ flushList(); list={tag:'ol',items:[]}; } list.items.push(line.slice(2)); return; }
    flushList(); para.push(line);
  });
  flushPara(); flushList(); flushTable();
  return html;
}
function wikiTables(html){
  if(html.indexOf('|')<0) return html;
  const lines=html.split('\n'); const out=[]; let table=null;
  function rowHtml(cells,tag){ return '<tr>'+cells.map(c=>'<'+tag+'>'+c+'</'+tag+'>').join('')+'</tr>'; }
  function cells(line){ return line.split('|').map(c=>c.trim()).filter((c,i,arr)=>!(i===0&&c==='')&&!(i===arr.length-1&&c==='')); }
  function flush(){
    if(!table) return;
    let h='<table class="wikitable">';
    if(table.head.length) h+='<thead>'+table.head.map(c=>rowHtml(c,'th')).join('')+'</thead>';
    if(table.body.length) h+='<tbody>'+table.body.map(c=>rowHtml(c,'td')).join('')+'</tbody>';
    h+='</table>';
    out.push(h);
    table=null;
  }
  for(const ln of lines){
    const line=ln.trim();
    if(/^-{3,}$/.test(line.replace(/[\s|:]/g,''))){
      if(table){ table.split=true; } else { flush(); out.push(ln); }
      continue;
    }
    if(line.indexOf('|')===0&&line.slice(1).indexOf('|')>=0){
      if(!table) table={head:[],body:[],split:false};
      (table.split?table.body:table.head).push(cells(line));
      continue;
    }
    flush(); out.push(ln);
  }
  flush();
  return out.join('\n');
}
const SITE_UPDATED="26 December 2026";
function relSubtitle(k){
  const b=articles[k].body;
  const h=(b.includes('<h2>')||b.includes('<p>'))?b:wiki(b);
  const m=h.match(/<p>(.*?)<\/p>/);
  if(!m) return '';
  let txt=m[1].replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
  const dot=txt.indexOf('. ');
  if(dot>0) txt=txt.slice(0,dot+1);
  return txt.length>100?txt.slice(0,100)+'…':txt;
}
function relatedKeys(key){
  const noBox=['about','privacy','disclaimers','contact'];
  const stop=new Set(['of','and','in','the','for','at','on','by','a','an']);
  const words=s=>s.toLowerCase().split(/[^a-z0-9]+/).filter(w=>w && !stop.has(w));
  const titleWords={}; Object.keys(articles).forEach(k=>{titleWords[k]=new Set(words(articles[k].title));});
  const myWords=titleWords[key];
  const pairOk=r=>!['State','Country'].includes(r[0]) && !['Assam','India'].includes(r[1]);
  const myPairs=new Set(articles[key].info.filter(pairOk).map(r=>(r[0]+'='+r[1]).toLowerCase()));
  const myLists=Object.keys(catLists).filter(s=>Array.isArray(catLists[s]) && catLists[s].includes(key));
  const scored=[];
  order.forEach((k,idx)=>{
    if(k===key||noBox.includes(k)||k==='assammap') return;
    let s=0;
    myLists.forEach(lst=>{ if(catLists[lst].includes(k)) s+=4; });
    titleWords[k].forEach(w=>{ if(myWords.has(w)) s+=2; });
    articles[k].info.forEach(r=>{ if(pairOk(r) && myPairs.has((r[0]+'='+r[1]).toLowerCase())) s+=2; });
    scored.push({k:k,s:s,i:idx});
  });
  scored.sort((a,b)=>b.s-a.s||a.i-b.i);
  return scored.map(x=>x.k);
}
function fixArticleLinks(){
  document.querySelectorAll('#article a[onclick]').forEach(a=>{
    const oc=a.getAttribute('onclick')||'';
    const m=oc.match(/^render\('([a-z0-9]+)'\)/);
    if(m){ a.href='/'+m[1]+'/'; a.removeAttribute('onclick'); }
  });
}
function render(key){
  location.replace(key + '/');
  return;
  const a=articles[key];
  document.querySelectorAll('#nav a').forEach(x=>x.classList.toggle('on',x.dataset.k===key));
  let info=a.info.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('');
  const noBox=['about','privacy','disclaimers','contact'];
  const catLinks=[...new Set(['Assam',articleCat(key),'North-East India'])].map(c=>`<a href="#" onclick="renderCategory('${c}');return false">${c}</a>`).join('<br>');
  const seeAlsoKeys=relatedKeys(key);
  const imgRow=(typeof articleImages!=='undefined'&&articleImages[key])?`<tr><td colspan="2" style="padding:0;width:100%"><img src="${articleImages[key].src}" alt="${articleImages[key].alt}" loading="lazy"><div class="cap">${articleImages[key].cap}</div></td></tr>`:'';
  const infoTable=noBox.includes(key)?'':`<table class="infobox"><tr><th colspan="2">${a.title}</th></tr>${imgRow}${info}</table>`;
  const bodyHtml=wikiTables((a.body.includes('<h2>')||a.body.includes('<p>'))?a.body:wiki(a.body));
  document.getElementById('article').innerHTML=`<h1>${a.title}</h1><div class="sub">${a.sub}</div>${infoTable}${bodyHtml}${(typeof extraData!=='undefined'?extraData[key]:'')||''}<h2>References</h2><p class="refs">General reference notes for Assampedia readers: district and park facts follow standard public sources; for official figures, see the Government of Assam and the Archaeological Survey of India.</p><div class="catbox"><b>Categories:</b><br>${catLinks}</div><button class="lastupd" onclick="alert('No page history is kept on this Assampedia demo.');return false"><span class="lu-left"><svg viewBox="0 0 24 24" fill="none" stroke="#54595f" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg> Last updated ${SITE_UPDATED}</span><span class="lu-chev">›</span></button><h2 class="relhead">Related articles</h2><div class="relcards">${seeAlsoKeys.slice(0,4).map(k=>{const im=(typeof articleImages!=='undefined'&&articleImages[k])?`<img src="${articleImages[k].src}" alt="">`:`<div class="relthumb"><svg viewBox="0 0 24 24" fill="none" stroke="#72777d" stroke-width="1.5"><rect x="3" y="4" width="18" height="16" rx="1"/><circle cx="9" cy="9" r="2"/><path d="M21 17l-5-5-4 4-3-3-4 4"/></svg></div>`;return `<a class="relcard" href="/${k}/">${im}<div><b>${articles[k].title}</b><span>${relSubtitle(k)}</span></div></a>`;}).join('')}</div>`;
  window._currentKey=key; interlink(); fixArticleLinks();
  if(noBox.includes(key)){ ['.catbox','.lastupd','.relhead','.relcards'].forEach(s=>{const el=document.querySelector('#article '+s); if(el) el.remove();}); }
  window._lastArticle=document.getElementById('article').innerHTML; window._lastTitle=a.title; window._currentKey=key;
  try{ localStorage.setItem('assampedia-view', JSON.stringify({type:'article',key:key})); }catch(e){}
  const _prevView=window._currentView; window._currentView='article:'+key;
  const _q=document.getElementById('q'); if(_q) _q.value=''; const _q2=document.getElementById('q2'); if(_q2) _q2.value=''; const _o=document.getElementById('searchoverlay'); if(_o) _o.classList.remove('open'); const _or=document.getElementById('overlayresults'); if(_or) _or.innerHTML='';
  if(_prevView && _prevView.startsWith('search:')){ history.replaceState(null,'','#'+key); } else if(location.hash.slice(1)!==key) location.hash=key;
  (document.getElementById('tab-article')||{}).className='on';
  document.getElementById('sidebar').classList.remove('open'); document.getElementById('menuoverlay').classList.remove('show'); document.getElementById('searchresults').style.display='none';
  if(key==='assammap') initAssamMap();
  window.scrollTo({top:0,behavior:'smooth'});
}

/* catLists lives in home-index.js (build-perf.js). */
/* subcats lives in home-index.js (build-perf.js). */
function articleCat(k){
  for(const c of ["Districts","Cities","Nature and wildlife","Culture and festivals","History and people","Assamese cuisine","Transport","Tourist destinations","Parliamentary constituency","Assembly constituency","Politics","Guwahati localities","Ethnic groups","Languages","Education","Rivers"]) if(catLists[c].includes(k)) return c;
  return "Assam";
}
catLists["Assam"]=order.filter(k=>!["about","privacy","disclaimers","contact"].includes(k)&&articleCat(k)==="Assam");
function renderRecent(){
  try{ localStorage.setItem('assampedia-view', JSON.stringify({type:'recent'})); }catch(e){}
  const _prevView3=window._currentView; window._currentView='recent';
  if(_prevView3 && _prevView3.startsWith('search:')){ history.replaceState(null,'','#recent'); } else if(location.hash.slice(1)!=='recent') location.hash='recent';
  const meta=["about","privacy","disclaimers","contact"];
  const list=order.filter(k=>!meta.includes(k)).slice(-20).reverse();
  document.getElementById('article').innerHTML=`<h1>Recently added</h1><div class="sub">From Assampedia, the free Assam encyclopedia</div><p>The ${list.length} most recently added articles, newest first.</p><ul>${list.map(k=>`<li><a href="/${k}/">${articles[k].title}</a></li>`).join('')}</ul>`;
  (document.getElementById('tab-article')||{}).className='';
  closeMenu(); window.scrollTo({top:0,behavior:'smooth'});
}
const ASK_STOP=new Set(['who','is','the','of','a','an','and','or','in','on','at','to','for','was','were','are','what','when','where','which','how','did','does','do','by','from','with','about','tell','me','name','list','give','as','it','its','that','this','there','here','whose','whom','wrote','written','author']);
const ASK_GENERIC=new Set(['assam','assamese']);
const ASK_MOD=new Set(['first','earliest','current','present','now','since','largest','biggest','oldest','longest','highest','smallest','famous','best','top','total','many','number']);
const ASK_SYN={first:['first','earliest'],earliest:['earliest','first'],current:['current','present','now','since'],cm:['cm','chief','minister'],king:['king','ruler','monarch'],capital:['capital'],largest:['largest','biggest'],oldest:['oldest','earliest','first'],river:['river'],language:['language']};
function askWords(q){
  const base=q.toLowerCase().replace(/[^a-z0-9\s]/g,' ').split(/\s+/).filter(w=>w.length>1&&!ASK_STOP.has(w));
  const out=new Set(base);
  base.forEach(w=>{ if(ASK_SYN[w]) ASK_SYN[w].forEach(x=>out.add(x)); });
  return [...out];
}
function askCount(text,w){
  const m=text.match(new RegExp('\\b'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b','g'));
  return m?m.length:0;
}
function askProse(html){
  html=html.replace(/^\s*\|[^\n]*$/gm,' ').replace(/^\s*-{3,}\s*$/gm,' ');
  const d=document.createElement('div'); d.innerHTML=html;
  d.querySelectorAll('table,.infobox').forEach(e=>e.remove());
  d.querySelectorAll('p,li').forEach(e=>e.append(' '));
  d.querySelectorAll('h2,h3').forEach(e=>e.append('. '));
  return d.textContent||'';
}
const ASK_ROLE=new Set(['founded','wrote','written','composed','built','established','started','created','led','ruled','invented','discovered','introduced','authored','designed']);
const ASK_REASON=['because','due to','as a result','so that','in order to','best known for','known for','famous for'];
const ASK_SUP=['largest','biggest','longest','highest','oldest','smallest'];
const ASK_LOCAT=new Set(['in','on','at','near','island','district','state','city','town','river','bank','valley','assam','india','located','situated','lies','region','area']);
const ASK_LISTCAT={'national park':'National parks','district':'Districts','river':'Rivers','festival':'Festivals','city':'Cities','language':'Languages','ethnic group':'Ethnic groups','tourist destination':'Tourist destinations','tourist place':'Tourist destinations'};
const ASK_REC_PLACES=['guwahati','kaziranga','majuli','kamakhya','manas','sivasagar'];
function askWordIn(sl,w){
  w=(w||'').toLowerCase();
  const forms=[w,w+'s',w+'es'];
  if(w.endsWith('s')) forms.push(w.slice(0,-1));
  if(w.endsWith('ies')) forms.push(w.slice(0,-3)+'y');
  for(const f of forms){ if(new RegExp('\\b'+f.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b').test(sl)) return true; }
  return false;
}
function askSing(w){ w=(w||'').toLowerCase(); if(w.endsWith('ies')&&w.length>3) return w.slice(0,-3)+'y'; if(w.endsWith('s')&&w.length>1) return w.slice(0,-1); return w; }
function askSents(text){ return text.split(/(?<=[.!?])\s+/).filter(x=>x.length>20); }
function askBox(main,src){ return '<div style="background:#f8f9fa;border:1px solid #a2a9b1;padding:12px;margin:10px 0">'+main+(src?'<p style="margin:8px 0 0;font-size:13px;color:#54595f">'+src+'</p>':'')+'</div>'; }
function askLink(k){ return '<a href="/'+k+'/">'+articles[k].title+'</a>'; }
function askCatWords(ql,extra){
  return ql.replace(/[^a-z0-9\s]/g,' ').split(/\s+/).filter(w=>w.length>1&&!ASK_STOP.has(w)&&!ASK_GENERIC.has(w)&&!(extra&&extra.has(w)));
}
function askCountNum(sl,catWords){
  const toks=sl.split(/[^a-z0-9,]+/).filter(Boolean);
  const units=new Set(['km','m','metre','metres','meter','meters','sq','kg','g','mg','cm','mm','ft','feet','inch','inches','acre','acres','hectare','hectares','litre','litres','liter','liters','percent','crore','lakh']);
  const idWords=new Set(['nh','sh','waterway','highway','route','road','no','number','section','chapter','part','act','rule']);
  for(let i=0;i<toks.length;i++){
    const t=toks[i];
    let isNum=false,isYear=false;
    if(/^\d[\d,]*$/.test(t)){
      isNum=true;
      const v=parseInt(t.replace(/,/g,''),10);
      if(/^\d{4}$/.test(t)&&v>=1000&&v<=2099) isYear=true;
    }
    if(!isNum||isYear) continue;
    if(i>0&&idWords.has(toks[i-1])) continue;
    if(i+1<toks.length&&units.has(toks[i+1])) continue;
    const win=toks.slice(i+1,i+5);
    if(catWords.every(w=>win.some(x=>askWordIn(x,w)))) return true;
  }
  return false;
}
function askAssampedia(){
  const inp=document.getElementById('askq');
  const box=document.getElementById('askanswer');
  if(!box) return;
  const q=(inp?inp.value:'').trim();
  if(!q){ box.innerHTML='<p style="color:#54595f">Type a question above.</p>'; return; }
  if(!window.__fullDataReady){
    box.innerHTML='<p style="color:#54595f">Kapili AI is loading the articles\u2026</p>';
    ensureFullData().then(function(){askAssampedia();}).catch(function(){box.innerHTML='<p>Could not load the articles. Check your connection and try again.</p>';});
    return;
  }
  const words=askWords(q);
  if(!words.length){ box.innerHTML='<p style="color:#54595f">Try a question with a name or a place, for example "Who is the first king of Assam?"</p>'; return; }
  const ql=q.toLowerCase();
  const hasFirst=/\bfirst\b/.test(ql);
  const hasCurrent=/\bcurrent\b/.test(ql)||/\bcm\b/.test(ql);
  const hasCapital=/\bcapital\b/.test(ql);
  const META=['about','privacy','disclaimers','contact'];
  const noCover='<p>No article on Assampedia covers this yet. Try the search box above, or ask about a person, place or event in Assam.</p>';
  const docs=[];
  let oi=0;
  for(const k of order){
    const myOi=oi++;
    if(META.includes(k)) continue;
    const a=articles[k];
    const text=askProse(a.body).replace(/\s+/g,' ');
    docs.push({k:k,oi:myOi,title:a.title,titleL:a.title.toLowerCase(),body:text.toLowerCase(),sents:askSents(text),firstSent:(text.split(/(?<=[.!?])\s+/)[0]||'')});
  }
  const baseWords=ql.replace(/[^a-z0-9\s]/g,' ').split(/\s+/).filter(w=>w.length>1&&!ASK_STOP.has(w));
  const distinctive=baseWords.filter(w=>w.length>=6&&!ASK_GENERIC.has(w)&&!ASK_MOD.has(w));
  for(const w of distinctive){
    let df=0;
    for(const d of docs){ if(askCount(d.titleL,w)>0||askCount(d.body,w)>0){ df++; break; } }
    if(df===0){ box.innerHTML=noCover; return; }
  }
  let scored=[];
  const subjSet=new Set();
  for(const w of askCatWords(ql,null)){ subjSet.add(w); subjSet.add(askSing(w)); subjSet.add(w+'s'); }
  for(const d of docs){
    let sc=0, spec=0;
    const tWords=d.titleL.split(/[^a-z0-9]+/).filter(w=>w&&!ASK_STOP.has(w));
    if(tWords.length&&tWords.every(tw=>subjSet.has(tw))) sc+=30;
    if(d.oi<30) sc+=5;
    for(const w of words){
      if(ASK_MOD.has(w)) continue;
      const gen=ASK_GENERIC.has(w);
      const tb=askCount(d.titleL,w), bb=askCount(d.body,w);
      if(tb>0) sc+=gen?2:12;
      if(!gen) sc+=Math.min(bb,3);
      if(!gen){ spec+=Math.min(bb,3)+(tb>0?4:0); }
    }
    if(hasFirst&&d.body.includes('earliest known king')) sc+=50;
    else if(hasFirst&&d.firstSent.toLowerCase().includes('earliest')) sc+=20;
    if(hasCurrent&&(d.body.includes('has been chief minister')||d.body.includes('is the chief minister'))) sc+=50;
    if(hasCurrent&&d.firstSent.toLowerCase().includes('was chief minister')) sc-=20;
    if(hasCapital&&/is the capital of/.test(d.firstSent.toLowerCase())) sc+=40;
    if(sc>0) scored.push([sc,spec,d.k]);
  }
  scored.sort((x,y)=>(y[0]-x[0])||(y[1]-x[1]));
  const topKey=(scored.length&&scored[0][1]>0)?scored[0][2]:null;
  const topDoc=topKey?docs.find(d=>d.k===topKey):null;
  const showAns=(best,key,relKeys)=>{
    const rel=(relKeys||[]).filter(k=>k!==key).slice(0,3);
    box.innerHTML=askBox('<p style="margin:0 0 8px"><b>Answer:</b> '+best+'</p>','Source: '+askLink(key)+(rel.length?' &middot; Also see: '+rel.map(k=>askLink(k)).join(', '):''));
    window.scrollTo({top:0,behavior:'smooth'});
  };
  const needTop=()=>{ if(!topDoc){ box.innerHTML=noCover; return false; } return true; };
  const isRec=(/\bbest\b/.test(ql)||/\btop\b/.test(ql)||/\bfamous\b/.test(ql)||/must-?visit/.test(ql))&&(/\bplaces?\b/.test(ql)||/\bvisits?\b/.test(ql)||/\btourist\b/.test(ql)||/\btrips?\b/.test(ql)||/\bsee\b/.test(ql));
  if(isRec){
    const picks=ASK_REC_PLACES.filter(k=>articles[k]);
    if(picks.length){
      const items=picks.map(k=>'<li>'+askLink(k)+'</li>').join('');
      box.innerHTML=askBox('<p style="margin:0 0 8px"><b>Answer:</b> Here are some of the best places to visit in Assam:</p><ul style="margin:0;padding-left:20px">'+items+'</ul>','Each place links to its Assampedia article.');
      window.scrollTo({top:0,behavior:'smooth'});
      return;
    }
  }
  const isCount=/\btotal\b/.test(ql)||/\bhow many\b/.test(ql)||/\bnumber of\b/.test(ql);
  if(isCount){
    const cat=askCatWords(ql,new Set(['total','many','number','count']));
    if(!cat.length){ box.innerHTML=noCover; return; }
    let best=null,bestSc=-1,bestKey=null;
    const catSing=cat.map(askSing);
    for(const d of docs){
      if(catSing.some(w=>d.titleL.endsWith(w))) continue;
      for(let i=0;i<d.sents.length;i++){
        const s=d.sents[i], sl=s.toLowerCase();
        if(!askCountNum(sl,cat)) continue;
        let sc=0;
        if(d.k==='assam') sc+=10;
        if(i<2) sc+=3;
        for(const w of words){ if(askWordIn(sl,w)) sc+=1; }
        if(sc>bestSc){ bestSc=sc; best=s; bestKey=d.k; }
      }
    }
    if(best){ showAns(best,bestKey,[]); return; }
    box.innerHTML=noCover; return;
  }
  const isList=/\blist\b/.test(ql)||/\bname all\b/.test(ql)||/\bwhich are the\b/.test(ql)||/\bwhat are the\b/.test(ql);
  if(isList){
    const cat=askCatWords(ql,new Set(['all']));
    if(cat.length){
      const phrase=cat.map(askSing).join(' ');
      const catKey=ASK_LISTCAT[phrase];
      let items=[];
      if(catKey&&catLists[catKey]&&catLists[catKey].length>=10){
        items=catLists[catKey].filter(k=>articles[k]);
      } else {
        const lastSing=askSing(cat[cat.length-1]);
        items=docs.filter(d=>d.titleL.endsWith(lastSing)).map(d=>d.k);
        if(!items.length&&catKey&&catLists[catKey]) items=catLists[catKey].filter(k=>articles[k]);
      }
      if(items.length){
        const total=items.length;
        const shown=items.slice(0,10);
        const listHtml=shown.map(k=>'<li>'+askLink(k)+'</li>').join('');
        const more=total>10?'<p style="margin:8px 0 0;font-size:13px;color:#54595f">&hellip;and '+(total-10)+' more.</p>':'';
        box.innerHTML=askBox('<p style="margin:0 0 8px"><b>Answer:</b> Here are the '+cat.join(' ')+' in Assam:</p><ul style="margin:0;padding-left:20px">'+listHtml+'</ul>'+more,'');
        window.scrollTo({top:0,behavior:'smooth'});
        return;
      }
    }
    box.innerHTML=noCover; return;
  }
  let sup=null;
  for(const w of ASK_SUP){ if(new RegExp('\\b'+w+'\\b').test(ql)){ sup=w; break; } }
  if(sup){
    const cat=askCatWords(ql,new Set([sup]));
    const ordRe=new RegExp('\\b(second|third|fourth|fifth|sixth)[-\\s]+'+sup+'\\b');
    let best=null,bestSc=-1,bestKey=null;
    for(const d of docs){
      for(let i=0;i<d.sents.length;i++){
        const s=d.sents[i], sl=s.toLowerCase();
        if(!askWordIn(sl,sup)) continue;
        if(ordRe.test(sl)) continue;
        if(cat.length&&!cat.every(w=>askWordIn(sl,w))) continue;
        if(cat.length){
          const catSing=cat.map(askSing);
          const phraseRe=new RegExp('\\b'+sup+'\\s+'+catSing.map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('\\s+')+'s?\\b');
          if(!phraseRe.test(sl)) continue;
        }
        let sc=0;
        if(i<2) sc+=3;
        sc+=10;
        for(const w of words){ if(askWordIn(sl,w)) sc+=1; }
        if(sc>bestSc){ bestSc=sc; best=s; bestKey=d.k; }
      }
    }
    if(best){ showAns(best,bestKey,[]); return; }
    box.innerHTML=noCover; return;
  }
  const isWhen=/\bwhen\b/.test(ql)||/\bin which year\b/.test(ql)||/\bwhat year\b/.test(ql);
  if(isWhen){
    if(!needTop()) return;
    let best=null,bestSc=-1;
    for(const s of topDoc.sents){
      const sl=s.toLowerCase();
      let ss=0;
      if(/\b(1[0-9]{3}|20[0-9]{2})\b/.test(sl)) ss+=5;
      for(const w of words){ if(!ASK_MOD.has(w)&&askWordIn(sl,w)) ss+=1; }
      if(ss>bestSc){ bestSc=ss; best=s; }
    }
    if(best&&/\b(1[0-9]{3}|20[0-9]{2})\b/.test(best.toLowerCase())){ showAns(best,topKey,[]); return; }
  }
  const isWhere=/\bwhere is\b/.test(ql)||/\bwhere are\b/.test(ql);
  if(isWhere){
    if(!needTop()) return;
    const fs=topDoc.firstSent, fsl=fs.toLowerCase();
    let hasLoc=false;
    for(const w of ASK_LOCAT){ if(new RegExp('\\b'+w+'\\b').test(fsl)){ hasLoc=true; break; } }
    if(hasLoc&&fs.length>20){ showAns(fs,topKey,[]); return; }
  }
  const isWho=/\bwho\b/.test(ql);
  if(isWho){
    if(!needTop()) return;
    const roleWords=words.filter(w=>ASK_ROLE.has(w));
    let best=null,bestSc=-1;
    for(let i=0;i<topDoc.sents.length;i++){
      const s=topDoc.sents[i], sl=s.toLowerCase();
      let ss=0;
      for(const w of words){ if(!ASK_MOD.has(w)&&askWordIn(sl,w)) ss+=1; }
      if(i<2) ss+=1;
      if(hasFirst&&/earliest known king/.test(sl)) ss+=3;
      if(hasCurrent&&/has been chief minister/.test(sl)) ss+=3;
      for(const rw of roleWords){ if(askWordIn(sl,rw)) ss+=5; }
      if(ss>bestSc){ bestSc=ss; best=s; }
    }
    if(best){ showAns(best,topKey,[]); return; }
  }
  const isWhy=/\bwhy\b/.test(ql);
  if(isWhy){
    for(const cand of scored.slice(0,5)){
      if(cand[1]<=0) continue;
      const d=docs.find(x=>x.k===cand[2]);
      if(!d) continue;
      let best=null,bestSc=-1;
      for(const s of d.sents){
        const sl=s.toLowerCase();
        let ss=0;
        for(const m of ASK_REASON){ if(sl.includes(m)) ss+=5; }
        for(const w of words){ if(!ASK_MOD.has(w)&&askWordIn(sl,w)) ss+=1; }
        if(ss>bestSc){ bestSc=ss; best=s; }
      }
      const hasReason=best&&ASK_REASON.some(m=>best.toLowerCase().includes(m));
      if(hasReason){ showAns(best,d.k,[]); return; }
    }
    box.innerHTML=noCover; return;
  }
  const isDef=/\bwhat is\b/.test(ql)||/\bwhat are\b/.test(ql);
  if(isDef){
    if(!needTop()) return;
    if(topDoc.firstSent.length>20){ showAns(topDoc.firstSent,topKey,[]); return; }
  }
  if(!scored.length||scored[0][1]<=0){ box.innerHTML=noCover; return; }
  const top=scored[0][2];
  const a=articles[top];
  const text=askProse(a.body).replace(/\s+/g,' ');
  const sents=askSents(text);
  let best=null,bestSc=-1;
  for(const x of sents){
    const sl=x.toLowerCase();
    let ss=0;
    for(const w of words){ if(!ASK_MOD.has(w)&&askWordIn(sl,w)) ss+=1; }
    if(text.indexOf(x)<400) ss+=1;
    if(hasFirst&&/earliest known king/.test(sl)) ss+=3;
    if(hasCurrent&&/has been chief minister/.test(sl)) ss+=3;
    if(hasCapital&&/is the capital of/.test(sl)) ss+=3;
    if(ss>bestSc){ bestSc=ss; best=x; }
  }
  if(!best) best=sents[0]||'';
  showAns(best,top,scored.slice(1,4).map(y=>y[2]));
}
function askExample(q){
  const inp=document.getElementById('askq');
  if(inp) inp.value=q;
  askAssampedia();
}
function renderKapili(){
  try{ localStorage.setItem('assampedia-view', JSON.stringify({type:'kapili'})); }catch(e){}
  const _prevView3=window._currentView; window._currentView='kapili'; window._currentKey=null;
  if(_prevView3 && _prevView3.startsWith('search:')){ history.replaceState(null,'','#kapili'); } else if(location.hash.slice(1)!=='kapili') location.hash='kapili';
  document.getElementById('article').innerHTML=`<h1>Kapili AI</h1><div class="sub">Ask anything about Assam &mdash; every answer comes from Assampedia articles.</div><div class="askbox"><input id="askq" placeholder="Ask Kapili AI, e.g. Who is the first king of Assam?" onkeydown="if(event.key==='Enter')askAssampedia()"><button onclick="askAssampedia()">Ask</button></div><div id="askanswer"></div><p style="font-size:13px;color:#54595f">Try:</p><p><span class="kapili-chip" onclick="askExample('Who is the first king of Assam?')">Who is the first king of Assam?</span> <span class="kapili-chip" onclick="askExample('Who is the current Chief Minister of Assam?')">Who is the current Chief Minister of Assam?</span> <span class="kapili-chip" onclick="askExample('What is the capital of Assam?')">What is the capital of Assam?</span> <span class="kapili-chip" onclick="askExample('When was the Battle of Saraighat?')">When was the Battle of Saraighat?</span> <span class="kapili-chip" onclick="askExample('What is Bihu?')">What is Bihu?</span> <span class="kapili-chip" onclick="askExample('Who was Lachit Borphukan?')">Who was Lachit Borphukan?</span></p><h2>How it works</h2><p>Kapili AI reads only Assampedia articles and answers in their words, with the source article linked under every answer. If no article covers your question yet, it says so instead of guessing.</p><p><a href="#" onclick="renderHome();return false">&larr; Back to the main page</a> &middot; <a href="#" onclick="randomArticle();return false">Random article</a></p>`;
  window._lastArticle=document.getElementById('article').innerHTML; window._lastTitle='Kapili AI';
  (document.getElementById('tab-article')||{}).className='on';
  closeMenu(); window.scrollTo({top:0,behavior:'smooth'});
  /* Opening Kapili means a question is likely: fetch bodies in idle time
     so the first answer is instant. Homepage visitors never pay this. */
  if(window.requestIdleCallback) requestIdleCallback(function(){ensureFullData().catch(function(){});},{timeout:2000});
  else setTimeout(function(){ensureFullData().catch(function(){});},300);
}
function goKapili(){
  renderKapili();
  setTimeout(()=>{ const inp=document.getElementById('askq'); if(inp) inp.focus(); },120);
}
function goAsk(){ goKapili(); }
function renderStats(){
  try{ localStorage.setItem('assampedia-view', JSON.stringify({type:'statistics'})); }catch(e){}
  window._currentView='statistics';
  const _st=window.__assamStats;
  const total=_st?_st.total:order.filter(k=>!["about","privacy","disclaimers","contact"].includes(k)).length;
  const cats=_st?_st.cats.map(x=>({c:x[0],n:x[1]})):Object.keys(catLists).filter(c=>Array.isArray(catLists[c])).map(c=>({c:c,n:catLists[c].length})).sort((a,b)=>b.n-a.n);
  const rows=cats.map(x=>`<tr><td><a href="#" onclick="renderCategory('${x.c}');return false">${x.c}</a></td><td>${x.n}</td></tr>`).join('');
  let totalWords,avg,longest,shortest,newest,oldest;
  if(_st){ totalWords=_st.totalWords; avg=_st.avg; longest={k:_st.longest[0],words:_st.longest[2]}; shortest={k:_st.shortest[0],words:_st.shortest[2]}; newest=_st.newest[0]; oldest=_st.oldest[0]; }
  else {
    const keys=order.filter(k=>!["about","privacy","disclaimers","contact"].includes(k));
    const lens=keys.map(k=>{const t=((articles[k].body||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim());return {k:k,words:t?t.split(' ').length:0};});
    totalWords=lens.reduce((s,x)=>s+x.words,0);
    const sorted=[...lens].sort((a,b)=>b.words-a.words);
    longest=sorted[0]; shortest=sorted[sorted.length-1];
    avg=Math.round(totalWords/lens.length);
    newest=keys[keys.length-1]; oldest=keys[0];
  }
  const hi=`<h2>Highlights</h2><ul><li>Longest article: <a href="/${longest.k}/">${articles[longest.k].title}</a> (${longest.words.toLocaleString('en-IN')} words)</li><li>Shortest article: <a href="/${shortest.k}/">${articles[shortest.k].title}</a> (${shortest.words.toLocaleString('en-IN')} words)</li><li>Average article length: ${avg.toLocaleString('en-IN')} words</li><li>Total words: ${totalWords.toLocaleString('en-IN')}</li><li>Largest category: <a href="#" onclick="renderCategory('${cats[0].c}');return false">${cats[0].c}</a> (${cats[0].n} articles)</li><li>Newest article: <a href="/${newest}/">${articles[newest].title}</a></li><li>Oldest article: <a href="/${oldest}/">${articles[oldest].title}</a></li></ul>`;
  document.getElementById('article').innerHTML=`<h1>Statistics</h1><div class="sub">From Assampedia, the free Assam encyclopedia</div><p>Assampedia currently has <b>${total} articles</b> in <b>${cats.length} categories</b>.</p>${hi}<h2>Articles by category</h2><table><tr><th>Category</th><th>Articles</th></tr>${rows}</table><p>Last updated ${SITE_UPDATED}.</p>`;
  window._lastArticle=document.getElementById('article').innerHTML; window._lastTitle='Statistics';
  (document.getElementById('tab-article')||{}).className='';
  closeMenu(); window.scrollTo({top:0,behavior:'smooth'});
}
/* ---------- Admin panel (#admin) ---------- */
const ADMIN_META=["about","privacy","disclaimers","contact"];
function adminCats(){ return Object.keys(catLists).filter(c=>Array.isArray(catLists[c])).sort((a,b)=>a.localeCompare(b)); }
function adminKeys(){ return order.filter(k=>!ADMIN_META.includes(k)); }
function adminEsc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function adminKeyFromTitle(t){ return t.toLowerCase().replace(/[^a-z0-9]+/g,''); }
function adminDraft(){ try{ return JSON.parse(localStorage.getItem('assampedia-admin-draft')||'null'); }catch(e){ return null; } }
function adminSaveDraft(d){ try{ localStorage.setItem('assampedia-admin-draft', JSON.stringify(d)); }catch(e){} }
function adminClearDraft(){ try{ localStorage.removeItem('assampedia-admin-draft'); }catch(e){} }
function adminFormData(){
  const info=[];
  document.querySelectorAll('#admInfoRows .adm-row').forEach(r=>{
    const l=r.querySelector('.adm-l').value.trim();
    const v=r.querySelector('.adm-v').value.trim();
    if(l) info.push([l,v]);
  });
  return {mode:document.getElementById('admMode').value, key:document.getElementById('admKey').value.trim().toLowerCase(), title:document.getElementById('admTitle').value.trim(), sub:document.getElementById('admSub').value.trim(), cat:document.getElementById('admCat').value, type:document.getElementById('admType').value.trim(), info:info, body:document.getElementById('admBody').value};
}
function adminSaveDraftCurrent(){ const f=document.getElementById('admForm'); if(!f) return; adminSaveDraft(adminFormData()); }
function adminAddInfoRow(l,v){
  const d=document.createElement('div'); d.className='adm-row'; d.style.cssText='display:flex;gap:6px;margin-bottom:6px';
  d.innerHTML='<input class="adm-l" placeholder="Label" value="'+adminEsc(l||'')+'" style="flex:1;padding:7px;border:1px solid #a2a9b1;min-width:0"><input class="adm-v" placeholder="Value" value="'+adminEsc(v||'')+'" style="flex:2;padding:7px;border:1px solid #a2a9b1;min-width:0"><button type="button" class="adm-btn" onclick="this.parentNode.remove()">Remove</button>';
  document.getElementById('admInfoRows').appendChild(d);
}
function adminSetInfoRows(rows){
  const box=document.getElementById('admInfoRows'); box.innerHTML='';
  (rows||[]).forEach(r=>adminAddInfoRow(r[0],r[1]));
  if(!rows || !rows.length) adminAddInfoRow('','');
}
function adminKeySuggest(){
  if(document.getElementById('admMode').value!=='add') return;
  if(window._adminKeyTouched) return;
  document.getElementById('admKey').value=adminKeyFromTitle(document.getElementById('admTitle').value);
}
function adminFillForm(d){
  document.getElementById('admMode').value=d.mode||'add';
  document.getElementById('admEditKey').value=(d.mode==='edit')?d.key:'';
  document.getElementById('admTitle').value=d.title||'';
  document.getElementById('admSub').value=d.sub||'From Assampedia, the free Assam encyclopedia';
  document.getElementById('admKey').value=d.key||'';
  document.getElementById('admKey').readOnly=(d.mode==='edit');
  const catSel=document.getElementById('admCat');
  if(d.cat && Array.from(catSel.options).some(o=>o.value===d.cat)) catSel.value=d.cat;
  document.getElementById('admType').value=d.type||'';
  document.getElementById('admBody').value=d.body||'';
  adminSetInfoRows(d.info||[]);
  document.getElementById('admFormHead').textContent=(d.mode==='edit')?('Edit article: '+(d.title||d.key)):'Add article';
  window._adminKeyTouched=!!d.key;
}
function adminDiscardDraft(){
  adminClearDraft();
  adminNew();
  document.getElementById('admDraftNote').innerHTML='';
}
function adminNew(){
  adminClearDraft();
  window._adminKeyTouched=false;
  document.getElementById('admMode').value='add';
  document.getElementById('admEditKey').value='';
  document.getElementById('admTitle').value='';
  document.getElementById('admSub').value='From Assampedia, the free Assam encyclopedia';
  document.getElementById('admKey').value='';
  document.getElementById('admKey').readOnly=false;
  document.getElementById('admType').value='';
  document.getElementById('admBody').value='';
  adminSetInfoRows([]);
  document.getElementById('admFormHead').textContent='Add article';
  document.getElementById('admErr').textContent='';
  document.getElementById('admOut').style.display='none';
  document.getElementById('admFormHead').scrollIntoView({behavior:'smooth'});
}
function adminEdit(k){
  if(!window.__fullDataReady){
    const e=document.getElementById('admErr'); if(e) e.textContent='Loading article data\u2026';
    ensureFullData().then(function(){const e2=document.getElementById('admErr'); if(e2) e2.textContent=''; adminEdit(k);})
      .catch(function(){const e3=document.getElementById('admErr'); if(e3) e3.textContent='Could not load article data. Check your connection and try Edit again.';});
    return;
  }
  const a=articles[k]; if(!a) return;
  const typeRow=(a.info||[]).find(r=>r[0]==='Type');
  const rest=(a.info||[]).filter(r=>r[0]!=='Type');
  adminFillForm({mode:'edit', key:k, title:a.title, sub:a.sub, cat:articleCat(k), type:typeRow?typeRow[1]:'', info:rest, body:a.body});
  adminSaveDraftCurrent();
  document.getElementById('admDraftNote').innerHTML='';
  document.getElementById('admErr').textContent='';
  document.getElementById('admOut').style.display='none';
  document.getElementById('admFormHead').scrollIntoView({behavior:'smooth'});
}
function adminCodeFor(key, art, mode, cat){
  const bodyEsc=art.body.replace(/\\/g,'\\\\').replace(/`/g,'\\`').replace(/\$\{/g,'\\${').replace(/<\/script>/gi,'<\\/script>');
  const entry=key+':{title:'+JSON.stringify(art.title)+',sub:'+JSON.stringify(art.sub)+',info:'+JSON.stringify(art.info)+',body:`'+bodyEsc+'`}';
  if(mode==='edit'){
    return '// Replace the existing "'+key+'" entry in articles-data.js with:\n'+entry+',\n// The key stays in order and in its category list, so no order or category change is needed.\n// Then run: node build-perf.js --refresh . and bump the CACHE version in sw.js.';
  }
  return '// 1) Add this entry to articles-data.js (just before the closing };):\n'+entry+',\n// 2) Append "'+key+'" to the end of the order array in home-index.js.\n// 3) Append "'+key+'" to catLists["'+cat+'"] in home-index.js.\n// 4) Run: node build-perf.js --refresh . and bump the CACHE version in sw.js.';
}
function adminSubmit(){
  const d=adminFormData();
  const err=document.getElementById('admErr'); err.textContent='';
  if(!d.title){ err.textContent='Title is required.'; return; }
  if(!d.cat){ err.textContent='Category is required.'; return; }
  if(!/^[a-z0-9]+$/.test(d.key)){ err.textContent='Key must be lowercase letters and numbers only, with no spaces.'; return; }
  if(d.mode==='add' && articles[d.key]){ err.textContent='An article with key "'+d.key+'" already exists. Choose a different key.'; return; }
  if(d.mode==='edit' && d.key!==document.getElementById('admEditKey').value){ err.textContent='The key cannot be changed when editing.'; return; }
  const info=[];
  if(d.type) info.push(['Type', d.type]);
  d.info.forEach(r=>info.push(r));
  const art={title:d.title, sub:d.sub||'From Assampedia, the free Assam encyclopedia', info:info, body:d.body};
  adminSaveDraft({mode:d.mode, key:d.key, title:art.title, sub:art.sub, cat:d.cat, type:d.type, info:d.info, body:d.body});
  document.getElementById('admCode').textContent=adminCodeFor(d.key, art, d.mode, d.cat);
  document.getElementById('admCopyMsg').textContent='';
  document.getElementById('admOutMsg').textContent=(d.mode==='add'?'Draft saved in this browser. Copy the code below and send it to Shaktiman to publish.':'Updated code ready. Copy it below and send it to Shaktiman to publish — the live article is unchanged until then.');
  document.getElementById('admOut').style.display='block';
  document.getElementById('admOut').scrollIntoView({behavior:'smooth', block:'nearest'});
}
function adminCopy(){
  const t=document.getElementById('admCode').textContent;
  const msg=document.getElementById('admCopyMsg');
  const done=()=>{ msg.textContent='Copied!'; };
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(t).then(done).catch(()=>{ adminSelectCode(); });
  } else { adminSelectCode(); }
}
function adminSelectCode(){
  const el=document.getElementById('admCode');
  const r=document.createRange(); r.selectNodeContents(el);
  const sel=window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
  document.getElementById('admCopyMsg').textContent='Code selected — press Ctrl+C to copy.';
}
function adminDelete(k){
  const a=articles[k]; if(!a) return;
  if(!confirm('Delete "'+a.title+'" (key: '+k+')?\n\nThis only prepares a removal note. Nothing is deleted from the live site by this panel.')) return;
  const out=document.getElementById('admOut');
  out.style.display='block';
  document.getElementById('admOutMsg').textContent='Removal note for "'+a.title+'" (key: '+k+').';
  document.getElementById('admCode').textContent='// To delete the article "'+a.title+'", remove the key "'+k+'" from:\n// 1) the articles object in index.html (the '+k+':{...} entry),\n// 2) the order array,\n// 3) its category list in catLists,\n// 4) its static page folder /'+k+'/ (and its index.html),\n// 5) the sitemap (regenerate sitemap.xml).\n// Then publish. Nothing has been deleted yet — this panel only drafts changes.';
  document.getElementById('admCopyMsg').textContent='';
  out.scrollIntoView({behavior:'smooth', block:'nearest'});
}
function adminFiltered(){
  const q=(window._adminQ||'').toLowerCase();
  let list=adminKeys().filter(k=>!q||articles[k].title.toLowerCase().includes(q)||k.includes(q));
  const s=window._adminSort||{col:'title',dir:1};
  list.sort((a,b)=>{
    let va,vb;
    if(s.col==='key'){ va=a; vb=b; }
    else if(s.col==='cat'){ va=articleCat(a); vb=articleCat(b); }
    else { va=articles[a].title; vb=articles[b].title; }
    const c=String(va).localeCompare(String(vb));
    return c!==0?c*s.dir:(a<b?-1:1);
  });
  return list;
}
function adminRenderTable(){
  const tb=document.getElementById('admTbody'); if(!tb) return;
  const list=adminFiltered();
  const s=window._adminSort||{col:'title',dir:1};
  document.getElementById('admCount').textContent=list.length+' article'+(list.length===1?'':'s');
  const ind={title:'',key:'',cat:''};
  ind[s.col]=s.dir===1?'▲':'▼';
  document.getElementById('admSortTitle').textContent=ind.title;
  document.getElementById('admSortKey').textContent=ind.key;
  document.getElementById('admSortCat').textContent=ind.cat;
  tb.innerHTML=list.map(k=>'<tr><td>'+adminEsc(articles[k].title)+'</td><td>'+k+'</td><td>'+adminEsc(articleCat(k))+'</td><td><a href="/'+k+'/">View</a></td><td><button class="adm-btn" onclick="adminEdit(\''+k+'\')">Edit</button></td><td><button class="adm-btn" onclick="adminDelete(\''+k+'\')">Delete</button></td></tr>').join('');
}
function adminOnSearch(v){ window._adminQ=v; adminRenderTable(); }
function adminSortBy(col){
  const s=window._adminSort||{col:'title',dir:1};
  if(s.col===col){ s.dir=-s.dir; } else { s.col=col; s.dir=1; }
  window._adminSort=s; adminRenderTable();
}
function adminClearForm(){
  adminNew();
  document.getElementById('admDraftNote').innerHTML='';
}
function adminInitForm(){
  const f=document.getElementById('admForm');
  if(!f) return;
  f.addEventListener('input', ()=>{ adminSaveDraftCurrent(); });
  document.getElementById('admTitle').addEventListener('input', ()=>{ adminKeySuggest(); });
  document.getElementById('admKey').addEventListener('input', ()=>{ window._adminKeyTouched=true; });
  const d=adminDraft();
  if(d){
    adminFillForm(d);
    document.getElementById('admDraftNote').innerHTML='<p style="color:#54595f">Draft restored from this browser. <a href="#" onclick="adminDiscardDraft();return false">Discard draft</a></p>';
  } else {
    adminSetInfoRows([]);
  }
}
function renderAdmin(){
  const _prev=window._currentView; window._currentView='admin';
  if(_prev && _prev.startsWith('search:')){ history.replaceState(null,'','#admin'); } else if(location.hash.slice(1)!=='admin') location.hash='admin';
  const keys=adminKeys();
  const total=keys.length;
  const cats=adminCats();
  const catRows=cats.map(c=>({c:c,n:catLists[c].length})).sort((a,b)=>b.n-a.n);
  const newest=keys.slice(-10).reverse();
  const catOpts=cats.map(c=>'<option value="'+adminEsc(c)+'">'+adminEsc(c)+'</option>').join('');
  document.getElementById('article').innerHTML=
  '<h1>Admin</h1><div class="sub">Assampedia admin panel — manage articles and see stats</div>'
  +'<div class="catbox" style="border-left:4px solid #36c"><b>Please note:</b> Assampedia is a static site. Changes you draft here are saved in this browser as drafts. To make them live, copy the code and send it to Shaktiman to publish.</div>'
  +'<h2>Stats</h2><p>Assampedia currently has <b>'+total+' articles</b> in <b>'+cats.length+' categories</b>.</p>'
  +'<table><tr><th>Category</th><th>Articles</th></tr>'+catRows.map(x=>'<tr><td><a href="#" onclick="renderCategory(\''+x.c+'\');return false">'+adminEsc(x.c)+'</a></td><td>'+x.n+'</td></tr>').join('')+'</table>'
  +'<h2>Newest articles</h2><ul>'+newest.map(k=>'<li><a href="/'+k+'/">'+adminEsc(articles[k].title)+'</a></li>').join('')+'</ul>'
  +'<h2>All articles</h2>'
  +'<div class="askbox" style="margin-bottom:10px"><input id="admQ" placeholder="Search by title or key" value="'+adminEsc(window._adminQ||'')+'" oninput="adminOnSearch(this.value)"><button onclick="adminOnSearch(document.getElementById(\'admQ\').value)">Search</button></div>'
  +'<p><button class="adm-btn primary" onclick="adminNew()">+ Add article</button> <span id="admCount"></span></p>'
  +'<div style="overflow-x:auto"><table><thead><tr><th onclick="adminSortBy(\'title\')" style="cursor:pointer">Title <span id="admSortTitle"></span></th><th onclick="adminSortBy(\'key\')" style="cursor:pointer">Key <span id="admSortKey"></span></th><th onclick="adminSortBy(\'cat\')" style="cursor:pointer">Category <span id="admSortCat"></span></th><th>View</th><th>Edit</th><th>Delete</th></tr></thead><tbody id="admTbody"></tbody></table></div>'
  +'<h2 id="admFormHead">Add article</h2><div id="admDraftNote"></div>'
  +'<form id="admForm" onsubmit="adminSubmit();return false">'
  +'<input type="hidden" id="admMode" value="add"><input type="hidden" id="admEditKey" value="">'
  +'<p><label>Title *<br><input id="admTitle" style="width:100%;padding:8px;border:1px solid #a2a9b1"></label></p>'
  +'<p><label>Subtitle<br><input id="admSub" value="From Assampedia, the free Assam encyclopedia" style="width:100%;padding:8px;border:1px solid #a2a9b1"></label></p>'
  +'<p><label>Key (lowercase, no spaces) *<br><input id="admKey" style="width:100%;padding:8px;border:1px solid #a2a9b1"></label><br><span style="font-size:13px;color:#54595f">Used in the article URL, e.g. /key/</span></p>'
  +'<p><label>Category *<br><select id="admCat" style="width:100%;padding:8px;border:1px solid #a2a9b1">'+catOpts+'</select></label></p>'
  +'<p><label>Infobox type<br><input id="admType" placeholder="e.g. Surname" style="width:100%;padding:8px;border:1px solid #a2a9b1"></label></p>'
  +'<p><b>Infobox rows</b></p><div id="admInfoRows"></div><p><button type="button" class="adm-btn" onclick="adminAddInfoRow(\'\',\'\')">+ Add row</button></p>'
  +'<p><label>Body (HTML)<br><textarea id="admBody" rows="10" placeholder="<p>...</p>" style="width:100%;padding:8px;border:1px solid #a2a9b1"></textarea></label></p>'
  +'<p><button type="submit" class="adm-btn primary">Generate code</button> <button type="button" class="adm-btn" onclick="adminClearForm()">Clear</button> <span id="admErr" style="color:#b00"></span></p>'
  +'</form>'
  +'<div id="admOut" style="display:none"><h2>Code</h2><p id="admOutMsg"></p><pre id="admCode" style="white-space:pre-wrap;word-break:break-word;background:#f8f9fa;border:1px solid #a2a9b1;padding:12px;font-size:13px;overflow:auto"></pre><p><button class="adm-btn primary" onclick="adminCopy()">Copy code</button> <span id="admCopyMsg"></span></p></div>';
  adminRenderTable();
  adminInitForm();
  window._lastArticle=document.getElementById('article').innerHTML; window._lastTitle='Admin';
  (document.getElementById('tab-article')||{}).className='';
  closeMenu(); window.scrollTo({top:0,behavior:'smooth'});
}

function renderCategory(cat){
  try{ localStorage.setItem('assampedia-view', JSON.stringify({type:'category',cat:cat})); }catch(e){}
  const _prevView2=window._currentView; window._currentView='category:'+cat;
  if(_prevView2 && _prevView2.startsWith('search:')){ history.replaceState(null,'','#category-'+encodeURIComponent(cat)); } else if(location.hash.slice(1)!=='category-'+encodeURIComponent(cat)) location.hash='category-'+encodeURIComponent(cat);
  const list=(catLists[cat]||order.filter(k=>!["about","privacy","disclaimers","contact"].includes(k))).slice().sort((a,b)=>articles[a].title.localeCompare(articles[b].title));
  const subs=subcats[cat]||[];
  const subsHtml=subs.length?`<h2>Subcategories</h2><p>This category has ${subs.length} subcategor${subs.length===1?'y':'ies'}:</p><ul>${subs.map(s=>`<li><a href="#" onclick="renderCategory('${s}');return false">Category: ${s}</a> (${(catLists[s]||[]).length} articles)</li>`).join('')}</ul>`:'';
  document.getElementById('article').innerHTML=`<h1>Category: ${cat}</h1><div class="sub">From Assampedia, the free Assam encyclopedia</div>${subsHtml}<h2>Articles</h2><p>${list.length} article${list.length===1?'':'s'} in this category.</p><ul>${list.map(k=>`<li><a href="/${k}/">${articles[k].title}</a></li>`).join('')}</ul>`;
  (document.getElementById('tab-article')||{}).className='';
  closeMenu(); window.scrollTo({top:0,behavior:'smooth'});
}

function interlink(){
  const meta=['about','privacy','disclaimers','contact'];
  const titles=Object.keys(articles).filter(k=>k!==window._currentKey && !meta.includes(k)).map(k=>({k:k,t:articles[k].title}));
  titles.push({k:'brahmaputra',t:'Brahmaputra'},{k:'kaziranga',t:'Kaziranga'},{k:'kamakhya',t:'Kamakhya'});
  titles.sort((a,b)=>b.t.length-a.t.length);
  const linked=new Set();
  document.querySelectorAll('#article p').forEach(p=>{
    if(p.querySelector('a')) return;
    const walker=document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
    const nodes=[]; while(walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node=>{
      let remaining=node.textContent;
      const frag=document.createDocumentFragment();
      while(remaining){
        let best=null;
        for(const item of titles){
          if(linked.has(item.k)) continue;
          const idx=remaining.indexOf(item.t);
          if(idx>=0 && (!best || idx<best.idx || (idx===best.idx && item.t.length>best.t.length))) best={idx:idx,k:item.k,t:item.t};
        }
        if(!best){ frag.appendChild(document.createTextNode(remaining)); break; }
        if(best.idx>0) frag.appendChild(document.createTextNode(remaining.slice(0,best.idx)));
        const a=document.createElement('a'); a.href='/'+best.k+'/'; a.textContent=best.t;
        frag.appendChild(a); linked.add(best.k);
        remaining=remaining.slice(best.idx+best.t.length);
      }
      node.replaceWith(frag);
    });
  });
}
function filterList(){
  const q=document.getElementById('q').value.trim().toLowerCase();
  const box=document.getElementById('searchresults');
  const list=q?order.filter(k=>!["about","privacy","disclaimers","contact"].includes(k)&&articles[k].title.toLowerCase().includes(q)):order.slice(0,10);
  if(!q){ box.style.display='none'; box.innerHTML=''; }
  else {
    box.style.display='none';
    box.innerHTML=`<div style="background:#fff;border:1px solid #a2a9b1;padding:12px 16px"><b>${list.length} result${list.length===1?'':'s'} for "${document.getElementById('q').value.trim()}"</b>${list.length?`<ul>${list.map(k=>`<li><a href="#" onclick="document.getElementById('q').value='';filterList();render('${k}');return false">${articles[k].title}</a></li>`).join('')}</ul>`:'<p>No article found.</p>'}</div>`;
  }
}
function showArticle(){ if(window._lastArticle){document.getElementById('article').innerHTML=window._lastArticle; (document.getElementById('tab-article')||{}).className='on';} }
function initAssamMap(){
  const places=[["Guwahati",26.1445,91.7362,"guwahati"],["Kaziranga National Park",26.5775,93.1716,"kaziranga"],["Majuli",27.0019,94.1833,"majuli"],["Jorhat",26.7509,94.2037,"jorhat"],["Dibrugarh",27.4728,94.9120,"dibrugarh"],["Tezpur",26.6338,92.7981,"tezpur"],["Silchar",24.8333,92.7789,"silchar"],["Sivasagar",26.9843,94.6377,"sivasagar"],["Manas National Park",26.6594,90.9355,"manas"],["Dhubri",26.0200,89.9700,"dhubri"],["Mayang (Mayong)",26.259,92.041,"mayang"],["Panimur Waterfall",25.7167,92.8233,"panimur"],["Haflong",25.17,93.02,"haflong"],["Jatinga",25.13,92.85,"jatinga"],["Hajo",26.25,91.53,"hajo"],["Sualkuchi",26.17,91.57,"sualkuchi"],["Kamakhya Temple",26.166,91.706,"kamakhya"]];
  function draw(){
    const el=document.getElementById('assam-map'); if(!el||el._leaflet_id) return;
    const map=L.map('assam-map').setView([26.2,93.5],7);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap contributors'}).addTo(map);
    places.forEach(p=>{ L.marker([p[1],p[2]]).addTo(map).bindPopup(`<b>${p[0]}</b><br><a href="/${p[3]}/">Open article</a>`); });
  }
  if(!document.querySelector('link[href*="leaflet"]')){const l=document.createElement('link');l.rel='stylesheet';l.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';document.head.appendChild(l);}
  if(window.L) draw();
  else { const s=document.createElement('script'); s.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'; s.onload=draw; document.head.appendChild(s); }
}
function toggleMenu(){ var o=document.getElementById('sidebar').classList.toggle('open'); document.getElementById('menuoverlay').classList.toggle('show',o); var h=document.getElementById('hamb'); if(h)h.setAttribute('aria-expanded',o?'true':'false'); }
function closeMenu(){ document.getElementById('sidebar').classList.remove('open'); document.getElementById('menuoverlay').classList.remove('show'); var h=document.getElementById('hamb'); if(h)h.setAttribute('aria-expanded','false'); }
function whatLinksHere(){
  const title=window._lastTitle||'Assam';
  if(!window.__fullDataReady){
    document.getElementById('article').innerHTML='<h1>Pages that link to "'+title+'"</h1><div class="sub">From Assampedia, the free Assam encyclopedia</div><p>Loading articles\u2026</p>';
    ensureFullData().then(function(){whatLinksHere();}).catch(function(){document.getElementById('article').innerHTML='<h1>Pages that link to "'+title+'"</h1><p>Could not load the articles. Check your connection and try again.</p>';});
    return;
  }
  const links=order.filter(k=>k!=="about"&&articles[k].title!==title&&articles[k].body.toLowerCase().includes(title.toLowerCase()));
  document.getElementById('article').innerHTML=`<h1>Pages that link to "${title}"</h1><div class="sub">From Assampedia, the free Assam encyclopedia</div>${links.length?`<p>${links.length} article${links.length===1?'':'s'} mention ${title}.</p><ul>${links.map(k=>`<li><a href="/${k}/">${articles[k].title}</a></li>`).join('')}</ul>`:`<p>No other Assampedia article mentions ${title} yet.</p>`}`;
  (document.getElementById('tab-article')||{}).className='';
  closeMenu(); window.scrollTo({top:0,behavior:'smooth'});
}
function searchPage(){
  const q=document.getElementById('q').value.trim();
  try{ localStorage.setItem('assampedia-view', JSON.stringify({type:'search',q:q})); }catch(e){}
  window._currentView='search:'+q;
  if(location.hash.slice(1)!=='search:'+encodeURIComponent(q)) location.hash='search:'+encodeURIComponent(q);
  if(!q){ filterList(); return; }
  const list=order.filter(k=>!["about","privacy","disclaimers","contact"].includes(k)&&articles[k].title.toLowerCase().includes(q.toLowerCase()));
  document.getElementById('searchresults').style.display='none';
  document.getElementById('article').innerHTML=`<h1>Search results</h1><div class="sub">From Assampedia, the free Assam encyclopedia</div><p>${list.length} result${list.length===1?'':'s'} for "${q}".</p>${list.length?`<ul>${list.map(k=>`<li><a href="/${k}/">${articles[k].title}</a></li>`).join('')}</ul>`:'<p>No article found. Try another word, for example "tea", "Kaziranga" or "Majuli".</p>'}`;
  (document.getElementById('tab-article')||{}).className='';
  closeMenu(); window.scrollTo({top:0,behavior:'smooth'});
}
function openSearch(){
  const o=document.getElementById('searchoverlay');
  document.getElementById('q2').value=document.getElementById('q').value;
  o.classList.add('open'); overlayFilter();
  setTimeout(()=>document.getElementById('q2').focus(), 50);
}
function closeSearch(){
  document.getElementById('q').value=document.getElementById('q2').value;
  document.getElementById('searchoverlay').classList.remove('open');
  filterList();
}
function overlayFilter(){
  const q=document.getElementById('q2').value.trim().toLowerCase();
  const box=document.getElementById('overlayresults');
  if(!q){ box.innerHTML='<p style="color:#54595f">Type to search all articles, for example "tea", "Kaziranga" or "Majuli".</p>'; return; }
  const list=order.filter(k=>!["about","privacy","disclaimers","contact"].includes(k)&&articles[k].title.toLowerCase().includes(q));
  box.innerHTML=list.length?list.map(k=>`<a href="/${k}/">${articles[k].title}</a>`).join(''):'<p>No article found.</p>';
}
function randomArticle(){ render(order[Math.floor(Math.random()*order.length)]); }
function restoreView(){
  const h=location.hash.slice(1);
  if(h==='home'){ renderHome(); return; }
  if(h.startsWith('category-')){ renderCategory(decodeURIComponent(h.slice(9))); return; }
  if(h.startsWith('search:')){ document.getElementById('q').value=decodeURIComponent(h.slice(7)); searchPage(); return; }
  if(h==='recent'){ renderRecent(); return; }
  if(h==='kapili'){ renderKapili(); return; }
  if(h==='admin'){ renderAdmin(); return; }
  if(h && articles[h]){ render(h); return; }
  renderHome();
}
window.addEventListener('hashchange', ()=>{
  const h=location.hash.slice(1);
  if(!h) return;
  if(h==='home'){ if(window._currentView!=='home') renderHome(); return; }
  if(h.startsWith('category-')){ const cat=decodeURIComponent(h.slice(9)); if(window._currentView!=='category:'+cat) renderCategory(cat); return; }
  if(h.startsWith('search:')){ const q=decodeURIComponent(h.slice(7)); if(window._currentView!=='search:'+q){ document.getElementById('q').value=q; searchPage(); } return; }
  if(h==='recent'){ if(window._currentView!=='recent') renderRecent(); return; }
  if(h==='kapili'){ if(window._currentView!=='kapili') renderKapili(); return; }
  if(h==='admin'){ if(window._currentView!=='admin') renderAdmin(); return; }
  if(articles[h] && h!==window._currentKey) render(h);
});
/* Boot: replay any clicks queued before app.js loaded (see index.html
   stubs). A queued navigation wins over restoreView(); a queued search
   overlay fill runs after restoreView() so the homepage still renders. */
(function(){
  const q=(window.__assamQueue||[]).splice(0);
  const nav=['renderHome','goKapili','randomArticle','renderRecent','renderStats','renderCategory','searchPage'];
  const run=function(item){try{window[item[0]].apply(null,item[1]);}catch(e){}};
  if(q.some(function(item){return nav.indexOf(item[0])>=0;})){ q.forEach(run); }
  else { restoreView(); q.forEach(run); }
})();
if('serviceWorker' in navigator){ navigator.serviceWorker.register('sw.js').catch(()=>{}); }
