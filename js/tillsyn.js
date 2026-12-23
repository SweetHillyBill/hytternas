/* Kontrollpunkter, status, myndigheter och anmärkningar. */
/* Ett dokument gäller ett år om det är daterat då, gäller tills vidare eller har ett slutdatum som inte passerat */
const dYear=d=>+String(d.date||"").slice(0,4)||0;
const docLive=(d,Y)=>{const y=dYear(d);if(!y||y===Y)return true;if(y>Y)return false;return !!d.perm||!!(d.until&&d.until>=Y+"-01-01")};
const docExpired=d=>!!(d.until&&!d.perm&&d.until<today());
const typesFor=ids=>new Set(ids.flatMap(i=>LMAP[i]||[]));
const linked=id=>{const ids=[id,...(DLINK[id]||[])],ty=typesFor(ids),mine=S.docs.filter(x=>ids.includes(x.cp));
  return {d:mine.filter(x=>docLive(x,S.year)),old:ids.some(i=>CARRY.has(i))?sortDate(mine.filter(x=>dYear(x)<S.year&&!docLive(x,S.year)&&!x.until)).slice(0,3):[],
    e:S.events.filter(x=>(ids.includes(x.cp)||ty.has(x.type))&&inY(x))}};
function cpStatus(id){const c=S.checks[id];if(c&&c.s)return c.s;const l=linked(id);if(id==="F4"&&tempSum())return "underlag";if((id==="D4"||id==="L3")&&betSum())return "underlag";
  if(l.d.some(d=>!docExpired(d))||(l.e.length&&!WEAK.has(id)))return "underlag";return l.d.length||l.e.length||l.old.length?"kontrollera":"saknas"}
const since=()=>S.settings.lastRevision||"";
const mailRange=()=>{const Y=S.year,cur=new Date().getFullYear();if(Y<cur)return{a:Y+"-01-01",b:(Y+1)+"-01-01",txt:"under "+Y};const l=S.settings.lastRevision;const a=l&&+l.slice(0,4)===Y?l:Y+"-01-01";return{a,b:"",txt:"sedan "+fd(a)}};
function beteSum(){const y=String(S.year);const ev=S.events.filter(e=>String(e.date).startsWith(y));
  const P=S.betning.filter(p=>String(p.from).startsWith(y)),op=P.some(p=>!p.to);
  for(const p of P){ev.push({type:"bete_ut",date:p.from,uteFrom:p.uteFrom||""});if(p.to)ev.push({type:"bete_in",date:p.to,uteTo:p.uteTo||""})}
  const ut=sortDate(ev.filter(e=>e.type==="bete_ut")).pop(),inn=op?null:sortDate(ev.filter(e=>e.type==="bete_in"))[0];
  if(!ut&&!inn)return "";
  const uS=ut?(ut.uteFrom||ut.date):"",uE=inn?(inn.uteTo||inn.date):"";
  let t="Utevistelse "+y+": "+(uS?fd(uS):"?")+" till "+(uE?fd(uE):"pågår");
  if(uS&&uE)t+=", "+dDiff(uS,uE)+" dagar";
  t+=". Betesperiod: "+(ut?fd(ut.date):"?")+" till "+(inn?fd(inn.date):"pågår");
  if(ut&&inn)t+=", "+dDiff(ut.date,inn.date)+" dagar";
  const extra=(ut&&ut.uteFrom?dDiff(ut.uteFrom,ut.date):0)+(inn&&inn.uteTo?dDiff(inn.date,inn.uteTo):0);
  if(extra>0)t+=". Ute utanför betet: "+extra+" dagar";
  return t+"."}
function mynCfg(k){const st=S.settings||{},o=((st.myn||{})[k])||{};return k==="K"?{next:st.nextRevision||"",who:st.auditor||"",note:o.note||""}:{next:o.next||"",who:o.who||"",note:o.note||""}}
function mynLast(k){const m=MYN.find(x=>x[0]===k);const e=S.events.filter(x=>x.type==="kontroll"&&(x.mynk||mynKey(x.myn))===m[0]).map(x=>x.date).sort().pop()||"";const l=k==="K"?(S.settings.lastRevision||""):"";return e>l?e:l}
function revText(){let best=null;for(const m of MYN){const c=mynCfg(m[0]);if(c.next&&c.next.slice(0,10)>=today()&&(!best||c.next<best.n))best={n:c.next,m,c}}if(!best)return "";const n=best.n;return "Kontroll "+fd(n.slice(0,10))+(n.length>11?" kl "+n.slice(11,16):"")+", "+best.m[4]+(best.c.who?", "+best.c.who:"")}

