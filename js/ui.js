// Gemeinsame Bedienelemente: Icons, Toasts, Bestätigungsdialog, Ladezustand für Knöpfe,
// Plus/Minus-Knöpfe für Zählfelder, Kompaktansicht breiter Tabellen, Scroll-Hinweise und sortierbare Tabellen.
// Wird vor app.js geladen; nutzt nur das DOM aus index.html.
const icon=(n,c='')=>`<svg class="ic${c?' '+c:''}" aria-hidden="true"><use href="#i-${n}"/></svg>`;

// Toast unten am Bildschirm. typ: 'ok' | 'err' | 'info'. Fehler bleiben stehen, bis man sie schließt.
function toast(text,typ){
 const box=document.getElementById('toasts');if(!box||!text)return;
 typ=typ||(/fehlgeschlagen|Fehler|nicht möglich|nur dem|nur freigegebenen|Bitte|muss/i.test(text)?'err':'ok');
 const t=document.createElement('div');t.className='toast '+typ;t.setAttribute('role',typ=='err'?'alert':'status');
 t.innerHTML=icon(typ=='err'?'alert':'check')+'<span></span><button type="button" class="icb" aria-label="Meldung schließen">'+icon('x')+'</button>';
 t.querySelector('span').textContent=text;
 const off=()=>{t.classList.add('out');setTimeout(()=>t.remove(),200)};
 t.querySelector('button').onclick=off;
 box.append(t);while(box.children.length>3)box.firstChild.remove();
 if(typ!='err')setTimeout(off,4000)}

// Bestätigung vor Aktionen, die Daten löschen oder zurücksetzen. Liefert ein Promise<boolean>.
function confirmDlg(text,okLabel){
 const d=document.getElementById('cfm');
 if(!d||typeof d.showModal!='function')return Promise.resolve(window.confirm(text));
 document.getElementById('cfm-t').textContent=text;document.getElementById('cfm-ok').textContent=okLabel||'OK';
 return new Promise(res=>{
  const done=v=>{d.close();res(v)};
  document.getElementById('cfm-ok').onclick=()=>done(true);document.getElementById('cfm-no').onclick=()=>done(false);
  d.oncancel=e=>{e.preventDefault();done(false)};
  d.showModal();document.getElementById('cfm-no').focus()})}

// Knopf während einer Speicher-Aktion sperren und eine Ladeanzeige zeigen.
async function busy(btn,p){
 if(btn){btn.disabled=true;btn.classList.add('busy');btn.setAttribute('aria-busy','true')}
 try{return await p}finally{if(btn&&btn.isConnected){btn.disabled=false;btn.classList.remove('busy');btn.removeAttribute('aria-busy')}}}

// Zählfeld mit [−] Wert [+]. Die Knöpfe ändern das Feld und lösen ein input-Ereignis aus,
// damit die vorhandenen Handler (onIn, onEd) wie beim Tippen rechnen und speichern.
// bare: ohne sichtbare Beschriftung (Tabellenzelle), das Feld trägt dann aria-label.
const stepper=(lab,attrs,val,id,bare)=>`<div class="fld cnt">${bare?'':`<label for="${id}">${lab}</label>`}<div class="stp"><button type="button" class="sb" data-sb="-1" tabindex="-1" aria-label="${lab} minus 1">${icon('minus')}</button><input id="${id}"${bare?` aria-label="${lab}"`:''} type="number" min="0" step="1" inputmode="numeric" enterkeyhint="next" ${attrs} value="${val===0||val==null?'':val}"><button type="button" class="sb" data-sb="1" tabindex="-1" aria-label="${lab} plus 1">${icon('plus')}</button></div></div>`;
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-sb]');if(!b)return;
 const i=b.parentElement.querySelector('input');if(!i||i.disabled)return;
 i.value=Math.max(0,(parseFloat(i.value)||0)+(+b.dataset.sb))||'';
 i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));
 if(navigator.vibrate)try{navigator.vibrate(8)}catch(x){}
 i.closest('.fld').classList.remove('pop');void i.offsetWidth;i.closest('.fld').classList.add('pop')});

// Zahlenfelder: Inhalt beim Antippen markieren, damit man direkt überschreiben kann.
document.addEventListener('focusin',e=>{const t=e.target;if(t.tagName=='INPUT'&&(t.type=='number'||t.inputMode=='decimal'||t.inputMode=='numeric'))setTimeout(()=>{try{t.select()}catch(x){}},0)});

