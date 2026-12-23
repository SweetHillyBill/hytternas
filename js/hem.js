/* Hem, Gården och Dagbok. */
/* Allt som är bråttom, viktigast först: [ordning, rubrik, förklaring, knappattribut, röd] */
function todoList(){const T=[],td=today(),soon=new Date(Date.now()+60*864e5).toISOString().slice(0,10),add=(o,t,s,a,red)=>T.push([o,t,s,a,red]);
  for(const a of S.anm.filter(a=>a.status!=="done")){const late=a.deadline&&a.deadline<td;add(late?0:a.deadline&&a.deadline<=soon?3:6,a.title,(SRC[a.source]||"Anmärkning")+(a.deadline?(late?", skulle vara klar ":", senast ")+fdy(a.deadline):""),`data-anmopen="${esc(a.id)}"`,late)}
  if(modOn("temp"))for(const u of S.tunits){const r=lastOf(u);if(!hasLim(u))add(4,u.name+" saknar gränsvärde","Utan gränsvärde upptäcks inga avvikelser",`data-tunit="${esc(u.id)}"`);
    if(r&&r.ok===false)add(1,`${u.name}: ${tC(r.t)}`,"Utanför gränsvärdet",`data-go="temp"`,true);
    if(modOn("givare"))for(const s of S.sensors.filter(s=>s.unit_id===u.id&&s.last_seen&&Date.now()-new Date(s.last_seen)>864e5))add(1,`${u.name}: givaren svarar inte`,"Senast "+fdy(loc(s.last_seen).slice(0,10)),`data-go="temp"`,true)}
  for(const m of MYN){const c=mynCfg(m[0]),n=c.next.slice(0,10);if(!n||n<td||n>soon||!m[3].some(x=>CPV().some(q=>q[0]===x)))continue;const cs=CPV().filter(q=>m[3].includes(q[0])),ms=cs.filter(q=>["saknas","kontrollera"].includes(cpStatus(q[1]))).length;
    add(2,"Kontroll "+fdy(n)+(c.next.length>11?" kl "+c.next.slice(11,16):""),m[4]+(ms?", "+pl(ms,"punkt","punkter")+" kvar att ordna":", allt underlag finns"),`data-gotab="${m[0]}"`)}
  for(const d of S.docs.filter(d=>d.until&&!d.perm&&d.until<=soon&&!S.docs.some(q=>q.cp===d.cp&&q.id!==d.id&&(q.perm||(q.until||"")>d.until))))add(docExpired(d)?1:3,d.title,(docExpired(d)?"Gick ut ":"Går ut ")+fdy(d.until),`data-editdoc="${esc(d.id)}"`,docExpired(d));
  const kr=S.events.filter(e=>e.type==="behandling"&&e.until&&e.until>=td);for(const e of kr)add(5,"Karens till "+fdy(e.until),[e.animal,e.product].filter(Boolean).join(", ")||"Behandling",`data-editev="${esc(e.id)}"`);
  const rv=S.docs.filter(d=>d.review).length;if(rv)add(4,pl(rv,"nytt underlag","nya underlag")+" att kontrollera","Inlagda automatiskt",`data-pmhome="" data-go="parm"`);
  return T.sort((a,b)=>a[0]-b[0])}
