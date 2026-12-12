// Hauptseite „Dortmunder“: Auswertung aller Dortmunder-Ergebnisse.
// Quellen: DT_XL (Excel 2000–2025, js/dortmunder-historie-data.js) und ab 2026 die über die Eingabe gespeicherten Abende (HIST[].blatt).
// „x“ = nicht dabei gewesen. Einträge mit 0 Punkten (angekreuzt, aber nichts eingetragen) zählen nicht als Ergebnis.
let DTY='',DTSEL=null,DTSCH=null; // DTY bzw. DTSEL leer/null = Standard (laufendes Jahr, ohne Daten dafür das neueste); DTSEL: angehakte Jahre für die Gesamtübersicht, [] = alle Jahre; DTSCH: Spalte „Schnitt“ der Jahrestabelle
const dtName=n=>/^andr[eé]$/i.test(String(n).trim())?'Trunsen':/^petzi$/i.test(String(n).trim())?'Pätzi':String(n).trim();
const DT_MINT=4; // Mindestzahl Teilnahmen im Jahr für „Bester“ in „Schnitt des Clubs pro Jahr“
const dtN1=v=>(+v).toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:1});
const dtT=(hd,rows)=>`<div class="w"><table><tr>${hd.map(x=>`<th>${x}</th>`).join('')}</tr>${rows.join('')}</table></div>`;
function dtData(){
 const R=[];
 Object.entries(typeof DT_XL!=='undefined'?DT_XL:{}).forEach(([y,m])=>Object.entries(m).forEach(([n,a])=>a.forEach((v,i)=>{if(v>0)R.push({n,y:+y,e:i+1,v})})));
 const by={};
 HIST.filter(h=>h.date>='2026-01-01'&&h.blatt&&h.blatt.length).forEach(h=>(by[h.date.slice(0,4)]=by[h.date.slice(0,4)]||[]).push(h));
 Object.entries(by).forEach(([y,l])=>l.sort((a,b)=>a.date<b.date?-1:1).forEach((h,i)=>h.blatt.forEach(b=>{const v=+b.s;if(v>0)R.push({n:dtName(b.name),y:+y,e:i+1,v,d:h.date})})));
 return R}
const dtDef=years=>{const cy=new Date().getFullYear();return years.includes(cy)?cy:years[years.length-1]};
const dtWhen=r=>r.d?dd(r.d):`${r.y}, Abend ${r.e}`;
const dtAvg=a=>a.length?a.reduce((s,r)=>s+r.v,0)/a.length:null;
const dtSum=a=>a.reduce((s,r)=>s+r.v,0);
function dtRank(list,desc){
 const s=list.slice().sort((a,b)=>desc?b.v-a.v:a.v-b.v||0),lim=s[Math.min(9,s.length-1)];
 if(!lim)return[];
 const top=s.filter(r=>desc?r.v>=lim.v:r.v<=lim.v);
 return top.map(r=>({...r,rang:1+s.findIndex(x=>x.v==r.v)}))}
