/* Modul: Växtodling. */
const CCOL={spann:"#D9A441",vall:"#8DB255",aker:"#5E9E5B",bete:"#A9C46A",ovr:"#6FA8C9"};
function curGeo(){const ks=Object.keys(S.geos||{}).map(Number).sort((a,b)=>a-b);if(!ks.length)return null;const y=S.samYear||S.year;const k=ks.filter(k=>k<=y).pop()||ks[0];S.geoYear=k;return S.geos[k]}
function geomOf(f){const G=curGeo();if(!G)return null;const p=G.parcels[f.blockId+"|"+String(f.id).slice(-1)],b=G.blocks[f.blockId];
  if(p&&Math.abs(p.ha-f.ha)<=Math.max(0.25*f.ha,0.15))return {g:p.g,c:p.c,exact:true};
  if(b&&S.fields.filter(x=>x.blockId===f.blockId).length===1)return {g:b.g,c:b.c,exact:true};
  if(p)return {g:p.g,c:p.c,exact:false};if(b)return {g:b.g,c:b.c,exact:false};return null}
function ringC(r){let x=0,y=0;for(const q of r){x+=q[0];y+=q[1]}return [x/r.length,y/r.length]}
function rMap(list,ev){
  if(!curGeo())return `<div class="card"><p class="empty" style="margin:0">Det finns inga kartgränser för dina skiften. Listan fungerar ändå fullt ut.</p></div>`;
  const items=list.map(f=>({f,m:geomOf(f)})).filter(x=>x.m);
  if(!items.length)return `<div class="card"><p class="empty" style="margin:0">Inga skiften med kartgränser här.</p></div>`;
  let x0=1e12,y0=1e12,x1=-1e12,y1=-1e12;for(const it of items)for(const q of it.m.g[0]){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}
  const pad=Math.max(x1-x0,y1-y0)*0.04;const full={x:x0-pad,y:-(y1+pad),w:x1-x0+2*pad,h:y1-y0+2*pad};const vb=S.vb||full;S.fullvb=full;
  const fs=Math.max(vb.w,vb.h)/55;
  const grp=new Map();for(const it of items){const k=it.m.exact?it.f.id:it.m.g;if(!grp.has(k))grp.set(k,{m:it.m,fs:[]});grp.get(k).fs.push(it.f)}
  const area=g=>{let a=0;const r=g[0];for(let i=0,j=r.length-1;i<r.length;j=i++)a+=(r[j][0]+r[i][0])*(r[j][1]-r[i][1]);return Math.abs(a/2)};
  const G=[...grp.values()].map(x=>({...x,a:area(x.m.g)})).sort((p,q)=>(p.m.exact-q.m.exact)||(q.a-p.a));S.fgrp={};for(const x of G)for(const f of x.fs)S.fgrp[f.id]=x.fs.map(y=>y.id);
  const shapes=G.map(({m,fs:L})=>{const f=L.find(y=>y.id===S.fsel)||L[0];const d=m.g.map(r=>"M"+r.map(q=>q[0]+" "+(-q[1])).join("L")+"Z").join("");const sel=L.some(y=>y.id===S.fsel),has=ev.some(e=>L.some(y=>onF(e,y.id)));return `<path d="${d}" fill="${CCOL[FCAT(f)]}" fill-opacity="${sel?0.95:has?0.85:0.6}" stroke="${sel?"var(--acc)":"#fff"}" stroke-width="${sel?fs/3:fs/10}" stroke-dasharray="${m.exact?"":fs/3}" data-fsel="${esc(L.map(y=>y.id).join(","))}" style="cursor:pointer"/>`}).join("");
  const labels=G.filter(({fs:L})=>L.some(f=>f.ha>=0.8||S.fsel===f.id)).map(({m,fs:L})=>{const c=ringC(m.g[0]);return `<text x="${c[0]}" y="${-c[1]}" font-size="${fs}" text-anchor="middle" dominant-baseline="middle" paint-order="stroke" stroke="#fff" stroke-width="${fs/5}" fill="#16201A" font-weight="700" pointer-events="none">${esc(L.map(f=>f.id).join("/"))}</text>`}).join("");
  const nat=(a,b)=>(parseInt(a)-parseInt(b))||a.localeCompare(b);
  const pick=`<label class="fgo">Gå till skifte<select data-fgo="" aria-label="Gå till skifte"><option value="">Välj…</option>${items.map(it=>it.f.id).sort(nat).map(id=>`<option value="${esc(id)}"${id===S.fsel?" selected":""}>${esc(id)}</option>`).join("")}</select></label>`;
  let h=pick+`<div class="mapwrap"><svg id="fmap" viewBox="${vb.x} ${vb.y} ${vb.w} ${vb.h}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Karta över skiften">${shapes}${labels}</svg><div class="mapbtn"><button type="button" data-mz="in" aria-label="Zooma in">+</button><button type="button" data-mz="out" aria-label="Zooma ut">−</button><button type="button" data-mz="reset" aria-label="Visa alla">⤢</button></div></div>`;
  h+=`<div class="legend2">${FCN.map(c=>`<span><i style="background:${CCOL[c[0]]}"></i>${c[1]}</span>`).join("")}<span class="small">Gränser från SAM ${S.geoYear}.${S.geoYear!==S.samYear?" Streckad kant: ungefärlig gräns.":""}</span></div>`;
  const sf=S.fsel&&items.find(it=>it.f.id===S.fsel);
  if(sf){const f=sf.f,c=sf.m.c,n=ev.filter(e=>onF(e,f.id)).length;
    h+=`<div class="card" style="margin-top:12px"><div class="h3">Skifte ${esc(f.id)} · ${esc(f.crop)}<span class="ha">${ha(f.ha)}</span></div><p class="small" style="margin:0 0 10px">Block ${esc(f.blockId)} · ${n} åtgärder ${S.year}${sf.m.exact?"":" · gränsen är ungefärlig"}</p>${(S.fgrp[f.id]||[]).length>1?`<p class="small" style="margin:0 0 6px">Delar ungefärlig yta på kartan med:</p><div class="chips" style="margin:0 0 10px">${S.fgrp[f.id].map(id=>`<button type="button" data-fpick="${esc(id)}" aria-pressed="${id===f.id}">${esc(id)}</button>`).join("")}</div>`:""}<div class="acts"><button class="btn sm" type="button" data-showlist="${esc(f.id)}">Journal och plan</button><a class="btn sm" href="https://opentopomap.org/#marker=16/${c[0]}/${c[1]}" target="_blank" rel="noopener">Terrängkarta</a><a class="btn sm" href="https://www.google.com/maps?q=${c[0]},${c[1]}&t=k&z=16" target="_blank" rel="noopener">Flygfoto</a></div></div>`}
  else h+=`<p class="small" style="margin:10px 0 0">Tryck på ett skifte för detaljer och terrängkarta.</p>`;
  return h;
}
function bindMap(){const sv=$("#fmap");if(!sv)return;const P=new Map();let st=null,pz=null,used=false;
  const cur=()=>{const v=sv.viewBox.baseVal;return{x:v.x,y:v.y,w:v.width,h:v.height}};
  const geo=vb=>{const r=sv.getBoundingClientRect(),k=Math.max(vb.w/r.width,vb.h/r.height);return{r,k,ox:(r.width-vb.w/k)/2,oy:(r.height-vb.h/k)/2}};
  const setVb=v=>{S.vb=v;sv.setAttribute("viewBox",`${v.x} ${v.y} ${v.w} ${v.h}`)};
  const two=()=>{const a=[...P.values()];return{d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1,mx:(a[0].x+a[1].x)/2,my:(a[0].y+a[1].y)/2}};
  const startPinch=()=>{const t=two(),vb=cur(),g=geo(vb);pz={d:t.d,vb,ox:g.ox,oy:g.oy,k:g.k,px:vb.x+(t.mx-g.r.left-g.ox)*g.k,py:vb.y+(t.my-g.r.top-g.oy)*g.k};st=null;used=true};
  sv.addEventListener("pointerdown",e=>{P.set(e.pointerId,{x:e.clientX,y:e.clientY});try{sv.setPointerCapture(e.pointerId)}catch(_){}
    if(P.size===1){used=false;st={x:e.clientX,y:e.clientY,vb:cur(),moved:false}}else if(P.size===2)startPinch()});
  sv.addEventListener("pointermove",e=>{if(!P.has(e.pointerId))return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(P.size>=2&&pz){const t=two(),F=S.fullvb,r=sv.getBoundingClientRect();let s=pz.d/t.d;if(F){const mn=F.w*0.03/pz.vb.w,mx=F.w*1.5/pz.vb.w;s=Math.min(mx,Math.max(mn,s))}
      const k=pz.k*s,w=pz.vb.w*s,h=pz.vb.h*s;setVb({x:pz.px-(t.mx-r.left-pz.ox)*k,y:pz.py-(t.my-r.top-pz.oy)*k,w,h});return}
    if(!st)return;const g=geo(st.vb),dx=(e.clientX-st.x)*g.k,dy=(e.clientY-st.y)*g.k;if(Math.abs(e.clientX-st.x)+Math.abs(e.clientY-st.y)>6)st.moved=true;
    if(st.moved){used=true;setVb({x:st.vb.x-dx,y:st.vb.y-dy,w:st.vb.w,h:st.vb.h})}});
  const up=e=>{const was=P.has(e.pointerId);P.delete(e.pointerId);if(!was)return;
    if(pz){if(P.size<2){pz=null;if(P.size===1){const q=[...P.values()][0];st={x:q.x,y:q.y,vb:cur(),moved:true}}else{st=null;S.vb=cur();render()}}return}
    if(P.size===0){if(st&&!used&&e.type==="pointerup"){const t=document.elementFromPoint(e.clientX,e.clientY);const ids=t&&t.dataset&&t.dataset.fsel;if(ids){const L=ids.split(","),i=L.indexOf(S.fsel);S.fsel=i<0?L[0]:(i<L.length-1?L[i+1]:null);render();st=null;return}}
      if(used){S.vb=cur()}st=null}};
  sv.addEventListener("pointerup",up);sv.addEventListener("pointercancel",up);
  sv.addEventListener("wheel",e=>{e.preventDefault();zoomMap(e.deltaY<0?0.8:1.25)},{passive:false})}
