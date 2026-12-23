(()=>{
const $=s=>document.querySelector(s),KEY='meine-woche-v1',DAY=864e5,BASE=Date.UTC(2026,11,21);
const NAMES=['Versammlungsbibelstudium','Leben und Dienst','Wachtturm-Studium'];
const fresh=()=>({v:1,names:['Ich','Kind 1','Kind 2'],text:{},done:{},star:{},own:{}});
let store=false,S=fresh();
try{localStorage.setItem(KEY+'-t','1');localStorage.removeItem(KEY+'-t');store=true}catch{}
if(store)try{const x=JSON.parse(localStorage.getItem(KEY));if(valid(x))S={...fresh(),...x}}catch{}
function valid(x){const map=o=>o&&typeof o==='object'&&!Array.isArray(o);
 return map(x)&&x.v===1&&Array.isArray(x.names)&&x.names.length===3&&x.names.every(n=>typeof n==='string')&&['text','done','star','own'].every(k=>map(x[k]))&&Object.values(x.text).every(t=>typeof t==='string')
 &&Object.values(x.own).every(a=>Array.isArray(a)&&a.every(c=>c&&['id','l','q'].every(k=>typeof c[k]==='string')))}
function save(){if(!store)return false;try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch{toast('Speichern fehlgeschlagen. Bitte sichern.');return false}}
const today=Date.parse(new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'})+'T00:00Z');
const NOW=Math.floor((today-BASE)/(7*DAY));
let w=NOW,k=2,id=null,who=0,filter='all';
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
const btn=(c,x,f)=>{const b=el('button',c,x);b.type='button';b.onclick=f;return b};
let tt;function toast(x){const t=$('#toast');t.textContent=x;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)}
const cards=(K,W=w)=>[...((DATA.weeks[W]||[])[K]||[]),...(S.own[W+'-'+K]||[]).map(c=>({...c,own:true,a:['','',''],r:'',s:'',m:null,u:''}))];
const ans=(c,p=who)=>S.text[c.id+'|'+p]??c.a[p];
const done=(c,p=who)=>!!S.done[c.id+'|'+p];
const visible=K=>cards(K).filter(c=>filter==='all'||S.star[c.id]);
function program(){const t=new Date(BASE+(7*w+3)*DAY),y=t.getUTCFullYear();return 'https://wol.jw.org/de/wol/meetings/r10/lp-x/'+y+'/'+(1+Math.floor((t-Date.UTC(y,0,1))/(7*DAY)))}
function range(){const f=(t,o)=>new Intl.DateTimeFormat('de-DE',{timeZone:'UTC',...o}).format(t),a=BASE+w*7*DAY,b=a+6*DAY,same=new Date(a).getUTCMonth()===new Date(b).getUTCMonth();
 return f(a,same?{day:'numeric'}:{day:'numeric',month:'short'})+(same?'.':'')+' – '+f(b,{day:'numeric',month:same?'long':'short'})}
function list(){
 const wk=$('#week');wk.replaceChildren(range());wk.append(el('small','',w===NOW?'Diese Woche':w===NOW+1?'Nächste Woche':w===NOW-1?'Letzte Woche':'Zur aktuellen Woche'));

 document.querySelectorAll('#filter button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===filter));
 const box=$('#list'),y=box.scrollTop;box.replaceChildren();
 if(filter==='star'&&![0,1,2].some(K=>visible(K).length)){box.append(el('p','none','In dieser Woche ist noch nichts gemerkt. Tippe bei einer Frage auf „Merken“.'));return}
 for(const [day,Ks] of [['Unter der Woche',[1,0]],['Am Wochenende',[2]]]){
  const use=Ks.filter(K=>filter==='all'||visible(K).length);if(!use.length)continue;
  box.append(el('h2','day',day));
  for(const K of use){
   const cs=visible(K),n=cs.filter(c=>done(c)).length,open=filter==='star'||k===K;
   const t=el('section','topic'),h=btn('head','',()=>{if(filter==='star')return;k=k===K?-1:K;list()});
   const s=el('span','',NAMES[K]),sub=(DATA.titles[w]||[])[K];if(sub)s.append(el('small','',sub));
   const b=el('b',cs.length&&n===cs.length?'full':'',cs.length?n+' von '+cs.length:'Noch leer');h.append(s,b);h.setAttribute('aria-expanded',open);t.append(h);
   if(open){const q=el('div','qs');
    for(const c of cs){const r=btn('q','',()=>go(K,c.id));const i=el('i',done(c)?'on':'','✓');i.setAttribute('aria-label',done(c)?'Fertig':'Offen');
     const x=el('span','',c.q);x.prepend(el('small','',c.l));r.append(i,x);if(S.star[c.id])r.append(el('em','','★'));r.setAttribute('aria-current',c.id===id);q.append(r)}
    if(!cs.length)q.append(el('p','none','Hier sind noch keine Fragen vorbereitet.'));
    if(filter==='all')q.append(btn('add','+ Eigene Frage hinzufügen',()=>addForm(K)));
    t.append(q)}
   box.append(t);
  }}
 if(filter==='all'){const a=el('a','','Wochenprogramm auf jw.org');a.href=program();a.target='_blank';a.rel='noopener noreferrer';a.style='display:inline-flex;align-items:center;min-height:44px;font-size:16px';box.append(a)}
 box.scrollTop=y;
}
function go(K,i){k=K;id=i;document.body.classList.add('open');list();card();$('#card').scrollTop=0;$('#card h2')?.focus({preventScroll:true})}
function cur(){for(const K of [0,1,2]){const c=cards(K).find(c=>c.id===id);if(c)return [K,c]}return null}
function seq(){return filter==='star'?[1,0,2].flatMap(K=>visible(K).map(c=>[K,c])):cur()?cards(cur()[0]).map(c=>[cur()[0],c]):[]}
function step(d){const q=seq(),i=q.findIndex(x=>x[1].id===id),n=q[i+d];if(n){go(n[0],n[1].id);return true}return false}
function card(){
 const box=$('#card'),f=cur();box.replaceChildren();
 if(!f){const e=el('div','empty');e.append(el('h2','','Womit möchtest du anfangen?'),el('p','','Wähle links eine Frage. Alles, was du schreibst, wird automatisch gespeichert.'));
  const first=[1,0,2].flatMap(K=>cards(K).map(c=>[K,c])).find(x=>!done(x[1]));
  if(first)e.append(btn('btn main','Mit der ersten offenen Frage beginnen',()=>go(first[0],first[1].id)));box.append(e);return}
 const [K,c]=f,q=seq(),i=q.findIndex(x=>x[1].id===id);
 const top=el('div','top');top.append(btn('back','‹ Woche',()=>{document.body.classList.remove('open');list()}),el('span','sp',c.l+' · '+(i+1)+' von '+q.length));
 const a=btn('arrow','‹',()=>step(-1)),z=btn('arrow','›',()=>step(1));a.setAttribute('aria-label','Vorige Frage');z.setAttribute('aria-label','Nächste Frage');a.disabled=i<1;z.disabled=i<0||i>=q.length-1;top.append(a,z);box.append(top);
 const h=el('h2','',c.q);h.tabIndex=-1;box.append(h);
 if(c.r||c.m){const x=el('div','where');if(c.r)x.append(el('p','',c.r));
  if(c.m){const p=el('p','',c.m.n+' markieren, '+c.m.at+': '),m=el('mark','',c.m.t);m.style.background=c.m.c;p.append(el('br'),m);x.append(p)}box.append(x)}
 const seg=el('div','seg people');S.names.forEach((n,p)=>{const b=btn('',n,()=>{who=p;list();card()});b.setAttribute('aria-pressed',p===who);seg.append(b)});box.append(seg);
 const lab=el('label','big',who?'Kommentar für '+S.names[who]:'Mein Kommentar');lab.htmlFor='t';const t=el('textarea');t.id='t';t.value=ans(c);t.placeholder='Eigener Gedanke in ein paar Sätzen';
 const grow=()=>{const y=box.scrollTop;t.style.height='auto';t.style.height=Math.max(150,t.scrollHeight+4)+'px';box.scrollTop=y};
 const st=el('p','saved',store?'Wird automatisch gespeichert':'Vorschau: Eingaben gehen beim Schließen verloren');
 t.oninput=()=>{S.text[c.id+'|'+who]=t.value;grow();if(save())st.textContent='Gespeichert';reset.hidden=!c.a[who]||t.value===c.a[who];fin.disabled=!t.value.trim();if(!t.value.trim()&&done(c)){delete S.done[c.id+'|'+who];save();paintFin();list()}};
 box.append(lab,t,st);
 const acts=el('div','acts'),fin=btn('btn','',()=>{const key=c.id+'|'+who;if(S.done[key])delete S.done[key];else S.done[key]=1;save();paintFin();list()});
 const paintFin=()=>{const d=done(c);fin.className='btn '+(d?'ok':'main');fin.textContent=d?'✓ Fertig':'Als fertig markieren';fin.setAttribute('aria-pressed',d)};paintFin();fin.disabled=!t.value.trim();
 const star=btn('btn star','',()=>{if(S.star[c.id])delete S.star[c.id];else S.star[c.id]=1;save();ps();list()});const ps=()=>{star.textContent=S.star[c.id]?'★ Gemerkt':'☆ Merken';star.setAttribute('aria-pressed',!!S.star[c.id])};ps();
 acts.append(fin,star,btn('btn','Groß anzeigen',meet));box.append(acts);
 if(c.s&&who===0){const d=el('details');d.append(el('summary','','Falls schon jemand geantwortet hat'),el('p','',c.s));box.append(d)}
 const l=el('div','links');if(c.u){const o=el('a','','Im Original lesen');o.href=c.u;o.target='_blank';o.rel='noopener noreferrer';l.append(o)}
 const reset=btn('','Vorschlag wiederherstellen',()=>{ask('Deinen Text durch den Vorschlag ersetzen?','Ersetzen',()=>{delete S.text[c.id+'|'+who];save();card();toast('Vorschlag wiederhergestellt')})});reset.hidden=!c.a[who]||t.value===c.a[who];l.append(reset);
 if(c.own)l.append(btn('','Frage löschen',()=>ask('Diese Frage und ihre Kommentare löschen?','Löschen',()=>{const key=w+'-'+K;S.own[key]=S.own[key].filter(x=>x.id!==c.id);for(const o of [S.text,S.done])for(const p of [0,1,2])delete o[c.id+'|'+p];delete S.star[c.id];save();id=null;document.body.classList.remove('open');list();card()})));
 box.append(l);grow();
}
function meet(){const d=$('#meet');if(!d.open)d.showModal();const f=cur();if(!f)return d.close();const c=f[1],q=seq(),i=q.findIndex(x=>x[1].id===id);d.replaceChildren();
 const b=el('div','bar');b.append(el('span','',c.l+' · '+S.names[who]),btn('quiet','Schließen',()=>d.close()));
 const x=el('div','txt');x.append(el('h2','',c.q),el('p','',ans(c)||'Noch kein Kommentar.'));if(c.r)x.append(el('small','',c.r));
 const n=el('div','foot'),p=btn('btn','‹ Zurück',()=>{step(-1);meet()}),z=btn('btn','Weiter ›',()=>{step(1);meet()});p.disabled=i<1;z.disabled=i<0||i>=q.length-1;n.append(p,z);d.append(b,x,n)}
function sheet(title){const d=$('#sheet');d.replaceChildren();const r=el('div','row');r.append(el('h2','',title),btn('quiet','Schließen',()=>d.close()));d.append(r);d.setAttribute('aria-label',title);if(!d.open)d.showModal();return d}
function ask(q,yes,f){const d=sheet('Bitte bestätigen');d.append(el('p','',q));const a=el('div','acts');a.append(btn('btn main',yes,()=>{d.close();f()}),btn('btn','Abbrechen',()=>d.close()));d.append(a)}
function addForm(K){const d=sheet('Eigene Frage');d.append(el('p','',NAMES[K]+', '+range()));
 const l1=el('label','','Stelle, zum Beispiel „Absatz 4“'),a=el('input');a.type='text';l1.append(a);const l2=el('label','','Frage'),q=el('textarea');q.style.minHeight='100px';l2.append(q);
 const r=el('div','acts'),go2=btn('btn main','Hinzufügen',()=>{const key=w+'-'+K,n={id:'o'+Date.now().toString(36),l:a.value.trim()||'Eigene Frage',q:q.value.trim()};(S.own[key]??=[]).push(n);save();d.close();go(K,n.id)});go2.disabled=true;q.oninput=()=>go2.disabled=!q.value.trim();r.append(go2);d.append(l1,l2,r);a.focus()}
const standalone=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
function settings(){const d=sheet('Einstellungen');
 if(!store)d.append(el('p','warn','Dies ist nur die Vorschau. Hier kann noch nichts dauerhaft gespeichert werden.'));
 else if(!standalone()){d.append(el('h3','','Auf dem iPad installieren'));const o=el('ol');['Diese Seite in Safari öffnen','Auf Teilen tippen (Quadrat mit Pfeil nach oben)','„Aggiungi alla schermata Home“ (Zum Home-Bildschirm) wählen','Falls angezeigt: „Apri come app web“ (Als Web-App öffnen) einschalten','Ab dann immer über das Symbol öffnen'].forEach(x=>o.append(el('li','',x)));d.append(o)}
 d.append(el('h3','','Namen'));S.names.forEach((n,i)=>{const l=el('label','','Person '+(i+1)),x=el('input');x.type='text';x.maxLength=18;x.value=n;x.oninput=()=>{S.names[i]=x.value.trim()||fresh().names[i];save();card()};l.append(x);d.append(l)});
 d.append(el('h3','','Sicherung'),el('p','','Deine Kommentare liegen nur auf diesem Gerät. Sichere sie ab und zu als Datei. Du kannst hier auch deinen „Studio-Fortschritt“ aus Studio Personale laden.'));
 const a=el('div','acts');a.append(btn('btn main','Jetzt sichern',backup));const l=el('label','btn','Sicherung laden'),f=el('input');f.type='file';f.accept='.json,application/json';f.onchange=()=>load(f);l.append(f);a.append(l);d.append(a)}
async function backup(){const name='Meine-Woche-'+new Date(today).toISOString().slice(0,10)+'.json',file=new File([JSON.stringify(S)],name,{type:'application/json'});
 try{if(navigator.canShare?.({files:[file]})&&/iP(ad|hone)|Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1){await navigator.share({files:[file]});return}}catch(e){if(e.name==='AbortError')return}
 const a=el('a');a.href=URL.createObjectURL(file);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
async function load(f){const file=f.files[0];f.value='';if(!file)return;let n;
 try{if(file.size>2e7)throw 0;const x=JSON.parse(await file.text());
  if(x.format==='Studio-31-v1')n=old(x);else if(valid(x))n={...fresh(),...x};else throw 0}catch{toast('Diese Datei passt nicht. Nichts wurde geändert.');return}
 ask('Die Kommentare auf diesem Gerät werden durch die Datei ersetzt.','Laden',()=>{const before=S;S=n;if(store&&!save()){S=before;toast('Laden fehlgeschlagen. Nichts wurde geändert.');return}id=null;document.body.classList.remove('open');list();card();toast(store?'Sicherung geladen':'Nur für diese Vorschau geladen')})}
function old(x){const n={...structuredClone(S)};if(!Array.isArray(x.work)||x.work.length!==3)throw 0;
 x.work.forEach((rows,K)=>['mine','kids',Object.keys(rows?.[9]||{}).find(x=>/^kids\d+$/.test(x))].forEach((key,p)=>{const v=rows?.[9]?.[key];if(Array.isArray(v))v.forEach((t,i)=>{if(typeof t==='string'&&DATA.weeks[0][K].some(c=>c.id===K+'-'+i))n.text[K+'-'+i+'|'+p]=t})}));
 const h=x.work[0]?.[0]?.handbook||{};for(const [a,v] of Object.entries(h)){if(typeof v!=='string')continue;let m;if(m=a.match(/^(\d+):([012])$/))n.text['h'+m[1]+'|'+m[2]]=v;else if((m=a.match(/^star:(.+)$/))&&v==='1')n.star[m[1]]=1}
 for(const p of [0,1,2])if(h['18:'+p+'b']){const c=DATA.weeks[5][0].find(c=>c.id==='h18');n.text['h18|'+p]=(n.text['h18|'+p]??c.a[p])+'\n\n'+h['18:'+p+'b']}
 return n}
function week(x){w=x;id=null;k=cards(2).length?2:0;document.body.classList.remove('open');list();$('#list').scrollTop=0;card()}
$('#prev').onclick=()=>week(w-1);$('#nextw').onclick=()=>week(w+1);$('#week').onclick=()=>week(NOW);$('#more').onclick=settings;
document.querySelectorAll('#filter button').forEach(b=>b.onclick=()=>{filter=b.dataset.f;list();if(id)card()});
$('#meet').addEventListener('close',()=>{list();card()});
addEventListener('resize',()=>{const t=$('#t');if(t&&document.activeElement!==t){t.style.height='auto';t.style.height=Math.max(150,t.scrollHeight+4)+'px'}});
{const wd=new Date(today).getUTCDay();k=wd===0||wd>4?2:1;if(!cards(k).length)k=[1,0,2].find(K=>cards(K).length)??1}
list();card();
if(store){navigator.storage?.persist?.().catch(()=>{});if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})}
})();