function dortmunder(){
 const el=$('#dort'),R=dtData();
 if(!R.length){el.innerHTML='<h2 id="dt-tab">Dortmunder</h2>'+emptyCard('Keine Dortmunder-Daten vorhanden.');sub();return}
 const years=[...new Set(R.map(r=>r.y))].sort((a,b)=>a-b);if(DTSEL)DTSEL=DTSEL.filter(y=>years.includes(y));const names=[...new Set(R.map(r=>r.n))].sort((a,b)=>a.localeCompare(b,'de'));
 const Y=years.includes(+DTY)?+DTY:dtDef(years),RY=R.filter(r=>r.y==Y),nE=Y<=2025?13:Math.max(...RY.map(r=>r.e));
 // 1. Tabelle eines Jahres: Abende 1–13, Summe, Schnitt
 const nm=[...new Set(RY.map(r=>r.n))].sort((a,b)=>a.localeCompare(b,'de'));
 const e=Array.from({length:nE},(_,i)=>i+1);
 // Tabelle beim Aufruf nach „Schnitt“ sortieren; bleibt bei Jahreswechsel auf „Schnitt“, solange keine andere Spalte gewählt wurde.
 if(SRT['dt-tab']==null||SRT['dt-tab']===DTSCH)SRT['dt-tab']=e.length+2;DTSCH=e.length+2;
 const t1=dtT(['Name',...e,'Summe','Schnitt'],[...nm.map(n=>{const a=RY.filter(r=>r.n==n);
  return`<tr><td>${esc(n)}</td>${e.map(i=>{const r=a.find(x=>x.e==i);return`<td>${r?r.v:'x'}</td>`}).join('')}<td><b>${dtSum(a)}</b></td><td class="cv"><b>${dtN1(dtAvg(a))}</b></td></tr>`}),
  `<tr class="sum"><td><b>Schnitt Club</b></td>${e.map(i=>{const a=RY.filter(r=>r.e==i);return`<td><b>${a.length?dtN1(dtAvg(a)):''}</b></td>`}).join('')}<td><b>${dtSum(RY)}</b></td><td class="cv"><b>${dtN1(dtAvg(RY))}</b></td></tr>`]);
 // 2. Schnitt pro Jahr pro Kegler
 const t2=dtT(['Name',...years],[...names.map(n=>`<tr><td>${esc(n)}</td>${years.map(y=>{const a=R.filter(r=>r.n==n&&r.y==y);return`<td>${a.length?dtN1(dtAvg(a)):''}</td>`}).join('')}</tr>`),
  `<tr class="sum"><td><b>Schnitt Club</b></td>${years.map(y=>`<td><b>${dtN1(dtAvg(R.filter(r=>r.y==y)))}</b></td>`).join('')}</tr>`]);
 // 3. Schnitt gesamt pro Kegler (Jahre wählbar, siehe dtGes)
 // 4. Maximum / Minimum pro Kegler
 const mm=names.map(n=>{const a=R.filter(r=>r.n==n),mx=a.reduce((p,r)=>r.v>p.v?r:p),mi=a.reduce((p,r)=>r.v<p.v?r:p);return{n,mx,mi}}).sort((a,b)=>b.mx.v-a.mx.v||a.n.localeCompare(b.n,'de'));
 const t4=dtT(['Name','Maximum','erreicht','Minimum','erreicht'],mm.map(x=>`<tr><td>${esc(x.n)}</td><td class="cv"><b>${x.mx.v}</b></td><td>${dtWhen(x.mx)}</td><td class="cv"><b>${x.mi.v}</b></td><td>${dtWhen(x.mi)}</td></tr>`));
 // 5. Schnitt des Clubs pro Jahr
 // Bester Kegler des Jahres: höchster Schnitt unter allen mit mindestens DT_MINT Teilnahmen in dem Jahr (Gleichstand: alle Namen).
 const dtBest=a=>{const g={};a.forEach(r=>(g[r.n]=g[r.n]||[]).push(r));const c=Object.entries(g).filter(([,l])=>l.length>=DT_MINT).map(([n,l])=>({n,v:dtAvg(l)}));
  if(!c.length)return null;const mx=Math.max(...c.map(x=>x.v));return{n:c.filter(x=>x.v==mx).map(x=>x.n).sort((x,y)=>x.localeCompare(y,'de')).join(', '),v:mx}};
 const t5=dtT(['Jahr','Abende','Teilnahmen','Ø Teilnehmer pro Abend','Summe','Schnitt Club','Bester','Schnitt Bester'],[...years.map(y=>{const a=R.filter(r=>r.y==y),ab=new Set(a.map(r=>r.e)).size,b=dtBest(a);return`<tr><td>${y}</td><td>${ab}</td><td>${a.length}</td><td>${dtN1(a.length/ab)}</td><td>${dtSum(a)}</td><td class="cv"><b>${dtN1(dtAvg(a))}</b></td><td>${b?esc(b.n):'–'}</td><td>${b?dtN1(b.v):''}</td></tr>`}),
  `<tr class="sum"><td><b>Gesamt</b></td><td><b>${new Set(R.map(r=>r.y+'-'+r.e)).size}</b></td><td><b>${R.length}</b></td><td></td><td><b>${dtSum(R)}</b></td><td class="cv"><b>${dtN1(dtAvg(R))}</b></td><td></td><td></td></tr>`]);
 // 6./7. Rekorde und Minusrekorde (Top/Flop 10 Einzelwerte, Gleichstände am Ende der Liste zählen mit)
 const rk=l=>dtT(['Rang','Name','Punkte','Jahr / Abend'],l.map(r=>`<tr><td>${r.rang}.</td><td>${esc(r.n)}</td><td class="cv"><b>${r.v}</b></td><td>${dtWhen(r)}</td></tr>`));
 // Diagramme (nur aktuelle Mitglieder; Platzierung und Schnitt Club zählen weiter alle Kegler)
 const cur=dtCur(R,years),col=dtCol(cur);
 DTCH.tab=dtModelTab(RY,nm,cur,col);DTCH.jahr=dtModelJahr(R,years,cur,col);
 el.innerHTML=`<h2 id="dt-tab">Dortmunder <span class="mu">${years[0]}–${years[years.length-1]}: ${R.length} Einzelergebnisse an ${new Set(R.map(r=>r.y+'-'+r.e)).size} Abenden</span></h2>`
 +`<div class="top"><label>Jahr <select id="dty">${[...years].reverse().map(y=>`<option${y==Y?' selected':''}>${y}</option>`).join('')}</select></label>${dtViewSw('tab')}</div>`
 +(DTV.tab=='dia'?dtCard('tab',`Verlauf ${Y}`):t1)
 +`<h2 id="dt-jahr">Schnitt pro Jahr pro Kegler</h2><div class="top">${dtViewSw('jahr')}</div>`
 +(DTV.jahr=='dia'?dtCard('jahr','Schnitt pro Jahr'):t2)
 +`<div id="dt-gesbox">${dtGes(R,years)}</div>`
 +`<h2 id="dt-mm">Maximum und Minimum pro Kegler</h2>${t4}`
 +`<h2 id="dt-club">Schnitt des Clubs pro Jahr <span class="mu">Bester: höchster Schnitt mit mindestens ${DT_MINT} Teilnahmen im Jahr</span></h2>${t5}`
 +`<h2 id="dt-rek">Rekorde</h2>${rk(dtRank(R,true))}`
 +`<h2 id="dt-min">Minusrekorde</h2>${rk(dtRank(R,false))}`;
 if(typeof sortTables==='function')sortTables();
 compact('dt-tab',e.map(i=>i));compact('dt-ges',[3,5]);compact('dt-club',[1,2,3,4]);dtDraw();sub()}