function zoomTo(id){S.fsel=id;const f=S.fields.find(y=>y.id===id),m=f&&geomOf(f);if(!m){S.vb=null;return}let a=1e12,b=1e12,c=-1e12,d=-1e12;for(const r of m.g)for(const q of r){a=Math.min(a,q[0]);c=Math.max(c,q[0]);b=Math.min(b,q[1]);d=Math.max(d,q[1])}const w=Math.max(c-a,d-b,150)*1.6;S.vb={x:(a+c)/2-w/2,y:-(b+d)/2-w/2,w,h:w}}
function zoomMap(k){const v=S.vb||S.fullvb;if(!v)return;const cx=v.x+v.w/2,cy=v.y+v.h/2,w=v.w*k,h=v.h*k;S.vb={x:cx-w/2,y:cy-h/2,w,h};render()}
function rVaxt(){
  const fs=S.fields,y=String(S.year);
  let h=`<div class="vh"><div><h1>Växtodling</h1><p>Växtodlingsår ${y}, ${fs.length?(S.samYear===S.year?"":"skiften från "+S.samYear+". "):""} Höstens sådd och gödsling räknas till nästa års gröda.</p></div><button class="btn pri" type="button" data-reg="" data-qg0="Fält">+ Fältåtgärd</button></div>`;
  if(!VV().vaxt){$("#v-vaxt").innerHTML=h+`<div class="card"><p class="empty" style="margin:0">Växtodling är inte vald för din verksamhet.</p><button class="btn sm" type="button" data-verks="">Ändra verksamhet</button></div>`;return}
  if(!fs.length){$("#v-vaxt").innerHTML=h+`<div class="card"><div class="h3">Börja med dina skiften</div><p class="small" style="margin:0 0 10px">Lägg in dem ett och ett, eller klistra in en lista från ett kalkylblad. Sedan kan du föra odlingsjournal och plan per skifte.</p><div class="acts"><button class="btn pri" type="button" data-skifte="">+ Skifte</button><button class="btn" type="button" data-skimp="">Klistra in lista</button></div></div>`;return}
  const sum=p=>fs.filter(p).reduce((a,f)=>a+f.ha,0);
  const t=[["Åker totalt",akerHa()],["Spannmål",sum(f=>FCAT(f)==="spann")],["Vall",sum(f=>FCAT(f)==="vall")],["Betesmark",sum(f=>FCAT(f)==="bete")]];
  h+=`<div class="tiles">${t.map(x=>`<div class="tile"><b>${ha(x[1])}</b><span>${x[0]}</span></div>`).join("")}</div>`;
  const ev=S.events.filter(e=>FT.includes(e.type)&&yearOf(e)===+y);
  const yb={};for(const e of ev.filter(e=>e.type==="skord"))for(const id of (e.skiften||[e.skifte]).filter(Boolean)){const f=fs.find(z=>z.id===id);const c=e.crop||(f?String(f.crop||"").split(",")[0]:"Okänd");const n=e.yields&&e.yields[id]!=null?e.yields[id]:num(e.yield);(yb[c]=yb[c]||{ha:0,t:0,n:0,u:new Set()});if(f&&n!==null){yb[c].ha+=f.ha;yb[c].t+=n*f.ha;yb[c].n++;yb[c].u.add(e.yieldUnit==="ts"?"ts":"x")}}
  const yk=Object.keys(yb);
  if(yk.length)h+=`<div class="card" style="margin-bottom:14px"><div class="h3">Skörd per gröda ${y}</div><ul class="lst">${yk.map(c=>`<li><span class="m"><b>${esc(c)}</b><small>${yb[c].n} skiften, ${ha(yb[c].ha)}</small></span><span>${yb[c].ha?(Math.round(yb[c].t/yb[c].ha*10)/10).toLocaleString("sv-SE")+(yb[c].u.size===1&&yb[c].u.has("ts")?" ton ts per ha":yb[c].u.has("ts")?" ton per ha (blandat ts och färsk)":" ton per ha"):"ingen mängd angiven"}</span></li>`).join("")}</ul></div>`;
  h+=`<div class="tools"><div class="chips">${[["alla","Alla"],...FCN.filter(c=>fs.some(f=>FCAT(f)===c[0]))].map(c=>`<button type="button" data-fcat="${c[0]}" aria-pressed="${S.fcat===c[0]}">${c[1]}</button>`).join("")}</div><input type="search" id="fq" placeholder="Sök skifte eller gröda" value="${esc(S.fq)}" aria-label="Sök skifte"><label style="display:flex;flex-basis:100%;width:100%;justify-content:flex-start;gap:10px;align-items:center;font-size:15px;font-weight:600;min-height:44px"><input type="checkbox" id="jonly" style="width:20px;min-height:0;height:20px"${S.jonly?" checked":""}>Bara skiften med åtgärder ${y}</label></div>`;
  let list=fs.filter(f=>S.fcat==="alla"||FCAT(f)===S.fcat);const q=S.fq.trim().toLowerCase();if(q)list=list.filter(f=>(f.id+" "+f.crop+" block "+f.block).toLowerCase().includes(q));
  if(S.jonly)list=list.filter(f=>ev.some(e=>onF(e,f.id)));
  const planned=fs.filter(f=>(S.plan[f.id]||{}).next).length;
  if(curGeo())h+=`<div class="chips" style="margin:0 0 12px">${[["lista","Lista"],["karta","Karta"]].map(c=>`<button type="button" data-vmode="${c[0]}" aria-pressed="${S.vmode===c[0]}">${c[1]}</button>`).join("")}</div>`;
  if(!curGeo())S.vmode="lista";
  if(S.vmode==="karta"){$("#v-vaxt").innerHTML=h+rMap(list,ev);bindMap();return}
  h+=`<div class="acts" style="margin:0 0 10px"><button class="btn sm" type="button" data-skifte="">+ Skifte</button><button class="btn sm" type="button" data-skimp="">Klistra in lista</button></div><p class="small" style="margin:0 0 10px">${pl(list.length,"skifte","skiften")} · ${ev.length} fältåtgärder ${y} · plan för ${+y+1} ifylld på ${planned}</p><div class="rows">`;
  if(!list.length)h+=`<div class="card"><p class="empty" style="margin:0">Inga skiften här${S.jonly?" med åtgärder "+y+". Bocka ur rutan för att se alla":""}.</p></div>`;
  for(const f of list){
    const p=S.plan[f.id]||{},fe=S.events.filter(e=>onF(e,f.id)&&FT.includes(e.type)&&yearOf(e)===+y),ny=fe.length,op=S.fopen===f.id;
    h+=`<div class="row"><button type="button" data-fopen="${esc(f.id)}" aria-expanded="${op}"><span class="t"><b>Skifte ${esc(f.id)} · ${esc(f.crop)}</b><span>${ny?pl(ny,"åtgärd","åtgärder")+" "+y:"Inget registrerat "+y}${p.next?" · "+(+y+1)+": "+esc(p.next):""}</span></span>${f.eko?`<span class="tag eko">Eko</span>`:""}<span class="ha">${ha(f.ha)}</span></button>`;
    if(op){
      h+=`<div class="det">`+(fe.length?`<ul class="lst">${sortDate(fe).map(evLine).join("")}</ul>`:`<p class="empty" style="margin:0">Inga åtgärder för växtodlingsår ${y}.</p>`);
      if(CAT(f)==="aker")h+=`<div class="acts"><button class="btn sm" type="button" data-reg="" data-preset="sadd" data-sk="${esc(f.id)}">+ Sådd</button><button class="btn sm" type="button" data-reg="" data-preset="godsling" data-sk="${esc(f.id)}">+ Gödsling</button><button class="btn sm" type="button" data-reg="" data-preset="skord" data-sk="${esc(f.id)}">+ Skörd</button><button class="btn sm" type="button" data-reg="" data-preset="bearb" data-sk="${esc(f.id)}">+ Annat</button></div>`;
      h+=`<div class="two"><label class="f">Gröda ${+y+1}<select data-pnext="${esc(f.id)}">${[...new Set([...PLAN,p.next||""])].map(o=>`<option value="${esc(o)}"${(p.next||"")===o?" selected":""}>${o||"Inte bestämt"}</option>`).join("")}</select></label><label class="f">Anteckning<input data-pnote="${esc(f.id)}" value="${esc(p.note||"")}" placeholder="Till exempel växtföljd, plöjs i höst"></label></div>`;
      if(geomOf(f))h+=`<div class="acts" style="margin:0"><button class="btn sm" type="button" data-showmap="${esc(f.id)}">Visa på kartan</button></div>`;
      h+=`<p class="small" style="margin:0">${[f.blockId?"Block "+esc(f.blockId):"",f.code?"grödkod "+esc(f.code):""].filter(Boolean).join(" · ")}${f.eko?" · ekoersättning söks":+f.code===49?" · vallgrödan är inte godkänd för ekoersättning":""}</p><button class="link" type="button" data-skifte="${esc(f.id)}">Ändra skiftet</button></div>`;
    }
    h+=`</div>`;
  }
  $("#v-vaxt").innerHTML=h+`</div>`;
}
const FT=["sadd","godsling","vaxtskydd","skord","bearb"];
const jItem=e=>{const x={sadd:[e.crop,e.seed,e.seedEko,e.perha&&e.perha+" per ha"],godsling:[e.ftype,e.product,e.perha&&e.perha+" per ha"],vaxtskydd:[e.product,e.substance&&"aktiv substans "+e.substance,e.perha&&e.perha+" per ha",e.reason],skord:[e.crop,e.yield&&e.yield+(e.yieldUnit==="ts"?" ton ts per ha":" ton per ha"),e.bales&&Object.values(e.bales).reduce((a,b)=>a+b,0)+" balar",e.status],bearb:[]}[e.type]||[];return fd(e.date)+": "+[...x,e.text].filter(Boolean).join(", ")};