// Breite Tabellen: Auf schmalen Bildschirmen nur die wichtigsten Spalten zeigen, Umschalter „Alle Spalten“.
// h2id: Überschrift vor der Tabelle, cols: Spaltennummern (ab 0), die zuerst verborgen sind.
const CMP_OPEN=new Set();
function compact(h2id,cols){
 const h=document.getElementById(h2id);if(!h)return;
 let w=h.nextElementSibling;while(w&&w.tagName!='H2'&&!(w.classList.contains('w')&&!w.classList.contains('cw')))w=w.nextElementSibling;
 if(!w||w.tagName=='H2')return;
 const tb=w&&w.querySelector('table');if(!tb)return;
 [...tb.rows].forEach(r=>{if([...r.cells].some(c=>c.colSpan>1))return;[...r.cells].forEach((c,j)=>{if(cols.includes(j))c.classList.add('opt')})});
 w.classList.add('cmp');w.classList.toggle('all',CMP_OPEN.has(h2id));w.dataset.cmp=h2id;
 if(!w.previousElementSibling||!w.previousElementSibling.classList.contains('tglw'))
  w.insertAdjacentHTML('beforebegin',`<div class="tglw"><button type="button" class="tgl" data-cols="${h2id}" aria-pressed="${CMP_OPEN.has(h2id)}">${icon('columns')}<span>${CMP_OPEN.has(h2id)?'Weniger Spalten':'Alle Spalten'}</span></button></div>`)}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-cols]');if(!b)return;const id=b.dataset.cols,on=!CMP_OPEN.has(id);
 on?CMP_OPEN.add(id):CMP_OPEN.delete(id);
 const w=document.querySelector(`.w[data-cmp="${id}"]`);if(w)w.classList.toggle('all',on);
 b.setAttribute('aria-pressed',on);b.querySelector('span').textContent=on?'Weniger Spalten':'Alle Spalten';shadows()});

// Hinweis, dass sich eine Tabelle seitlich schieben lässt (Schatten links, Ausblenden rechts).
function shadow(w){const m=w.scrollWidth-w.clientWidth;w.classList.toggle('sl',w.scrollLeft>2);w.classList.toggle('sr',m>2&&w.scrollLeft<m-2)}
function shadows(){document.querySelectorAll('.w').forEach(shadow)}
document.addEventListener('scroll',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('w'))shadow(t)},true);
addEventListener('resize',()=>shadows());

// Sortierbare Tabellen (alle Datentabellen der Seite, einheitlich):
// Klick auf eine Spaltenüberschrift sortiert aufsteigend, der nächste Klick auf dieselbe Spalte absteigend, danach im Wechsel.
// Eine andere Spalte beginnt wieder aufsteigend. Zahlen (auch „1.234,5“, „12,50 €“, „3.“) numerisch, Datumswerte chronologisch,
// sonst Text mit localeCompare('de'). Leere Werte („“, „–“, in Zahlenspalten auch „x“) stehen immer am Ende. Felder (input/select) zählen mit ihrem Wert.
// Die Überschrift bekommt einen <button> (Tastatur), aria-sort und ▲/▼. Preiszeile (tr.prow) bleibt oben, Summenzeilen (tr.sum) unten.
// Neue Tabellen werden automatisch erkannt (MutationObserver); die gewählte Sortierung bleibt je Tabelle erhalten,
// Schlüssel ist die id der Überschrift (h2) davor. Tabellen mit data-nosort (z. B. manuelle Reihenfolge) bleiben unverändert.
// SRT[key] = {c: Spalte ab 0, d: 'ascending'|'descending'}
const SRT={};
const srtText=c=>{if(!c)return'';const f=c.querySelector('input,select,textarea');
 if(f)return(f.tagName=='SELECT'?(f.selectedOptions[0]||{}).textContent||'':f.value||'').trim();
 return c.textContent.replace(/\s+/g,' ').trim()};
const srtNum=t=>{let u=t.replace(/[€%\s ]/g,'').replace(/^[×x]/,'').replace(/\.$/,'');
 if(/^[-−]?\d{1,3}(\.\d{3})+(,\d+)?$/.test(u))u=u.replace(/\./g,'');   // 1.234,5 (Tausenderpunkte)
 u=u.replace('−','-');
 if(/^-?\d+(,\d+)?$/.test(u))return parseFloat(u.replace(',','.'));
 if(/^-?\d*\.\d+$/.test(u))return parseFloat(u);
 return null};