// Gesamtübersicht: Schnitt pro Kegler über alle oder über einzeln angehakte Jahre.
function dtGes(R,years){
 const ds=DTSEL||[dtDef(years)],sel=ds.length?ds:years,RS=R.filter(r=>sel.includes(r.y)),names=[...new Set(RS.map(r=>r.n))].sort((a,b)=>a.localeCompare(b,'de'));
 const g=names.map(n=>{const a=RS.filter(r=>r.n==n);return{n,a:a.length,s:dtSum(a),avg:dtAvg(a),y0:Math.min(...a.map(r=>r.y)),y1:Math.max(...a.map(r=>r.y))}}).sort((a,b)=>b.avg-a.avg||b.a-a.a);
 const when=ds.length?ds.join(', '):`alle Jahre ${years[0]}–${years[years.length-1]}`;
 const boxes=`<div class="top dtj"><label><input type="checkbox" id="dtj-all"${ds.length?'':' checked'}> <b>Alle</b></label>${years.map(y=>`<label><input type="checkbox" data-dtj="${y}"${ds.includes(y)?' checked':''}> ${y}</label>`).join('')}</div>`;
 const rows=g.length?[...g.map((x,i)=>`<tr><td>${i+1}.</td><td>${esc(x.n)}</td><td>${x.a}</td><td>${x.s}</td><td class="cv"><b>${dtN1(x.avg)}</b></td><td>${x.y0==x.y1?x.y0:x.y0+'–'+x.y1}</td></tr>`),
  `<tr class="sum"><td></td><td><b>Club</b></td><td><b>${RS.length}</b></td><td><b>${dtSum(RS)}</b></td><td class="cv"><b>${dtN1(dtAvg(RS))}</b></td><td></td></tr>`]:['<tr><td colspan="6" class="mu">Keine Ergebnisse.</td></tr>'];
 return`<h2 id="dt-ges">Schnitt gesamt pro Kegler <span class="mu">Zeitraum: ${when}</span></h2>${boxes}${dtT(['Rang','Name','Teilnahmen','Summe','Schnitt gesamt','Jahre'],rows)}`}