/* ===== Egna skiften: varje användare lägger in, ändrar och tar bort sina egna ===== */
const cropList=()=>[...new Set([...S.fields.map(f=>f.crop),...(GROD?[...Object.values(GROD.spannmal),...Object.values(GROD.ovriga)]:[]),"Slåttervall","Betesmark","Träda"].filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b),"sv"));
const natId=(a,b)=>(parseInt(a.id)||0)-(parseInt(b.id)||0)||String(a.id).localeCompare(String(b.id),"sv");
function saveFields(list){const y=S.year,L=list.slice().sort(natId);S.samBy={...S.samBy,[y]:L};mergeCP();render();return write(()=>db.doc("sam/"+y).set({fields:L,at:today()}))}
function skifteDlg(id){const f=S.fields.find(x=>x.id===id)||{id:"",crop:"",ha:"",code:"",blockId:"",eko:false};
  formDlg(f.id?"Ändra skifte "+f.id:"Nytt skifte",`<div class="two"><label class="f">Skifte<input name="id" required value="${esc(f.id)}" placeholder="Till exempel 12A"></label><label class="f">Areal, hektar<input name="ha" inputmode="decimal" required value="${esc(f.ha===""?"":String(f.ha).replace(".",","))}"></label></div>
  <label class="f">Gröda ${S.year}<input name="crop" list="cropL" required value="${esc(f.crop)}"></label><datalist id="cropL">${cropList().map(c=>`<option value="${esc(c)}">`).join("")}</datalist>
  <details class="more"><summary>Fler uppgifter</summary><div class="stack" style="gap:12px"><div class="two"><label class="f">Grödkod i SAM<input name="code" inputmode="numeric" value="${esc(f.code||"")}"></label><label class="f">Block<input name="blockId" value="${esc(f.blockId||"")}"></label></div><label class="chk"><input type="checkbox" name="eko"${f.eko?" checked":""}> Ekoersättning söks</label></div></details>
  ${S.samYear!==S.year&&S.fields.length?`<p class="small" style="margin:0">Skiftena från ${S.samYear} kopieras till ${S.year} när du sparar.</p>`:""}
  <div class="acts"><button class="btn pri" type="submit">Spara</button>${f.id?`<button class="btn" type="button" data-skdel="${esc(f.id)}">Ta bort</button>`:""}</div>`,(d,_,close)=>{
    const n={...f,id:String(d.get("id")).trim().toUpperCase(),ha:num(d.get("ha")),crop:String(d.get("crop")).trim(),code:num(d.get("code"))||"",blockId:String(d.get("blockId")||"").trim(),eko:d.get("eko")==="on"};
    if(!n.id||!n.ha){toast("Ange skifte och areal");return}
    if(n.id!==f.id&&S.fields.some(x=>x.id===n.id)){toast("Skifte "+n.id+" finns redan");return}
    if(f.id&&n.id!==f.id&&S.events.some(e=>onF(e,f.id))){toast("Skiftet har händelser i journalen, så beteckningen kan inte ändras");return}
    close();saved(saveFields([...S.fields.filter(x=>x.id!==f.id),n]),"Skiftet är sparat")})}
