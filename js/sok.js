/* Sökning i mail och filer. */
function mailFormHtml(){const r=mailRange(),q=S.mq||{};return `<form id="mailForm" class="card mail stack" style="gap:10px"><div class="h3">Sök underlag i mail och filer<button class="link" type="button" id="closeMail">Stäng</button></div>
  <label class="f">Sök efter<input name="q" value="${esc(q.q||"")}" placeholder="Till exempel halm eller slaktavräkning. Tomt ger allt som kan vara underlag"></label>
  <div class="two"><label class="f">Från<input type="date" name="a" value="${esc(q.a!==undefined?q.a:S.year+"-01-01")}"></label><label class="f">Till<input type="date" name="b" value="${esc(q.b!==undefined?q.b:(S.year<new Date().getFullYear()?(S.year+1)+"-01-01":""))}"></label></div>
  <div class="chips"><button type="button" data-mrange="year">Hela ${S.year}</button><button type="button" data-mrange="rev">Sedan senaste kontrollen</button><button type="button" data-mrange="12">Senaste 12 månaderna</button><button type="button" data-mrange="all">Alla år</button></div>
  <label class="f">Konto<select name="acct">${[["both","Allt: mail, Drive och OneDrive"],["gmail","Gmail"],["outlook","Outlook"],["drive","Google Drive"],["onedrive","OneDrive och SharePoint"]].filter(o=>o[0]==="both"||(/^(gmail|drive)$/.test(o[0])?window.hgMailOn:window.hgOutlookOn)).map(o=>`<option value="${o[0]}"${(q.acct||"both")===o[0]?" selected":""}>${o[1]}</option>`).join("")}</select></label>
  <div class="acts"><button class="btn pri" type="submit"${S.busy?" disabled":""}>${S.busy?esc(S.busyTxt||"Söker…"):"Sök"}</button></div></form>`}