document.addEventListener('change',e=>{
 const t=e.target;if(!t.closest||!t.closest('#dort'))return;
 if(t.id=='dtj-all'||t.dataset.dtj){
  const R=dtData(),years=[...new Set(R.map(r=>r.y))].sort((a,b)=>a-b);
  if(DTSEL==null)DTSEL=[dtDef(years)];
  if(t.id=='dtj-all')DTSEL=[];else{const y=+t.dataset.dtj;DTSEL=t.checked?[...DTSEL,y].sort((a,b)=>a-b):DTSEL.filter(x=>x!=y)}
  $('#dt-gesbox').innerHTML=dtGes(R,years);if(typeof sortTables==='function')sortTables();compact('dt-ges',[3,5]);
  const f=DTSEL.length&&t.dataset.dtj?$('#dort [data-dtj="'+t.dataset.dtj+'"]'):$('#dtj-all');if(f)f.focus({preventScroll:true})}});
document.addEventListener('change',e=>{if(e.target.id=='dty'){DTY=e.target.value;dortmunder();const s=$('#dty');if(s)s.focus({preventScroll:true})}});
// ---------- Diagramme (Rubriken „Tabelle“ und „Schnitt pro Jahr“) ----------
// DTV: Ansicht je Rubrik (tab = Tabelle, dia = Diagramm). DTM: Darstellung des Jahresverlaufs (rank = Platzierung gesamt, pts = Punkte je Spieltag).
// DTS: gewählte Mitspieler je Diagramm, null = alle, [] = keiner. „Alle“ schaltet um: alle an, oder alle aus, wenn schon alle an sind. DTCH: Daten der Diagramme zum Zeichnen.
let DTV={tab:'tab',jahr:'tab'},DTM='rank';const DTS={tab:null,jahr:null},DTCH={};
const DT_PAL=['#2a78d6','#eb6834','#1baf7a','#eda100','#e87ba4','#008300','#6250d6','#e34948','#0e8fa3','#8b5a2b','#a93fc4','#6d8f00','#5d7f99'];
// Aktuelle Mitglieder laut Mitgliederliste; ohne Liste (nicht geladen) die Kegler des letzten Jahres.
function dtCur(R,years){
 const m=[...(MEM.liste||[]),...(MEM.weitere||[])].map(dtName),all=new Set(R.map(r=>r.n));
 const c=m.filter(n=>all.has(n));
 return[...new Set(c.length?c:R.filter(r=>r.y==years[years.length-1]).map(r=>r.n))].sort((a,b)=>a.localeCompare(b,'de'))}