/* Läser en tabell med rubrikrad: skifte, gröda, areal och gärna block och grödkod */
function fieldsParse(txt){const R=String(txt||"").split(/\r?\n/).filter(r=>r.trim());if(R.length<2)return {err:"Klistra in rubrikraden och minst ett skifte."};
  const sep=["\t",";",","].find(s=>R[0].split(s).length>1);if(!sep)return {err:"Hittar inga kolumner. Kopiera direkt från ett kalkylblad."};
  const cell=r=>{const o=[];let c="",q=false;for(const ch of r){if(ch==='"')q=!q;else if(ch===sep&&!q){o.push(c.trim());c=""}else c+=ch}o.push(c.trim());return o};
  const H=cell(R[0]).map(x=>x.toLowerCase()),col=re=>H.findIndex(x=>re.test(x)),ci=col(/^skifte/),cc=col(/^gröda$|^gröda(?!kod)|^grödnamn/),ca=col(/areal|^ha$|hektar/),cb=col(/^block/),ck=col(/grödkod|^kod$/);
  if(ci<0||cc<0||ca<0)return {err:"Rubrikraden behöver kolumnerna Skifte, Gröda och Areal."};
  const L=[],bad=[],seen=new Set();for(const r of R.slice(1)){const v=cell(r),id=String(v[ci]||"").toUpperCase(),a=num(v[ca]);if(!id||!a||seen.has(id)){bad.push(r.slice(0,40));continue}seen.add(id);L.push({id,crop:v[cc]||"",ha:a,blockId:cb<0?"":v[cb]||"",code:ck<0?"":num(v[ck])||"",eko:false})}
  return {L,bad}}