function rMail(){
  if(!S.sugg.length&&!S.mailNote)return S.mailForm?mailFormHtml():"";
  let h=(S.mailForm?mailFormHtml():"")+`<div class="card mail"><div class="h3">Förslag på underlag<button class="link" type="button" id="closeMail">Stäng</button></div><p class="small" style="margin:0 0 8px">${esc(S.mailNote)}</p>${S.mcp&&S.mq?`<p class="small" style="margin:0 0 8px">Sökord: ${esc(S.mq.q)} <button class="link" type="button" id="editMq">Ändra sökningen</button></p>`:""}`;
  if(S.sugg.length){h+=(S.mcp?"":`<div class="acts" style="margin-bottom:6px"><button class="btn pri sm" type="button" id="takeAll">Lägg till alla ${S.sugg.length}</button></div>`)+`<ul class="lst">`+S.sugg.map((s,i)=>`<li><span class="d">${fd(s.date)}</span><span class="m"><b>${esc(s.title||s.subject)}</b><small>${esc(s.sender)}${s.acct?" · "+esc(s.acct):""}${s.reason?" · "+esc(s.reason):""}</small>${s.date&&+s.date.slice(0,4)!==S.year?`<span class="ywarn">Hamnar i ${esc(s.date.slice(0,4))}, inte ${S.year}</span>`:""}<select data-scp="${i}" aria-label="Revisionspunkt" style="margin-top:6px">${s.cp?"":`<option value="" selected>Välj kontrollpunkt…</option>`}${cpOpts(s.cp)}</select><span class="acts" style="margin-top:6px"><button class="btn sm" type="button" data-mailview="s${i}">${s.src==="drive"||s.src==="onedrive"?"Visa filen":"Visa mail"}</button><button class="btn sm" type="button" data-take="${i}">Lägg till</button><button class="btn sm" type="button" data-skip="${i}">Ignorera</button>${okUrl(s.url)?`<a class="btn sm" href="${esc(s.url)}" target="_blank" rel="noopener">${s.src==="drive"||s.src==="onedrive"?"Öppna i "+(s.src==="drive"?"Drive":"OneDrive"):"Mailet"}</a>`:""}</span></span></li>`).join("")+`</ul>`}
  return h+`</div>`;
}
function cpOpts(sel){const q=sel?prim(sel):"";return PMF.map(f=>{const L=PMS.filter(x=>x[1]===f[0]&&(pmSubOn(x)||x[0]===q));return L.length?`<optgroup label="${f[1]}">`+L.map(x=>`<option value="${x[0]}"${x[0]===q?" selected":""}>${esc(x[2])}</option>`).join("")+`</optgroup>`:""}).join("")}
async function take(idx){
  if(!db)return;const miss=idx.filter(i=>S.sugg[i]&&!S.sugg[i].cp);if(miss.length){toast(miss.length>1?"Välj kontrollpunkt för "+miss.length+" mail först":"Välj kontrollpunkt först");idx=idx.filter(i=>!miss.includes(i));if(!idx.length)return}
  const pick=idx.map(i=>S.sugg[i]).filter(Boolean);S.sugg=S.sugg.filter((_,i)=>!idx.includes(i));render();
  let nf=0,ferr=0;if(assets&&mcp)toast("Sparar "+(pick.length>1?pick.length+" underlag":"underlaget")+" med bilagor…");
  for(const s of pick){let files=[];if(assets&&mcp&&s.src!=="drive"&&s.src!=="onedrive"){try{files=await mailFiles(s)}catch(_){ferr++}}nf+=files.length;
    const doc={title:s.title||s.subject,date:s.date,cp:s.cp,url:okUrl(s.url)?s.url:"",sender:s.sender,source:s.src||"gmail",tid:s.tid,uri:s.uri||"",created:Date.now()};if(s.src==="onedrive"){doc.odId=s.odId;doc.odDrive=s.odDrive;doc.odUrl=s.url;doc.odName=s.fname}if(files.length)doc.files=files;
    await write(()=>db.collection("docs").add(doc))}
  toast((pick.length>1?pick.length+" underlag tillagda":"Underlag tillagt")+(nf?", "+nf+(nf>1?" bilagor sparade":" bilaga sparad"):"")+(ferr?". Bilagor kunde inte hämtas för "+ferr:""));
}
async function tolka(){
  const f=$("#verksForm"),m=$("#tolkaMsg");if(!f)return;const txt=f.elements.text.value.trim();
  if(!txt){m.textContent="Skriv en beskrivning först.";return}
  if(!sample){m.textContent="Tolkningen är inte tillgänglig här. Kryssa i rutorna själv.";return}
  m.textContent="Tolkar…";
  try{const o=await sample.json(`Tolka beskrivningen av en svensk lantbruksverksamhet. Svara endast med JSON: {"vaxt":bool,"nymark":bool,"underlev":bool,"forpack":bool,"anstallda":bool,"djur":[...],"de":"tal eller tom sträng"}. djur får innehålla kott (nötkreatur för kött eller dikor), mjolk, far (får eller getter), gris, fjader. underlev är sant bara om de anlitar en underleverantör som inte själv är certifierad. forpack är sant om de själva packar eller märker produkter. Beskrivning: ${JSON.stringify(txt)}`,{modelTier:"quick"});
    if(!o||typeof o!=="object")throw 0;
    for(const k of ["vaxt","nymark","underlev","forpack","anstallda"])if(typeof o[k]==="boolean")f.elements[k].checked=o[k];
    if(Array.isArray(o.djur))for(const el of f.querySelectorAll('input[name=djur]'))el.checked=o.djur.includes(el.value);
    if(o.de!==undefined&&String(o.de).trim())f.elements.de.value=String(o.de).slice(0,10);
    m.textContent="Ifyllt. Kontrollera och spara.";
  }catch(e){m.textContent="Det gick inte att tolka just nu. Kryssa i rutorna själv."}
}
const CPQ={A0:"kiwa OR certifikat OR revisionsrapport OR revision",A1:"kiwa OR ändring",A2:"avtal OR underleverantör OR styckning",A3:"föreläggande OR anmärkning OR sanktion OR kontrollrapport OR länsstyrelsen",A4:"följesedel OR orderbekräftelse OR faktura OR kvitto",A5:"etikett OR märkning",A6:"förpackning OR vakuumpåsar OR emballage",A7:"miljöhusesyn OR egenkontroll",A8:"rengöringsmedel OR desinfektion OR diskmedel",A9:"skadedjur OR råttor OR möss OR anticimex OR nomor",A10:"\"sparsam körning\" OR ecodriving",A11:"elavtal OR vattenfall OR \"förnybar el\" OR ursprungsmärkt",A12:"energi OR energikartläggning",A13:"klimatberäkning OR klimatkollen",A14:"anställningsavtal OR lönespecifikation",
V1:"arrende OR omställning OR \"ny mark\"",V2:"SAM OR blockkarta OR skiftesredovisning OR jordbruksverket",V3:"utsäde OR vallfrö OR frö OR insådd",V4:"gödsel OR kalk OR \"biogödsel\" OR faktura",V5:"växtodlingsplan OR odlingsplan",V6:"skörd OR pressning OR ensilage OR avräkning",V7:"växtföljd",V8:"växtskydd OR ogräs",V9:"gödsel OR stallgödsel OR spridning OR gödselanalys",V10:"markkartering OR fosfor OR växtnäringsbalans",V11:"skötselplan OR betesmark OR naturvård",V12:"skyddsavstånd OR granne konventionell",
D1:"cdb OR jordbruksverket OR djurinnehav OR öronbricka OR öronmärken",D2:"foder OR mineral OR halm OR ensilage OR slicksten OR mineralbalja",D3:"slaktavräkning OR slakteri OR avräkning",D4:"bete OR betesdrift",D5:"foder OR ensilage OR hö",D6:"foderstat OR foderplan OR foderanalys",D7:"veterinär OR djurhälsa OR friskvård OR djurhälsovård",D8:"veterinär OR behandling OR avmaskning OR läkemedel OR recept",D9:"djurvälfärd OR mjölk",D10:"slakteri OR anmälan slakt",
L0:"länsstyrelsen OR djurskyddskontroll OR kontrollrapport OR tvärvillkor OR grundvillkor",L1:"öronbricka OR öronmärken OR djurmärkning",L2:"cdb OR jordbruksverket OR djurinnehav",L3:"djurskydd OR länsstyrelsen",L4:"veterinär OR behandling OR läkemedel OR recept",L5:"foder OR mineral OR halm OR ensilage",L6:"gödsel OR stallgödsel OR spridning",L7:"växtskyddsmedel OR sprutförar",L8:"skyddszon OR buffertremsa",L9:"SAM OR jordbruksverket OR stöd OR ersättning",L10:"anställd OR arbetsmiljö",L11:"kadaver OR \"svensk lantbrukstjänst\" OR självdöd",L12:"vattenverksamhet OR damm OR våtmark OR markavvattning",L13:"smittskydd OR smittsäkrad",
F0:"livsmedelskontroll OR kontrollrapport OR kommunen",F1:"registrering livsmedel OR samhällsbyggnad OR livsmedelsanläggning",F3:"haccp OR egenkontroll OR faroanalys",F4:"temperatur OR kyllogg",F5:"rengöring OR städ",F6:"skadedjur OR anticimex OR nomor",F7:"hygienkurs OR livsmedelshygien OR utbildning",F8:"vattenprov OR vattenanalys OR dricksvatten",F9:"spårbarhet OR leveransavtal",F10:"etikett OR märkning OR allergen",F11:"vakuumpåsar OR förpackning OR emballage",F12:"biprodukter OR slaktavfall OR konvex",F13:"evenemang OR marknad OR foodtruck",
M0:"miljötillsyn OR tillsyn OR samhällsbyggnad OR kommunen",M1:"miljöhusesyn OR egenkontroll",M2:"säkerhetsdatablad OR kemikalie",M3:"gödselbrunn OR gödselplatta OR gödsellager",M4:"gödsel OR spridning",M5:"cistern OR dieseltank OR besiktning",M6:"spillolja OR \"farligt avfall\" OR återvinning OR stena OR ragn",M7:"kylservice OR köldmedi OR läckagekontroll OR kylaggregat",M8:"slamtömning OR avlopp",M9:"växtskyddsmedel",M10:"djurhållning anmälan"};
const kwCp=t=>{for(const[r,c]of KW)if(r.test(t))return c;return null};
/* Hittar rätt mapp även när KRAV punkten inte gäller: samma sak kan höra till en annan myndighet */
const relCp=c=>{if(!c)return "";if(rel(c))return c;const g=XGRP.find(x=>x.includes(c));return (g&&g.find(x=>rel(x)))||""};
const autoCp=t=>relCp(kwCp(t||""))||relCp("A4")||"E1";
async function fetchMail(){
  if(!mcp){S.mailNote="Ingen mail är kopplad till företaget.";render();return}
  S.busy=true;S.sugg=[];S.mailNote="";render();if(S.mq&&!S.mcp)S.mailForm=true;
  try{
    const MQ=S.mq||{},R0=mailRange(),A=MQ.a!==undefined?MQ.a:R0.a,B=MQ.b!==undefined?MQ.b:R0.b;const MR={a:A,b:B,txt:A&&B?"mellan "+fd(A)+" och "+fd(B):A?"sedan "+fd(A):B?"före "+fd(B):"i hela mailen"};
    const DEF="(kiwa OR krav OR certifikat OR faktura OR orderbekräftelse OR följesedel OR kvitto OR avräkning OR slakt OR slakteri OR foder OR mineral OR utsäde OR frö OR halm OR kalk OR gödsel OR veterinär OR jordbruksverket OR cdb OR länsstyrelsen OR elavtal OR SAM)";
    const query=[A?"after:"+A.replace(/-/g,"/"):"",B?"before:"+B.replace(/-/g,"/"):"","-category:promotions -category:social",MQ.q?MQ.q:DEF].filter(Boolean).join(" ");
    const AC=MQ.acct||"both",known=new Set([...S.docs.map(d=>d.tid).filter(Boolean),...S.ignored]);let items=[];const errs=[];
    if(AC==="both"||AC==="gmail"){try{busy("Söker i Gmail…");const r=await tmo(mcp.callTool("Gmail","search_threads",{query,pageSize:50,view:"THREAD_VIEW_MINIMAL"},{cache:false}),90000,"Gmail");
      const th=Array.isArray((r.payload||{}).threads)?r.payload.threads:[];
      items.push(...th.filter(t=>t&&t.id&&!known.has(t.id)).map(t=>{const m=(t.messages||[])[0]||{};return{tid:String(t.id),acct:"Gmail",src:"gmail",subject:String(m.subject||"(utan ämne)"),sender:String(m.sender||""),snippet:String(m.snippet||"").slice(0,240),date:String(m.date||"").slice(0,10)||idDate(String(t.id)),url:String(t.viewUrl||m.viewUrl||"")}}))}catch(err){errs.push(["Gmail",err])}}
    if((AC==="both"&&window.hgOutlookOn)||AC==="outlook"){try{const oq=MQ.q||"faktura OR kvitto OR certifikat OR avräkning OR orderbekräftelse OR följesedel OR KRAV OR Kiwa OR slakt OR utsäde OR foder OR gödsel OR veterinär OR Jordbruksverket OR Länsstyrelsen";
      for(let off=0;off<50;off+=25){const inp={query:oq,limit:25,offset:off};if(A)inp.afterDateTime=A;if(B)inp.beforeDateTime=B;
        busy("Söker i Outlook…");const r=await tmo(mcp.callTool("Microsoft 365","outlook_email_search",inp,{cache:false}),90000,"Outlook");const L=parseMs(r);
        for(const m of L){if(!m||!m.id||!m.subject)continue;const tid="o:"+String(m.internetMessageId||m.id);if(known.has(tid)||items.some(x=>x.tid===tid))continue;
          items.push({tid,uri:String(m.uri||(m.id?"mail:///messages/"+encodeURIComponent(m.id):"")),acct:"Outlook",src:"outlook",subject:String(m.subject||"(utan ämne)"),sender:String(m.senderName||m.sender||""),snippet:String(m.summary||"").slice(0,240),date:String(m.receivedDateTime||"").slice(0,10),url:String(m.webLink||"")})}
        if(!L.some(x=>x&&x.moreResults))break}}catch(err){errs.push(["Outlook",err])}}
    if((AC==="both"||AC==="drive")&&window.hgGas){try{busy("Söker i Drive…");const qq=MQ.q||"faktura OR kvitto OR certifikat OR avräkning OR orderbekräftelse OR följesedel OR KRAV OR Kiwa OR protokoll OR intyg";
      const terms=/\sOR\s/.test(qq)?qq.split(/\s+OR\s+/).map(x=>x.replace(/"/g,"").trim()).filter(Boolean):[qq.replace(/"/g,"").trim()];
      const r=await tmo(window.hgGas({a:"drive",terms,after:A,before:B,max:40}),90000,"Drive");
      const kf=new Set([...S.docs.map(d=>fidOf(d.url)),...S.docs.flatMap(d=>(d.files||[]).map(f=>fidOf(f.drive))),...S.docs.flatMap(d=>(d.drive||[]).map(f=>fidOf(f.url)))].filter(Boolean));
      for(const f of (r.files||[])){if(!f||!f.id||kf.has(f.id)||known.has("d:"+f.id))continue;items.push({tid:"d:"+f.id,acct:"Drive",src:"drive",subject:String(f.name||"(utan namn)").replace(/\.[A-Za-z0-9]{2,5}$/,""),sender:f.folder?"Mapp "+f.folder:"Google Drive",snippet:"",date:String(f.date||"").slice(0,10),url:String(f.url||"")})}}catch(err){errs.push(["Drive",err])}}
    if(((AC==="both"&&window.hgOutlookOn)||AC==="onedrive")&&window.hgOneDriveSearch){try{busy("Söker i OneDrive…");const qq=MQ.q||"faktura OR kvitto OR certifikat OR avräkning OR orderbekräftelse OR protokoll OR intyg";
      const terms=/\sOR\s/.test(qq)?qq.split(/\s+OR\s+/).map(x=>x.replace(/"/g,"").trim()).filter(Boolean):[qq.replace(/"/g,"").trim()];
      const fs=await tmo(window.hgOneDriveSearch(terms,A,B,40),90000,"OneDrive");const ko=new Set(S.docs.map(d=>d.odId).filter(Boolean));
      for(const f of fs){if(ko.has(f.id)||known.has("od:"+f.id))continue;items.push({tid:"od:"+f.id,odId:f.id,odDrive:f.driveId,acct:"OneDrive",src:"onedrive",subject:String(f.name).replace(/\.[A-Za-z0-9]{2,5}$/,""),fname:f.name,sender:"Mapp "+f.folder,snippet:"",date:f.date,url:f.url})}}catch(err){errs.push(["OneDrive",err])}}
    if(errs.length&&!items.length)throw errs[0][1];
    const errTxt=errs.length?" ("+errs.map(e=>e[0]+": "+errMsg(e[1])).join(", ")+")":"";
    if(!items.length){S.mailNote=`Inget nytt ${MR.txt} som ser ut som underlag.`+errTxt;return}
    let out=null;
    if(sample){busy("Sorterar "+items.length+" mail…");try{out=await tmo(sample.json(`Du sorterar mail för ett svenskt lantbruksföretag inför kontroller. Verksamhet: ${verksTags().join(", ")||"inte angiven"}. Kontrollpunkter som gäller gården:\n${CPV().map(c=>c[1]+": "+c[2]).join("\n")}\n\n${MQ.q?`Användaren söker just nu efter: "${MQ.q}". Mail som matchar det är troligen underlag. `:""}Avgör för varje mail om det är underlag till en revisionspunkt (fakturor och kvitton för foder, mineraler, utsäde, halm, djur, gödsel; certifikat; slaktavräkningar; avtal; myndighetsbrev; elavtal). Reklam, nyhetsbrev, politik och privata köp är inte underlag. Välj bara en punkt ur listan som verkligen passar; passar ingen, sätt relevant till false. Svara endast med JSON: [{"tid":"...","relevant":true,"cp":"A4","title":"kort svensk rubrik utan bindestreck","reason":"högst åtta ord"}].\n\nMail:\n${JSON.stringify(items.map(i=>({tid:i.tid,subject:i.subject,sender:i.sender,snippet:i.snippet})))}`,{modelTier:"quick"}),90000,"Sorteringen")}catch(err){if(err&&err.code==="not_granted")sample=null}}
    let sg=[];
    if(Array.isArray(out)){const by=Object.fromEntries(items.map(i=>[i.tid,i]));for(const o of out){const i=by[String(o&&o.tid)];if(i&&o.relevant&&CPV().some(c=>c[1]===o.cp))sg.push({...i,cp:o.cp,title:String(o.title||i.subject).slice(0,120),reason:String(o.reason||"").slice(0,80)})}}
    else if(S.mcp)sg=items.map(i=>({...i,cp:S.mcp,title:i.subject}));
    else sg=items.map(i=>({...i,cp:relCp(kwCp(i.subject+" "+i.snippet))||""})).filter(i=>i.cp||MQ.q);
    S.sugg=sg;S.mailNote=sg.length?`${sg.length} träffar ${MR.txt} ser ut som underlag. Kontrollera punkten och lägg till.`+errTxt:`Hittade ${items.length} nya mail men inget som ser ut som underlag.`+errTxt;
  }catch(err){
    S.mailNote="Det gick inte att söka: "+errMsg(err)+".";
  }finally{S.busy=false;render()}
}