const dtCol=cur=>Object.fromEntries(cur.map((n,i)=>[n,DT_PAL[i%DT_PAL.length]]));
const dtRange=(a,b,s)=>{const r=[];for(let v=a;v<=b;v+=s)r.push(v);return r};
function dtModelTab(RY,nm,cur,col){
 const nP=Math.max(...RY.map(r=>r.e)),ab=Array.from({length:nP},(_,i)=>i+1);
 const pts=Object.fromEntries(nm.map(n=>[n,ab.map(i=>{const r=RY.find(x=>x.n==n&&x.e==i);return r?r.v:null})]));
 // Schnitt bis zum Spieltag (nur gespielte Abende); Platzierung = Rang nach diesem Schnitt, gleicher Schnitt = gleicher Platz.
 const avg=Object.fromEntries(nm.map(n=>{let s=0,c=0;return[n,pts[n].map(v=>{if(v!=null){s+=v;c++}return c?Math.round(s/c*10)/10:null})]}));
 const rank=Object.fromEntries(nm.map(n=>[n,ab.map((_,i)=>avg[n][i]==null?null:1+nm.filter(o=>avg[o][i]!=null&&avg[o][i]>avg[n][i]).length)]));
 const club=ab.map(i=>{const a=RY.filter(r=>r.e==i);return a.length?Math.round(dtAvg(a)*10)/10:null});
 const names=cur.filter(n=>nm.includes(n)),rk=DTM=='rank',vmax=Math.max(...RY.map(r=>r.v)),pmax=Math.max(100,Math.ceil(vmax/20)*20);
 const series=names.map(n=>({n,c:col[n],vals:rk?rank[n]:pts[n],ex:rk?avg[n]:null}));
 return{id:'tab',labels:ab.map(String),names,col,series,club:rk?null:club,dots:!rk,invert:rk,min:rk?1:0,max:rk?nm.length:pmax,
  ticks:rk?dtRange(1,nm.length,nm.length>15?2:1):dtRange(0,pmax,20),fmt:v=>rk?v+'.':String(v),tfmt:v=>rk?v+'.':String(v),
  tip:i=>(rk?'Platzierung nach Schnitt, Spieltag ':'Punkte an Spieltag ')+(i+1),aria:rk?'Platzierung nach Schnitt bis zum jeweiligen Spieltag':'Punkte je Spieltag',
  note:rk?'Platz nach dem Schnitt aller bis dahin gespielten Abende, Platz 1 oben. Die Linie beginnt mit dem ersten Abend, an dem jemand dabei war.':'Erreichte Punkte je Spieltag, kein Punkt = nicht dabei. Gestrichelt: Schnitt Club.'}}
function dtModelJahr(R,years,cur,col){
 const avg=(n,y)=>{const a=R.filter(r=>r.n==n&&r.y==y);return a.length?Math.round(dtAvg(a)*10)/10:null};
 const series=cur.map(n=>({n,c:col[n],vals:years.map(y=>avg(n,y))}));
 const club=years.map(y=>Math.round(dtAvg(R.filter(r=>r.y==y))*10)/10);
 const v=[...series.flatMap(s=>s.vals),...club].filter(x=>x!=null),mn=Math.floor((Math.min(...v)-2)/10)*10,mx=Math.ceil((Math.max(...v)+2)/10)*10;
 return{id:'jahr',labels:years.map(String),lw:36,names:cur,col,series,club,min:mn,max:mx,ticks:dtRange(mn,mx,10),fmt:dtN1,tfmt:String,
  tip:i=>'Schnitt '+years[i],aria:'Schnitt pro Jahr pro Kegler',note:'Schnitt pro Abend und Jahr. Lücke = in dem Jahr nicht gespielt. Gestrichelt: Schnitt Club.'}}