function skimpDlg(){const F0=formDlg("Klistra in skiften "+S.year,`<p class="small" style="margin:0">Kopiera från ett kalkylblad med rubrikerna Skifte, Gröda och Areal. Block och Grödkod är valfria.</p><label class="f">Listan<textarea name="t" rows="8" required placeholder="Skifte;Gröda;Areal&#10;1A;Vete (höst);12,5"></textarea></label><p class="small" id="skMsg" style="margin:0" role="status"></p><div class="acts"><button class="btn pri" type="submit">Granska</button></div>`,(d,f,close)=>{
    const r=fieldsParse(d.get("t")),m=$("#skMsg"),b=f.querySelector("button[type=submit]");if(r.err||!r.L.length){m.textContent=r.err||"Inga skiften kunde läsas.";return}
    if(f.dataset.ok!==String(d.get("t"))){f.dataset.ok=String(d.get("t"));const up=r.L.filter(x=>S.fields.some(y=>y.id===x.id)).length;m.textContent=`${pl(r.L.length,"skifte","skiften")}, ${ha(r.L.reduce((a,x)=>a+x.ha,0))}.${up?" "+up+" finns redan och uppdateras.":""}${r.bad.length?" "+pl(r.bad.length,"rad","rader")+" kunde inte läsas: "+r.bad.slice(0,3).join(" | "):""}`;b.textContent="Spara "+pl(r.L.length,"skifte","skiften");return}
    close();const ny=new Map(r.L.map(x=>[x.id,x]));saved(saveFields([...S.fields.filter(x=>!ny.has(x.id)),...r.L.map(x=>({...(S.fields.find(y=>y.id===x.id)||{}),...x}))]),"Skiftena är sparade")})}