function evLine(e){
  const t=TY[e.type];const bits=[e.myn||"",skTxt(e),e.uteFrom?"utevistelse från "+e.uteFrom:"",e.uteTo?"utevistelse till "+e.uteTo:"",e.animal?"Djur "+e.animal:"",e.count?e.count+" djur":"",e.crop||"",e.seed||"",e.seedEko||"",e.ftype||"",e.product||"",e.substance?"aktiv substans "+e.substance:"",e.perha?e.perha+" per ha":"",e.reason||"",e.yield?e.yield+(e.yieldUnit==="ts"?" ton ts per ha":e.yieldUnit==="fresh"?" ton per ha (färsk)":" ton per ha"):"",e.tspct?"TS "+e.tspct+" %":"",e.bales?Object.values(e.bales).reduce((a,b)=>a+b,0)+" balar"+(e.balkg?" à "+e.balkg+" kg":""):"",e.status||"",e.until?"karens till "+e.until:"",e.amount||"",e.supplier||"",e.certorg?"certifieringsorgan "+e.certorg:"",e.pack?"förpackning hel: "+e.pack:""].filter(Boolean).join(" · ");
  return `<li><span class="d">${fd(e.date)}</span><button class="m evb" type="button" data-editev="${esc(e.id)}" aria-label="Ändra händelse"><b>${esc(t?t[2]:"Händelse")}</b>${e.text?" "+esc(e.text):""}${bits?`<small>${esc(bits)}</small>`:""}<span class="ed">Ändra</span></button><button class="x" type="button" data-delev="${esc(e.id)}" aria-label="Ta bort händelse">×</button>${Array.isArray(e.files)&&e.files.length?`<div class="evf">${filesHtml(e)}</div>`:""}</li>`;
}
function docLine(d){
  const drive=okUrl(d.url)&&d.url.startsWith("https://drive.google.com/");
  const src=drive?"I Drive":d.source==="gmail"?"Bara i Gmail":d.source==="outlook"?"Bara i Outlook":(d.files&&d.files.length?(d.files.length>1?d.files.length+" bilder":"Bild"):"Manuellt");
  return `<li${d.review?' class="rev"':""}><span class="d">${dYear(d)&&dYear(d)!==S.year?fdy(d.date):fd(d.date)}</span><span class="m">${d.review?`<span class="newtag">Ny, inlagd automatiskt</span>`:""}${okUrl(d.url)?`<a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.title)}</a>`:esc(d.title)}${docExpired(d)?` <span class="tag late">Gick ut ${fdy(d.until)}</span>`:d.perm?` <span class="tag">Gäller tills vidare</span>`:d.until?` <span class="tag">Gäller till ${fdy(d.until)}</span>`:""}<small>${esc(src)}${d.sender?" · "+esc(d.sender):""}${pmHide?"":" · "+esc(pmFolderName(d.cp)+": "+pmSub(d.cp)[2])}${d.note?" · "+esc(d.note):""}</small>${Array.isArray(d.drive)&&d.drive.length>1?`<small>${d.drive.slice(1).map(f=>`<a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.name)}</a>`).join(" · ")}</small>`:""}${filesHtml(d)}${(d.source==="gmail"&&d.tid)||(d.source==="outlook"&&d.uri)?`<span class="acts" style="margin-top:6px"><button class="btn sm" type="button" data-mailview="d${esc(d.id)}">Visa mail</button></span>`:""}</span><button class="link ed2" type="button" data-editdoc="${esc(d.id)}">Ändra</button>${d.review?`<button class="btn sm pri" type="button" data-docok="${esc(d.id)}">Stämmer</button>`:""}<button class="x" type="button" data-deldoc="${esc(d.id)}" aria-label="Ta bort underlag">×</button></li>`;
}
const fdy=d=>{if(!d)return "";const y=String(d).slice(0,4);return fd(d)+(y!==String(new Date().getFullYear())?" "+y:"")};
const SRC={kiwa:"KRAV revision",lans:"Länsstyrelsen",livs:"Livsmedelskontrollen",miljo:"Miljötillsynen",egen:"Egen genomgång",myndighet:"Annan myndighet"};
function anmSort(a){return [...a].sort((x,y)=>(x.status==="done")-(y.status==="done")||String(x.deadline||"9999").localeCompare(String(y.deadline||"9999"))||String(y.date||"").localeCompare(String(x.date||"")))}
function anmItem(a,full){
  const done=a.status==="done",op=S.anmOpen===a.id,late=!done&&a.deadline&&a.deadline<today();
  const meta=[SRC[a.source]||a.source,a.date?fdy(a.date):"",a.rule?"regel "+a.rule:"",done?(a.doneDate?"åtgärdad "+fdy(a.doneDate):"åtgärdad"):(a.deadline?(late?"<span class=late>försenad, skulle vara klar "+fdy(a.deadline)+"</span>":"senast "+fdy(a.deadline)):"")].filter(Boolean).map(x=>x.startsWith("<span")?x:esc(x)).join(" · ");
  let h=`<li class="${done?"done":""}"><div class="ar"><button class="ck" type="button" data-anmdone="${esc(a.id)}" aria-pressed="${done}" aria-label="${done?"Markera som ej åtgärdad":"Bocka av som åtgärdad"}">${done?"✓":""}</button><button class="ab" type="button" data-anmopen="${esc(a.id)}" aria-expanded="${op}"><b>${esc(a.title)}</b><small>${meta}</small></button></div>`;
  if(op&&full){
    h+=`<div class="ad">${a.detail?`<p>${esc(a.detail)}</p>`:""}<label class="f">Vad jag har gjort (visas för kontrollanten)<textarea data-anmnote="${esc(a.id)}" rows="3" placeholder="Till exempel: behandlingsjournal förs nu i appen med dubbel karens">${esc(a.action||"")}</textarea></label><div class="acts">${okUrl(a.url)?`<a class="btn sm" href="${esc(a.url)}" target="_blank" rel="noopener">${a.url.includes("mimer")?"Öppna i Mimer":"Öppna källan"}</a>`:""}<button class="btn sm" type="button" data-delanm="${esc(a.id)}">Ta bort</button></div></div>`;
  }
  return h+`</li>`;
}
const ANMTAB={kiwa:"K",lans:"L",livs:"F",miljo:"M"},TABSRC={K:"kiwa",L:"lans",F:"livs",M:"miljo"};
function rAnm(tab){
  const all=tab?S.anm.filter(a=>(ANMTAB[a.source]||"K")===tab):S.anm,open=all.filter(a=>a.status!=="done").length;
  if(tab&&!all.length)return `<p class="small" style="margin:16px 0 90px">Inga anmärkningar. <button class="link" type="button" data-reg="" data-preset="anm" data-src="${TABSRC[tab]}">+ Ny anmärkning</button></p>`;
  let list=anmSort(all);if(S.anmF==="open")list=list.filter(a=>a.status!=="done");if(S.anmF==="done")list=list.filter(a=>a.status==="done");
  let h=`<div class="sec"><h2>Anmärkningar och åtgärder<small>${open} öppna av ${all.length}</small></h2><div class="card"><div class="tools" style="margin:0 0 6px"><div class="chips">${[["open","Öppna"],["done","Åtgärdade"],["alla","Alla"]].map(c=>`<button type="button" data-anmf="${c[0]}" aria-pressed="${S.anmF===c[0]}">${c[1]}</button>`).join("")}</div><button class="btn sm" type="button" data-reg="" data-preset="anm" data-src="${tab?TABSRC[tab]:""}">+ Ny anmärkning</button></div>`;
  h+=list.length?`<ul class="al">${list.map(a=>anmItem(a,true)).join("")}</ul>`:`<p class="empty">${S.anmF==="open"?"Inget öppet. Bra jobbat.":"Inget här."}</p>`;
  return h+`</div></div>`;
}
function verksTags(){const v=VV(),dj=(v.djur||[]).map(x=>(DJUR.find(d=>d[0]===x)||[,x])[1]);return [v.krav?"KRAV":"",v.vaxt?"Växtodling":"",v.skog?"Skogsbruk":"",...dj,v.nymark?"Ny mark":"",v.underlev?"Underleverantör":"",v.forpack?"Egen förpackning":"",v.anstallda?"Anställda":"",...VOPT2.filter(o=>v[o[0]]).map(o=>o[1].split(",")[0])].filter(Boolean)}
function verksCard(){
  const on=verksTags();
  const hid=CPS.length-CPV().length;
  return `<div><div class="tagrow">${on.map(x=>`<span class="tag">${esc(x)}</span>`).join("")||`<span class="small">Inte angiven</span>`}</div>${S.verks&&!S.verks.v2?`<p class="small" style="margin:8px 0 0;color:var(--acc)"><b>Nytt:</b> frågor om livsmedel och miljö. Tryck Ändra och kontrollera att det stämmer.</p>`:""}<p class="small" style="margin:8px 0 0">${CPV().length} kontrollpunkter gäller dig${hid?`, ${hid} är dolda. <button class="link" type="button" data-showhid="">${S.showHidden?"Göm dolda":"Visa dolda"}</button>`:"."}</p><div class="acts" style="margin-top:12px"><button class="btn sm" type="button" data-verks="">Ändra verksamhet</button></div></div>`;
}
function cpRow(c){
  const id=c[1],st=cpStatus(id),l=linked(id),op=S.open===id,note=(S.checks[id]||{}).n||"",auto=(id==="D4"||id==="L3")?[beteSum(),betSum()].filter(Boolean).join(" "):id==="F4"?tempSum():"";
  const sum=[auto?"":"",l.d.length?l.d.length+" underlag":"",l.e.length?pl(l.e.length,"händelse","händelser"):"",l.old.length?l.old.length+" från tidigare år":"",note?"anteckning":""].filter(Boolean).join(" · ")||(auto?"":"Inget registrerat");
  const inf=S.infos.has(id);
  let h=`<div class="row" id="cp-${id}"><div class="rh"><button class="main" type="button" data-open="${id}" aria-expanded="${op}"><span class="t"><b>${esc(c[2])}</b><span>${esc(auto||sum)}</span></span><span class="pill s-${st}">${ST[st]}</span></button><button class="info" type="button" data-info="${id}" aria-expanded="${inf}" aria-label="Vad betyder ${esc(c[2])}?"><span>i</span></button></div>${inf?`<div class="help"><b>Det här vill kontrollanten se</b>${esc(HELP[id]||"")}</div>`:""}`;
  if(op){
    const sh=(DLINK[id]||[]).filter(x=>CPN[x]&&rel(x));
    h+=`<div class="det"><p class="small shared">Underlag hämtas ur Pärmen: <button class="link" type="button" data-pmgo="${id}">${esc(pmFolderName(id))}, ${esc(pmSub(id)[2])}</button>${sh.length?`. Samma mapp används av ${esc([...new Set(sh.map(x=>mynOfSec(x[0])[4]))].join(" och "))}.`:""}</p><div class="seg" role="group" aria-label="Status">${["klar","underlag","saknas","ej"].map(v=>`<button type="button" data-st="${v}" data-id="${id}" aria-pressed="${st===v}">${ST[v]}</button>`).join("")}</div><label class="f">Anteckning till kontrollanten<textarea data-note="${id}">${esc(note)}</textarea></label>`;
    if(WEAK.has(id)&&l.e.length&&!l.d.length&&st==="kontrollera")h+=`<p class="small" style="margin:0">Händelserna nedan visar vad som hänt, men inte att kravet är uppfyllt. Kontrollera och tryck Klar.</p>`;
    if(l.old.length)h+=`<div class="card soft"><b>Från tidigare år. Gäller det fortfarande?</b><ul class="lst">${l.old.map(d=>`<li><span class="d">${fdy(d.date)}</span><span class="m">${esc(d.title)}</span><button class="btn sm" type="button" data-docperm="${esc(d.id)}">Ja, gäller</button></li>`).join("")}</ul></div>`;
    if(l.d.length||l.e.length)h+=`<ul class="lst">${l.d.map(docLine).join("")}${sortDate(l.e).map(evLine).join("")}</ul>`;
    h+=`<div class="acts"><button class="btn sm" type="button" data-reg="" data-preset="underlag" data-cp="${id}">+ Lägg till underlag</button>${mcp&&window.hgMailOn?`<button class="btn sm" type="button" data-cpsearch="${id}"${S.busy?" disabled":""}>${S.busy&&S.mcp===id?esc(S.busyTxt||"Söker…"):"Sök efter underlag"}</button>`:""}</div>`;
    if(S.mcp===id)h+=rMail();
    h+=`</div>`;
  }
  return h+`</div>`;
}
function secHtml(s,label){
  const cs=CPV().filter(c=>c[0]===s);if(!cs.length)return "";
  const done=cs.filter(c=>["klar","ej"].includes(cpStatus(c[1]))).length,so=S.secs.has(s)||(label==="Kontrollpunkter"&&!S.secsClosed?.has(s));
  let h=`<div class="sec"><button class="sech" type="button" data-sec="${s}" aria-expanded="${so}"><span>${esc(label)}</span><small>${done} av ${cs.length} klara</small><span class="chev">${so?"▾":"▸"}</span></button>`;
  if(so)h+=`<div class="rows">${cs.map(cpRow).join("")}</div>`;
  return h+`</div>`}