const dtViewSw=id=>`<div class="seg dtseg" role="group" aria-label="Ansicht">${[['tab','Tabelle'],['dia','Diagramm']].map(([k,l])=>`<button type="button" data-dtv="${id}:${k}" aria-pressed="${DTV[id]==k}"${DTV[id]==k?' class="on"':''}>${l}</button>`).join('')}</div>`;
function dtCard(id,title){
 const m=DTCH[id],sel=DTS[id],on=n=>!sel||sel.includes(n);
 const sw=id=='tab'?`<div class="seg dtseg" role="group" aria-label="Darstellung">${[['rank','Platzierung gesamt'],['pts','Punkte je Spieltag']].map(([k,l])=>`<button type="button" data-dtm="${k}" aria-pressed="${DTM==k}"${DTM==k?' class="on"':''}>${l}</button>`).join('')}</div>`
  :'';
 const chips=`<div class="dtchips" role="group" aria-label="Mitspieler auswählen"><button type="button" class="dtchip all" data-dtc="${id}" data-n="*" aria-pressed="${!sel}">Alle</button>`
  +m.names.map(n=>`<button type="button" class="dtchip" data-dtc="${id}" data-n="${esc(n)}" aria-pressed="${on(n)}" style="--c:${m.col[n]}"><span class="d"></span>${esc(n)}</button>`).join('')+'</div>';
 return`<section class="dtc" aria-label="${esc(title)}"><div class="dtc-h"><h3>${esc(title)}</h3>${sw}</div>${chips}`
  +`<div class="dtcv" data-ch="${id}"></div><p class="mu">${m.note}</p></section>`}
// Schnitt Club: Beschriftung mit Wert am Ende der gestrichelten Linie (wie Vorschlag C).
function dtClubLbl(m,X,Y,narrow){
 if(!m.club)return'';let i=-1;m.club.forEach((v,k)=>{if(v!=null)i=k});if(i<0)return'';
 const x=X(i)+10,y=Y(m.club[i]);
 return`<text x="${x.toFixed(1)}" y="${(y-2).toFixed(1)}" class="cll">${narrow?'Ø Club':'Schnitt Club'}</text><text x="${x.toFixed(1)}" y="${(y+12).toFixed(1)}" class="cll">${dtN1(m.club[i])}</text>`}
// Zeichnet alle sichtbaren Diagramme passend zur aktuellen Breite.
function dtDraw(){document.querySelectorAll('#dort .dtcv[data-ch]').forEach(el=>{const m=DTCH[el.dataset.ch];if(m)dtSvg(el,m)})}
function dtSvg(el,m){
 const W=Math.round(el.clientWidth);if(!W)return;
 const sel=DTS[m.id],narrow=W<560,H=narrow?300:380,L=narrow?38:50,Rp=m.club?(narrow?58:104):(narrow?10:18),T=14,B=34,w=W-L-Rp,h=H-T-B,nx=m.labels.length;
 const X=i=>L+(nx<2?w/2:i*w/(nx-1)),Y=v=>T+(m.invert?(v-m.min)/(m.max-m.min):(m.max-v)/(m.max-m.min))*h,f=x=>x.toFixed(1);
 const every=Math.max(1,Math.ceil(nx*(m.lw||26)/w));
 const S=m.series.filter(s=>!sel||sel.includes(s.n));
 const path=v=>{let d='',p=false;v.forEach((y,i)=>{if(y==null){p=false;return}d+=(p?'L':'M')+f(X(i))+' '+f(Y(y));p=true});return d};
 let s=`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${m.aria}">`
  +m.ticks.map(t=>`<line x1="${L}" x2="${L+w}" y1="${f(Y(t))}" y2="${f(Y(t))}" class="g"/><text x="${L-10}" y="${f(Y(t)+4)}" text-anchor="end">${m.tfmt(t)}</text>`).join('')
  +m.labels.map((l,i)=>i%every&&i!=nx-1?'':`<text x="${f(X(i))}" y="${T+h+22}" text-anchor="middle">${l}</text>`).join('')
  +`<line class="hl" x1="0" x2="0" y1="${T}" y2="${T+h}" visibility="hidden"/>`
  +(m.club?`<path d="${path(m.club)}" class="cl"/>`:'')
  +(m.dots?'':S.map(x=>`<path d="${path(x.vals)}" stroke="${x.c}" class="ln"/>`).join(''))
  +S.map(x=>x.vals.map((v,i)=>v==null?'':`<circle cx="${f(X(i))}" cy="${f(Y(v))}" r="${m.dots?(narrow?5:7):3.2}" fill="${x.c}"${m.dots?' class="pt"':''}/>`).join('')).join('')
  +dtClubLbl(m,X,Y,narrow)+'</svg>';
 if(!S.length)s+='<p class="dtnone">Keine Mitspieler gewählt.</p>';
 el.innerHTML=s+'<div class="dttip" hidden></div>';
 el._dt={W,xs:m.labels.map((_,i)=>X(i)),S,m}}