function rOversikt(){
  const HM=homeCfg(),T=todoList(),n=S.todoAll?T.length:5;
  let h=`<div class="vh"><div><h1>${esc(HM.title||"Hem")}</h1><p>${esc(revText()||"Det viktigaste just nu")}</p></div><button class="btn sm" type="button" data-home="">Anpassa</button></div><div class="stack">`;
  if(HM.img)h+=`<div class="homeimg"><img src="${blobUrl(HM.img)}" alt=""></div>`;
  if(S.verksLoaded&&!S.verks)h+=`<div class="card"><div class="h3">Ange din verksamhet</div><p class="small" style="margin:0 0 10px">Då visas bara de regler, kontroller och knappar som gäller dig.</p><button class="btn pri" type="button" data-verks="">Ange verksamhet</button></div>`;
  h+=`<div class="card"><div class="h3">Att göra</div>`+(T.length?`<ul class="lst todo">${T.slice(0,n).map(t=>`<li><button type="button" class="tdo${t[4]?" red":""}" ${t[3]}><b>${esc(t[1])}</b><small>${esc(t[2])}</small></button></li>`).join("")}</ul>${T.length>5?`<button class="link" type="button" data-todoall="">${S.todoAll?"Visa färre":"Visa alla "+T.length}</button>`:""}`:`<p class="empty" style="margin:0">Inget bråttom just nu.</p>`);
  {const c=CPV().map(c=>cpStatus(c[1])),ms=c.filter(s=>s==="saknas").length,k=c.filter(s=>s==="kontrollera").length;if(c.length)h+=`<a class="sumrow" href="#revision"><span><b>Tillsyn ${S.year}</b><small>${ms||k?[ms?pl(ms,"punkt saknar","punkter saknar")+" underlag":"",k?k+" att kontrollera":""].filter(Boolean).join(", "):"Alla punkter har underlag"}</small></span><i>›</i></a>`}
  h+=`</div>`;
  {const all=Object.fromEntries(homeOpts());let sc=(HM.shortcuts||[]).filter(k=>all[k]);const own=sc.length>0;if(!own)sc=["reg:underlag",...MODS.filter(m=>modOn(m[0])&&!m[3]).map(m=>"go:"+m[0]),...["Djur","Fält","Gården"].filter(grpOn).map(g=>{const t=TYPES.find(t=>t[0]===g&&typeOn(t));return t?"ev:"+t[1]:""})].filter(k=>all[k]).slice(0,6);
    h+=`<div class="card"><div class="h3">Genvägar<button class="link" type="button" data-home="">${own?"Ändra":"Välj egna"}</button></div><div class="qgrid">${sc.map(k=>k.startsWith("go:")?`<button type="button" data-go="${k.slice(3)}">${esc(all[k])}</button>`:`<button type="button" data-reg="" data-preset="${k.slice(k.indexOf(":")+1)}">${esc(all[k])}</button>`).join("")}</div></div>`}
  h+=`</div>`;
  $("#v-oversikt").innerHTML=h;
}
const ICO={djur:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 8C4 8 3 6 3 4M18 8c2 0 3-2 3-4"/><rect x="6" y="6" width="12" height="14" rx="6"/><path d="M10 16h4"/></svg>',vaxt:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 21V10"/><path d="M12 10c0-4 3-7 8-7 0 5-3 7-8 7z"/><path d="M12 14c0-3-2-6-7-6 0 4 2 6 7 6z"/></svg>',temp:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/></svg>',tid:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',dagbok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 4h13a1 1 0 0 1 1 1v15H6a2 2 0 0 1-2-2V5a1 1 0 0 1 1-1z"/><path d="M8 9h7M8 13h7"/></svg>'};
function rGarden(){
  const T=[],Y=String(S.year),td=today(),sum=a=>a.reduce((x,r)=>x+(+r.hours||0),0);
  if(modOn("djur")){const A=djAct(),on=S.grupper.filter(g=>betNow(g.id)).length;T.push(["djur","Djur och bete",(k=>k?k+" djur":"Inga djur")(A.length+S.grupper.reduce((x,g)=>x+(A.some(a=>a.grupp===g.id)?0:+g.antal||0),0)),on?pl(on,"grupp","grupper")+" på bete":S.grupper.length?"Ingen grupp på bete":A.length?"Skapa grupper":"Lägg in djur eller grupper"])}
  if(modOn("vaxt")){const n=(S.fields||[]).length;T.push(["vaxt","Växtodling",n?ha(akerHa())+" åker":"Inga skiften",n?pl(n,"skifte","skiften"):"Lägg in dina skiften"])}
  if(modOn("temp")){const U=S.tunits,L=U.map(u=>[u,lastOf(u)]).filter(x=>x[1]),bad=L.filter(x=>x[1].ok===false),nw=L.slice().sort((a,b)=>String(b[1].at).localeCompare(String(a[1].at)))[0];
    T.push(["temp","Temperatur",bad.length?"Avvikelse":nw?tC(nw[1].t):U.length?"Ingen avläsning":"Inga enheter",bad.length?bad.map(x=>x[0].name).join(", "):nw?nw[0].name+" · "+fd(String(nw[1].at).slice(0,10))+" "+String(nw[1].at).slice(11,16):U.length?pl(U.length,"enhet","enheter"):"Lägg till kyl eller frys",bad.length?"warn":""])}
  if(modOn("tid"))T.push(["tid","Tidrapport",hrs(sum(S.tid.filter(r=>r.date&&isoWY(r.date)===isoWY(td)))),"denna vecka · "+hrs(sum(S.tid.filter(r=>String(r.date).startsWith(td.slice(0,7)))))+" i månaden"]);
  {const ye=sortDate(S.events.filter(inY)),e=ye[0],t=e&&TY[e.type];T.push(["dagbok","Dagbok",pl(ye.length,"händelse","händelser"),e?"Senast "+fd(e.date)+": "+(t?t[2]:"händelse"):"Inget registrerat "+Y])}
  let h=`<div class="vh"><div><h1>Gården</h1><p>Den dagliga driften</p></div></div><div class="gtiles">${T.map(t=>`<a class="gtile${t[4]?" "+t[4]:""}" href="#${t[0]}">${ICO[t[0]]}<b>${t[1]}</b><span class="n">${esc(t[2])}</span><small>${esc(t[3])}</small></a>`).join("")}</div>`;
  if(MODS.some(m=>!m[3]&&!modOn(m[0])))h+=`<p class="small" style="margin:16px 2px 0">Fler delar slår du på under <a href="#mer">Mer</a>, Moduler.</p>`;
  $("#v-garden").innerHTML=h+`<div style="height:90px"></div>`;
}
function rDagbok(){
  const groups=["Djur","Fält","Skog","Gården"].filter(g=>grpOn(g)||S.events.some(e=>inY(e)&&(TY[e.type]||[])[0]===g)),f=groups.includes(S.dgf)?S.dgf:"alla";let ye=sortDate(S.events.filter(inY));const all=ye.length;if(f!=="alla")ye=ye.filter(e=>(TY[e.type]||[])[0]===f);
  let h=`<div class="vh"><div><h1>Dagbok ${S.year}</h1><p>${pl(all,"händelse","händelser")}. Nya lägger du in med plusknappen.</p></div></div>`;
  if(groups.length>1)h+=`<div class="chips" style="margin-bottom:12px">${["alla",...groups].map(x=>`<button type="button" data-dgf="${x}" aria-pressed="${f===x}">${x==="alla"?"Alla":x}</button>`).join("")}</div>`;
  h+=`<div class="card">${ye.length?`<ul class="lst">${ye.slice(0,S.allEv?9999:30).map(evLine).join("")}</ul>${ye.length>30?`<button class="link" type="button" data-allev="">${S.allEv?"Visa färre":"Visa alla "+ye.length}</button>`:""}`:`<p class="empty" style="margin:0">Inget registrerat${f!=="alla"?" här":""} ${S.year}.</p>`}</div>`;
  $("#v-dagbok").innerHTML=h+`<div style="height:90px"></div>`;
}