const srtDate=t=>{let m=t.match(/^(\d{1,2})\.(\d{1,2})\.(\d{2}|\d{4})$/);
 if(m){const y=m[3].length==2?2000+ +m[3]:+m[3];return y*10000+ +m[2]*100+ +m[1]}
 if((m=t.match(/^(\d{4})-(\d{2})-(\d{2})$/)))return+m[1]*10000+ +m[2]*100+ +m[3];
 if((m=t.match(/^(\d{1,2})\/(\d{4})$/)))return+m[2]*10000+ +m[1]*100;   // „7/2002“ (Monat bzw. Abend/Jahr)
 return null};
const srtEmpty=t=>!t||/^[–—-]$/.test(t);
function srtKey(tb){
 let el=tb.closest('.w')||tb;while(el&&el.previousElementSibling){el=el.previousElementSibling;if(el.tagName=='H2')return el.id||el.textContent.trim()}
 return'tbl:'+[...tb.rows[0].cells].map(c=>c.textContent.trim()).join('|')}
function srtHead(tb){const r=tb.rows[0];return r&&r.cells.length&&[...r.cells].every(c=>c.tagName=='TH')?r:null}
// Eine Tabelle nach SRT sortieren und die Kennzeichnung (aria-sort, ▲/▼) setzen.
function srtApply(tb){
 const hd=srtHead(tb);if(!hd)return;const key=tb.dataset.sk,s=SRT[key],ths=[...hd.cells];
 ths.forEach((th,j)=>{if(th.querySelector('.sbh'))th.setAttribute('aria-sort',s&&s.c===j?s.d:'none')});
 if(!s||s.c>=ths.length||!ths[s.c].querySelector('.sbh'))return;
 const rows=[...tb.rows].filter(r=>r!==hd),top=rows.filter(r=>r.classList.contains('prow')),bot=rows.filter(r=>r.classList.contains('sum')),
  body=rows.filter(r=>!top.includes(r)&&!bot.includes(r));
 if(body.length<2)return;
 const it=body.map((r,i)=>{const t=srtText(r.cells[s.c]);return{r,i,t,e:srtEmpty(t)}});
 // „x“ steht in Zahlenspalten für „nicht dabei“ und zählt dort wie ein leerer Wert.
 const ph=x=>/^[x×]$/i.test(x.t),full=it.filter(x=>!x.e&&!ph(x)),
  typ=full.length&&full.every(x=>srtNum(x.t)!=null)?'n':full.length&&full.every(x=>srtDate(x.t)!=null)?'d':'s';
 if(typ!='s')it.forEach(x=>{if(ph(x))x.e=true});
 it.forEach(x=>{if(!x.e)x.v=typ=='n'?srtNum(x.t):typ=='d'?srtDate(x.t):x.t});
 const dir=s.d=='descending'?-1:1;
 it.sort((a,b)=>{if(a.e||b.e)return(a.e-b.e)||a.i-b.i;   // leere Werte immer ans Ende
  const c=typ=='s'?a.v.localeCompare(b.v,'de',{numeric:true,sensitivity:'base'}):a.v-b.v;return c*dir||a.i-b.i});
 const p=hd.parentNode;[...top,...it.map(x=>x.r),...bot].forEach(r=>p.appendChild(r))}
// Überschriften einer Tabelle mit Sortierknöpfen versehen (einmal je Tabelle) und gespeicherte Sortierung anwenden.
function srtInit(tb){
 tb.dataset.st='1';if(tb.hasAttribute('data-nosort'))return;
 const hd=srtHead(tb);if(!hd)return;tb.dataset.sk=srtKey(tb);
 [...hd.cells].forEach((th,j)=>{
  if(!th.textContent.trim()||th.colSpan>1||th.querySelector('button,input,select'))return;
  const b=document.createElement('button');b.type='button';b.className='sbh';b.dataset.sc=j;
  while(th.firstChild)b.appendChild(th.firstChild);th.appendChild(b);th.classList.add('srt')});
 srtApply(tb)}
// Alle noch nicht vorbereiteten Tabellen vorbereiten. Bleibt als globale Funktion für bestehende Aufrufe erhalten.
function sortTables(){document.querySelectorAll('table:not([data-st])').forEach(srtInit)}
document.addEventListener('click',e=>{
 const b=e.target.closest('button.sbh');if(!b)return;const tb=b.closest('table'),j=+b.dataset.sc,k=tb.dataset.sk,s=SRT[k];
 SRT[k]={c:j,d:s&&s.c===j&&s.d=='ascending'?'descending':'ascending'};srtApply(tb)});
new MutationObserver(sortTables).observe(document.documentElement,{childList:true,subtree:true});
if(document.readyState!='loading')sortTables();else document.addEventListener('DOMContentLoaded',sortTables);