// Hinweis mit den Werten zum Spieltag bzw. Jahr unter dem Zeiger (Maus und Touch).
function dtHover(el,cx){
 const d=el._dt;if(!d)return;const r=el.getBoundingClientRect(),x=(cx-r.left)*d.W/r.width;
 let i=0;d.xs.forEach((v,k)=>{if(Math.abs(v-x)<Math.abs(d.xs[i]-x))i=k});
 const m=d.m,rows=d.S.filter(s=>s.vals[i]!=null).map(s=>({n:s.n,c:s.c,v:s.vals[i],ex:s.ex?s.ex[i]:null})).sort((a,b)=>m.invert?a.v-b.v:b.v-a.v);
 if(m.club&&m.club[i]!=null)rows.push({n:'Schnitt Club',c:'#0d0d0d',v:m.club[i],club:1});
 const hl=el.querySelector('.hl'),tp=el.querySelector('.dttip');
 hl.setAttribute('x1',d.xs[i]);hl.setAttribute('x2',d.xs[i]);hl.setAttribute('visibility','visible');
 tp.innerHTML=`<b class="t">${m.tip(i)}</b>`+(rows.length?rows.map(o=>`<div><i style="background:${o.c}"></i><span>${esc(o.n)}</span>${o.ex!=null?`<em>Ø ${dtN1(o.ex)}</em>`:''}<b>${o.club?dtN1(o.v):m.fmt(o.v)}</b></div>`).join(''):'<div>Keine Werte</div>');
 tp.hidden=false;const px=d.xs[i]*r.width/d.W,tw=tp.offsetWidth;
 tp.style.left=Math.max(0,px+16+tw>r.width?px-16-tw:px+16)+'px'}
function dtHide(el){const tp=el.querySelector('.dttip'),hl=el.querySelector('.hl');if(tp)tp.hidden=true;if(hl)hl.setAttribute('visibility','hidden')}
document.addEventListener('pointermove',e=>{const el=e.target.closest&&e.target.closest('#dort .dtcv');document.querySelectorAll('#dort .dtcv').forEach(x=>{if(x!=el)dtHide(x)});if(el)dtHover(el,e.clientX)});
document.addEventListener('pointerdown',e=>{const el=e.target.closest&&e.target.closest('#dort .dtcv');if(el)dtHover(el,e.clientX)});
document.addEventListener('click',e=>{
 const b=e.target.closest&&e.target.closest('#dort [data-dtv],#dort [data-dtm],#dort [data-dtc]');if(!b)return;
 let key;
 if(b.dataset.dtv){const[id,v]=b.dataset.dtv.split(':');DTV[id]=v;key=`[data-dtv="${b.dataset.dtv}"]`}
 else if(b.dataset.dtm){DTM=b.dataset.dtm;key=`[data-dtm="${DTM}"]`}
 else{const id=b.dataset.dtc,n=b.dataset.n,all=DTCH[id].names;
  if(n=='*')DTS[id]=DTS[id]?null:[];else{const s=DTS[id]||all.slice();DTS[id]=s.includes(n)?s.filter(x=>x!=n):[...s,n];if(all.every(x=>DTS[id].includes(x)))DTS[id]=null}
  key=`[data-dtc="${id}"][data-n="${CSS.escape(n)}"]`}
 dortmunder();const f=$('#dort '+key);if(f)f.focus({preventScroll:true})});
let dtRz=0;addEventListener('resize',()=>{clearTimeout(dtRz);dtRz=setTimeout(()=>{const d=$('#dort');if(d&&d.offsetParent)dtDraw()},150)});