function rRevision(){
  const {n,k}=counts();
  const tabs=MYN.filter(m=>m[3].some(x=>CPV().some(c=>c[0]===x)));
  const TL={L:"Länsstyrelsen",K:"KRAV",F:"Livsmedel",M:"Miljö"};
  if(!tabs.some(m=>m[0]===S.ktab))S.ktab=(tabs[0]||[""])[0];
  pmHide=true;
  let h=`<div class="vh"><div><h1>Tillsyn och revision ${S.year}</h1><p>${revText()?esc(revText())+" · ":""}${k} av ${n} punkter klara. Underlagen hämtas ur Pärmen.</p></div><button class="btn sm" type="button" id="expBtn2">Exportera</button></div>`;
  if(!tabs.length){$("#v-revision").innerHTML=h+`<div class="card"><p class="empty" style="margin:0">Ange din verksamhet under <a href="#mer">Mer</a>, så visas de kontroller som gäller dig.</p></div>`;return}
  if(tabs.length>1)h+=`<div class="ktabs" role="tablist">${tabs.map(m=>{const cs=CPV().filter(c=>m[3].includes(c[0])),dn=cs.filter(c=>["klar","ej"].includes(cpStatus(c[1]))).length,oa=S.anm.filter(a=>a.status!=="done"&&(ANMTAB[a.source]||"K")===m[0]).length;return `<button type="button" role="tab" data-ktab="${m[0]}" aria-selected="${S.ktab===m[0]}">${TL[m[0]]}<small${dn<cs.length||oa?' class="due"':""}>${dn}/${cs.length}${oa?" · "+oa+" anm":""}</small></button>`}).join("")}</div>`;
  const m=MYN.find(x=>x[0]===S.ktab);
  const secs=m[3].filter(x=>CPV().some(c=>c[0]===x));
  const c=mynCfg(m[0]),last=mynLast(m[0]),nx=c.next&&c.next.slice(0,10)>=today()?c.next:"";
  const meta=[last?"Senaste kontroll "+fdy(last):"Ingen kontroll registrerad",nx?"nästa "+fdy(nx.slice(0,10))+(nx.length>11?" kl "+nx.slice(11,16):""):"",c.who].filter(Boolean).map(esc).join(" · ");
  h+=`<div class="myn"><div class="mh"><h2>${esc(m[1])}</h2></div><p class="small mmeta">${meta} <button class="link" type="button" data-myn="${m[0]}">Ändra</button></p><button class="link" type="button" data-minfo="" aria-expanded="${!!S.minfo}">${S.minfo?"Göm regler och länkar":"Visa regler, länkar och lokala uppgifter"}</button>${S.minfo?`<div class="minfob"><p class="small mdesc" style="margin:0">${esc(m[2])}</p>${m[5].length?`<p class="small mlinks">${m[5].map(l=>`<a href="${esc(l[1])}" target="_blank" rel="noopener">${esc(l[0])}</a>`).join("")}</p>`:""}${localHtml({L:"lan",F:"livs",M:"miljo"}[m[0]])}</div>`:""}</div>`;
  h+=secs.map(x=>secHtml(x,m[3].length>1?SECS[x].replace(/^KRAV, /,"").replace(/^./,ch=>ch.toUpperCase()):"Kontrollpunkter")).join("");
  if(S.showHidden){const hd=CPS.filter(c=>m[3].includes(c[0])&&!rel(c[1]));if(hd.length)h+=`<div class="sec"><div class="sech" style="cursor:default"><span>Dolda för din verksamhet</span><small>${hd.length}</small></div><div class="rows">${hd.map(cpRow).join("")}</div></div>`}
  h+=rAnm(m[0]);pmHide=false;
  $("#v-revision").innerHTML=h+`<div style="height:90px"></div>`;
}
