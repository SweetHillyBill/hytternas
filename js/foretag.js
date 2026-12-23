/* Företag, moduler, startguide, synpunkter och data. */
function rHead(){const ys=YEARS();document.querySelectorAll("[data-ysel]").forEach(sel=>{const h=ys.map(y=>`<option value="${y}"${y===S.year?" selected":""}>${y}</option>`).join("");if(sel.innerHTML!==h)sel.innerHTML=h});const t=revText();$("#topSub").textContent=t||"Administration";$("#sideFoot").textContent=t}

/* ===== Företag, moduler och startguide ===== */
/* Tillfälligt: kartor och skiften för detta företag ligger ännu i filer i koden. Tas bort när de flyttats till databasen. */
const HYT="c533ade9-f846-4204-bfb9-d5065183631b";
const MODS=[["vaxt","Växtodling","Skiften, sådd, gödsling, skörd och plan"],["djur","Djur och bete","Djurlista, djurgrupper och vilka som betar var och när"],["tid","Tidrapport","Arbetstid per person och aktivitet, summering och export"],["temp","Temperatur","Kyl och frys: avläsningar, gränsvärden och avvikelser"],["givare","Automatisk temperaturloggning","Utökad modul till Temperatur. Givare i kyl och frys skickar temperaturen direkt till appen","temp"]];
const modFix=a=>{const s=new Set(a);for(const m of MODS)if(m[3]&&s.has(m[0]))s.add(m[3]);return [...s]};
const SOON=[["Ekonomi","Fakturor och kvitton, koppling till bokföringsprogram"],["Butik","Försäljning, kassa och spårbarhet"],["Personal","Scheman, avtal och lön"],["Larm","Avisering när en kyl eller frys går utanför gränsvärdet eller tappar kontakten"]];
const modOn=k=>((S.org&&S.org.modules)||[]).includes(k);
let KOM=null;fetch("kommuner.json").then(r=>r.json()).then(j=>{KOM=j;applyOrg();render()}).catch(()=>{});
const lanName=c=>(KOM&&KOM.lan[c])||"";
const komName=c=>{const k=KOM&&KOM.kom.find(x=>x[0]===c);return k?k[1]:""};
function applyOrg(){const o=S.org||{},ln=lanName(o.lan),kn=komName(o.kommun),ko=o.ko||"";
  if(ln)MYN[0][1]="Länsstyrelsen i "+ln;
  MYN[1][1]=ko?"KRAV via "+ko:"KRAV";
  MYN[1][4]=MYN[1][1];
  if(kn){MYN[2][1]=o.livsNamn||("Livsmedelskontrollen, "+kn);MYN[3][1]=o.miljoNamn||("Miljötillsynen, "+kn)}
  const kt=o.tillsynKontakt?o.tillsynKontakt+". ":"";
  MYN[2][2]=kt+"Gårdsbutik, styckning, servering och mobil försäljning.";MYN[3][2]=kt+"Miljöbalken: gödsel, kemikalier, cisterner, avfall och köldmedier.";
  F.myn[1]="sel:"+MYN.map(m=>m[4]).join("|");
  const nm=o.name||(window.hgOrg&&window.hgOrg.name)||"Gårdens administration";document.title=nm;
  const b=$("#brandOrg");if(b)b.textContent=nm;const t=$("#topOrg");if(t)t.textContent=nm;loadLocal();sensLoad()}
function orgSave(patch){if(!S.orgLoaded){toast("Vänta, företaget laddas");return}S.org={...(S.org||{}),...patch};applyOrg();if(db)return write(()=>db.doc("meta/org").set(S.org))}
function rGuide(){
  const o=S.org||{},v=VV(),edit=!!(o.setupDone),lan=o.lan||"",nm=o.name||(window.hgOrg&&window.hgOrg.name)||"";
  const lans=KOM?Object.entries(KOM.lan):[],koms=KOM?KOM.kom.filter(k=>!lan||k[2]===lan):[];
  const mods=o.modules||[];
  let h=`<div class="vh"><div><h1>${edit?"Företagets uppgifter":"Välkommen"}</h1><p>${edit?"Ändra uppgifterna. Kontroller, myndigheter och moduler anpassas efter det du väljer.":"Svara på frågorna så anpassas appen efter just din verksamhet: rätt kontroller, rätt myndigheter och de moduler du behöver."}</p></div></div>
  <form id="guideForm" class="stack" style="gap:14px">
  <div class="card stack" style="gap:10px"><div class="h3">1. Företaget</div>
    <label class="f">Företagets namn<input name="name" required value="${esc(nm)}"></label>
    <label class="f">Organisationsnummer (valfritt)<input name="orgnr" inputmode="numeric" value="${esc(o.orgnr||"")}" placeholder="ÅÅMMDDNNNN eller 55NNNNNNNN"></label>
    <div class="two"><label class="f">Län<select name="lan" id="gLan"><option value="">Välj län</option>${lans.map(([c,n])=>`<option value="${c}"${c===lan?" selected":""}>${esc(n)}</option>`).join("")}</select></label>
    <label class="f">Kommun<select name="kommun" id="gKom"><option value="">Välj kommun</option>${koms.map(k=>`<option value="${k[0]}"${k[0]===o.kommun?" selected":""}>${esc(k[1])}</option>`).join("")}</select></label></div>
    <label class="f">Kommunens tillsyn, kontakt (valfritt)<input name="tillsynKontakt" value="${esc(o.tillsynKontakt||"")}" placeholder="Till exempel Miljö och hälsa, miljo@kommun.se"></label>
    <p class="small" style="margin:0">Några kommuner har gemensam tillsyn i ett förbund. Skriv då förbundets namn här:</p>
    <div class="two"><label class="f">Livsmedelskontroll (om annat namn)<input name="livsNamn" value="${esc(o.livsNamn||"")}" placeholder="Livsmedelskontrollen, kommunen"></label><label class="f">Miljötillsyn (om annat namn)<input name="miljoNamn" value="${esc(o.miljoNamn||"")}" placeholder="Miljötillsynen, kommunen"></label></div>
  </div>
  <div class="card stack" style="gap:6px"><div class="h3">2. Det här gör ni</div>
    ${VOPT.map(x=>`<label class="vchk"><input type="checkbox" name="${x[0]}"${v[x[0]]?" checked":""}><span><b>${x[1]}</b><small>${x[2]}</small></span></label>`).join("")}
    <label class="f" style="margin:4px 0 8px">Kontrollorgan för KRAV eller EU ekologiskt<input name="ko" value="${esc(o.ko||"")}" placeholder="Till exempel Kiwa eller Smak"></label>
    ${VOPT2.map(x=>`<label class="vchk"><input type="checkbox" name="${x[0]}"${v[x[0]]?" checked":""}><span><b>${x[1]}</b><small>${x[2]}</small></span></label>`).join("")}
    <div class="grp">Djur</div>${DJUR.map(d=>`<label class="vchk"><input type="checkbox" name="djur" value="${d[0]}"${(v.djur||[]).includes(d[0])?" checked":""}><span><b>${d[1]}</b></span></label>`).join("")}
    <label class="f">Djurenheter (ungefär)<input name="de" inputmode="decimal" value="${esc(v.de||"")}"></label>
  </div>
  <div class="card stack" style="gap:6px"><div class="h3">3. Moduler</div><p class="small" style="margin:0 0 4px">Modulerna är verktyg för det dagliga arbetet. Pärmen, Dagboken och Tillsyn finns alltid. Du kan ändra när som helst.</p>
    ${MODS.map(m=>`<label class="vchk"><input type="checkbox" name="mod" value="${m[0]}"${mods.includes(m[0])?" checked":""}><span><b>${m[1]}</b><small>${m[2]}</small></span></label>`).join("")}
  </div>
  ${edit?"":`<div class="card stack" style="gap:8px"><div class="h3">4. Dokument att börja med (valfritt)</div><p class="small" style="margin:0">Till exempel djurlista från CDB, SAM ansökan, certifikat och senaste kontrollrapporter. De sparas i Pärmen och visas på Hem så att du kan kontrollera att de hamnat rätt.</p>${assets?`<label class="f">Välj filer<input type="file" name="file" accept="image/*,application/pdf,.xml,.csv,.xlsx" multiple></label>`:""}</div>`}
  <div class="acts"><button class="btn pri" type="submit">${edit?"Spara":"Klart, börja använda appen"}</button>${edit?`<button class="btn" type="button" data-guidex="">Avbryt</button>`:""}</div>
  </form>`;
  $("#v-oversikt").innerHTML=h;
  const L=$("#gLan"),K=$("#gKom");if(L&&K)L.addEventListener("change",()=>{const ks=KOM?KOM.kom.filter(k=>k[2]===L.value):[];K.innerHTML=`<option value="">Välj kommun</option>`+ks.map(k=>`<option value="${k[0]}">${esc(k[1])}</option>`).join("")});
}
document.addEventListener("submit",e=>{if(e.target.id!=="guideForm")return;e.preventDefault();const f=new FormData(e.target);
  const nm=String(f.get("name")||"").trim();if(!nm){toast("Skriv företagets namn");return}
  const nv={...(S.verks||{}),djur:f.getAll("djur"),de:String(f.get("de")||"").trim(),v2:true};for(const x of [...VOPT,...VOPT2])nv[x[0]]=f.get(x[0])==="on";
  const op={name:nm,orgnr:String(f.get("orgnr")||"").trim(),lan:String(f.get("lan")||""),kommun:String(f.get("kommun")||""),tillsynKontakt:String(f.get("tillsynKontakt")||"").trim(),livsNamn:String(f.get("livsNamn")||"").trim(),miljoNamn:String(f.get("miljoNamn")||"").trim(),ko:String(f.get("ko")||"").trim(),krav:!!nv.krav,modules:modFix(f.getAll("mod")),setupDone:true};
  if(op.modules.includes("vaxt"))nv.vaxt=true;
  const fl=f.getAll("file").filter(x=>x&&x.size);S.guide=false;S.verks=nv;S.verksLoaded=true;
  write(async()=>{await db.doc("meta/verks").set(nv);await db.doc("meta/org").set({...(S.org||{}),...op});
    try{if(window.hgSb&&window.hgOrg&&window.hgOrg.name!==nm){await window.hgSb.from("hg_orgs").update({name:nm}).eq("id",window.hgOrg.id);window.hgOrg.name=nm}}catch(_){}
    if(fl.length&&assets){toast("Sparar "+fl.length+(fl.length>1?" dokument…":" dokument…"));for(const x of fl){const b=await shrink(x);const r=await assets.upload(b);const t=x.name.replace(/\.[^.]+$/,"");const cp=/cdb|djurlista|djurinnehav/i.test(x.name)?"D1":/sam|blockkarta|skifte/i.test(x.name)?"V2":/certifikat|revision|kiwa|krav/i.test(x.name)?"A0":autoCp(x.name);
      await db.collection("docs").add({title:weakT(t)?(CPN[cp]||"Underlag"):t,date:today(),cp,url:"",note:"Från startguiden",source:"manuell",review:true,files:[{id:r.id,name:x.name,type:r.contentType||b.type}],created:Date.now()})}}
    toast("Klart! Appen är anpassad efter din verksamhet")});
  S.org={...(S.org||{}),...op};applyOrg();location.hash="oversikt";render()});
function accH(k,label,sub,inner){const op=S.mer===k;return `<div class="acc"><button class="acch" type="button" data-mer="${k}" aria-expanded="${op}"><span><b>${label}</b>${sub?`<small>${esc(sub)}</small>`:""}</span><i>›</i></button>${op?`<div class="accb">${inner()}</div>`:""}</div>`}
function rMer(){
  const o=S.org||{},ln=lanName(o.lan),kn=komName(o.kommun),orgs=window.hgOrgs||[];
  if(!S.orgLoaded){$("#v-mer").innerHTML=`<div class="vh"><div><h1>Mer</h1><p>Laddar…</p></div></div>`;return}
  let h=`<div class="vh"><div><h1>Mer</h1><p>${esc(o.name||"Inställningar")}</p></div></div>`;
  h+=accH("ftg","Företagets uppgifter",[kn,ln].filter(Boolean).join(" · ")||"Uppgifter saknas",()=>`<p style="margin:0 0 4px"><b>${esc(o.name||"")}</b></p><p class="small" style="margin:0 0 12px">${esc([o.orgnr?"Organisationsnummer "+o.orgnr:"",kn,ln,VV().krav&&o.ko?"Kontrollorgan "+o.ko:""].filter(Boolean).join(" · "))}</p><div class="acts"><button class="btn sm" type="button" data-guide="">Ändra uppgifter</button></div>`);
  h+=accH("verks","Verksamhet",verksTags().length?"Styr vilka regler som gäller dig":"Inte angiven",verksCard);
  h+=accH("mods","Moduler","Styr vilka verktyg du ser. "+pl(MODS.filter(m=>modOn(m[0])).length,"påslagen","påslagna"),()=>`<div class="mods">${MODS.map(m=>`<div class="modr"><span class="mi"><b>${m[1]}</b><small>${m[2]}</small></span><button type="button" class="tgl" data-modt="${m[0]}" aria-pressed="${modOn(m[0])}">${modOn(m[0])?"På":"Av"}</button></div>`).join("")}</div><p class="small" style="margin:12px 0 0">Stänger du av en modul göms den, men inget raderas. Det du redan fört in räknas fortfarande i Tillsyn.</p><p class="small" style="margin:12px 0 4px"><b>På väg:</b></p><ul class="soon">${SOON.map(x=>`<li><b>${x[0]}</b> ${esc(x[1])}</li>`).join("")}</ul>`);
  h+=accH("fb","Synpunkter",fbList.length?pl(fbList.length,"skickad","skickade"):"Förslag, fel och frågor",fbCard);
  h+=accH("data","Data och integritet","Export, radering och lagring",dataCard);
  h+=accH("konto","Konto",orgs.length>1?orgs.length+" företag":"Logga ut eller lägg till företag",()=>`${orgs.length>1?`<p class="small" style="margin:0 0 8px">Byt företag:</p><div class="chips" style="margin-bottom:10px">${orgs.map(x=>`<button type="button" data-orgsw="${x.id}" aria-pressed="${window.hgOrg&&x.id===window.hgOrg.id}">${esc(x.name)}</button>`).join("")}</div>`:""}<div class="acts"><button class="btn sm" type="button" data-orgnew="">Lägg till ett företag</button><button class="btn sm" type="button" data-reload="">Uppdatera appen</button><button class="btn sm" type="button" id="signOut">Logga ut</button></div><p class="small" style="margin:10px 0 0;color:var(--mute)">Version ${esc(BUILD)}</p>`);
  $("#v-mer").innerHTML=h+`<div style="height:90px"></div>`;
}

/* ===== Startsida, synpunkter, lokala uppgifter, data ===== */
const homeCfg=()=>((S.org&&S.org.home)||{});
const homeOpts=()=>[["reg:underlag","Nytt underlag"],["go:dagbok","Dagbok"],["go:parm","Pärmen"],["go:revision","Tillsyn"],...MODS.filter(m=>modOn(m[0])&&!m[3]).map(m=>["go:"+m[0],m[1]]),...TYPES.filter(typeOn).map(t=>["ev:"+t[1],t[2]])];
function homeDlg(){const H=homeCfg(),b=$("#dlgBody"),sc=new Set(H.shortcuts||[]);
  b.innerHTML=`<div class="dh"><h2>Anpassa startsidan</h2><button class="x" type="button" data-close="" aria-label="Stäng">×</button></div><form id="homeForm" class="stack" style="gap:12px">
  <label class="f">Rubrik<input name="title" value="${esc(H.title||"")}" placeholder="Hem"></label>
  ${assets?`<label class="f">Startbild<input type="file" name="img" accept="image/*"></label>${H.img?`<label class="chk"><input type="checkbox" name="rmimg"> Ta bort nuvarande bild</label>`:""}`:""}
  <div><div class="grp">Genvägar</div><p class="small" style="margin:0 0 6px">Välj det du gör oftast, helst högst sex.</p><div class="skg" style="grid-template-columns:1fr 1fr;max-height:280px;overflow-x:hidden">${homeOpts().map(o=>`<label><input type="checkbox" name="sc" value="${esc(o[0])}"${sc.has(o[0])?" checked":""}><span>${esc(o[1])}</span></label>`).join("")}</div></div>
  <div class="acts"><button class="btn pri" type="submit">Spara</button></div></form>`;
  const d=$("#dlg");if(!d.open)d.showModal();
  $("#homeForm").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.target);const home={title:String(f.get("title")||"").trim(),shortcuts:f.getAll("sc"),img:H.img||""};
    const file=f.get("img"),rm=f.get("rmimg")==="on";d.close();
    saved(write(async()=>{if((rm||(file&&file.size))&&H.img&&assets){try{await assets.delete(H.img)}catch(_){}home.img=""}
      if(file&&file.size&&assets){const bl=await shrink(file);const r=await assets.upload(bl);home.img=r.id}
      S.org={...(S.org||{}),home};await db.doc("meta/org").set(S.org);render()}),"Startsidan är sparad")})}

let fbList=[];
async function fbLoad(){try{const r=await window.hgSb.from("hg_feedback").select("id,kind,body,status,reply,created_at").order("created_at",{ascending:false}).limit(30);fbList=r.data||[];if(view()==="mer")render()}catch(_){}}
function fbDlg(){const b=$("#dlgBody"),v=view();
  b.innerHTML=`<div class="dh"><h2>Lämna en synpunkt</h2><button class="x" type="button" data-close="" aria-label="Stäng">×</button></div><form id="fbForm" class="stack" style="gap:12px">
  <label class="f">Vad gäller det<select name="kind"><option value="forslag">Förslag eller önskemål</option><option value="fel">Något fungerar inte</option><option value="fraga">Fråga</option></select></label>
  <label class="f">Beskriv<textarea name="body" rows="5" required maxlength="4000" placeholder="Vad vill du ändra, lägga till eller fråga om?"></textarea></label>
  <p class="small" style="margin:0">Synpunkten sparas tillsammans med vilken sida du var på. Svaret visas under Mer, Synpunkter.</p>
  <div class="acts"><button class="btn pri" type="submit">Skicka</button></div></form>`;
  const d=$("#dlg");if(!d.open)d.showModal();
  $("#fbForm").addEventListener("submit",async e=>{e.preventDefault();const f=new FormData(e.target),bt=e.target.querySelector("button[type=submit]");bt.disabled=true;
    const r=await window.hgSb.from("hg_feedback").insert({org_id:window.hgOrg&&window.hgOrg.id,org_name:(S.org&&S.org.name)||"",view:v+(v==="revision"&&S.ktab?":"+S.ktab:""),kind:String(f.get("kind")),body:String(f.get("body")).trim()});
    if(r.error){bt.disabled=false;toast("Kunde inte skicka: "+r.error.message);return}d.close();toast("Tack! Synpunkten är skickad");fbLoad()})}
const FBK={forslag:"Förslag",fel:"Fel",fraga:"Fråga",synpunkt:"Synpunkt"},FBS={ny:"Mottagen",pagar:"Pågår",klar:"Klar",nej:"Görs inte"};
function fbCard(){return `<div><div class="acts" style="margin-bottom:8px"><button class="btn sm" type="button" data-fb="">+ Ny synpunkt</button></div>${fbList.length?`<ul class="lst">${fbList.map(x=>`<li><span class="d">${fd(String(x.created_at).slice(0,10))}</span><span class="m"><b>${esc(FBK[x.kind]||x.kind)}</b> ${esc(x.body)}<small>${esc(FBS[x.status]||x.status)}${x.reply?" · Svar: "+esc(x.reply):""}</small></span></li>`).join("")}</ul>`:`<p class="empty" style="margin:0">Har du idéer eller hittat något som inte fungerar? Skriv det här, så tas det om hand.</p>`}</div>`}

S.local={};let localKey="";
async function loadLocal(){const o=S.org||{};if(!o.kommun&&!o.lan)return;const key=o.kommun+"|"+o.lan;if(key===localKey||!window.hgSb)return;localKey=key;
  const codes=[o.kommun,o.lan?"lan:"+o.lan:""].filter(Boolean);
  try{const r=await window.hgSb.from("hg_local").select("code,kind,name,data,checked_at").in("code",codes);const L={};for(const x of r.data||[])L[x.kind]=x;S.local=L;S.localLoaded=true;
    const miss=[];if(o.kommun&&!L.kommun)miss.push({code:o.kommun,kind:"kommun",name:komName(o.kommun)});if(o.lan&&!L.lan)miss.push({code:"lan:"+o.lan,kind:"lan",name:lanName(o.lan)});
    for(const m of miss){try{await window.hgSb.from("hg_local_requests").upsert(m,{onConflict:"code",ignoreDuplicates:true})}catch(_){}}
    render()}catch(_){localKey=""}}
function localHtml(om){const o=S.org||{};if(!om||(!o.kommun&&!o.lan))return "";const row=S.local[om==="lan"?"lan":"kommun"],place=om==="lan"?lanName(o.lan):komName(o.kommun);if(!place)return "";
  if(!row)return S.localLoaded?`<div class="card local"><div class="h3">Lokalt i ${esc(place)}</div><p class="small" style="margin:0">Lokala regler och kontaktuppgifter för platsen är beställda och visas här så snart de har hämtats från myndigheten.</p></div>`:"";
  const D=row.data||{},my=(D.myndigheter||[]).filter(x=>x.omrade===om),rg=(D.regler||[]).filter(x=>x.omrade===om),lk=(D.lankar||[]).filter(x=>x.omrade===om);
  if(!my.length&&!rg.length&&!lk.length)return "";
  let h=`<div class="card local"><div class="h3">Lokalt i ${esc(place)}</div>`;
  for(const x of my)h+=`<p style="margin:0 0 6px"><b>${esc(x.namn)}</b>${x.kontakt?`<br><span class="small">${esc(x.kontakt)}</span>`:""}${okUrl(x.url)?` <a class="small" href="${esc(x.url)}" target="_blank" rel="noopener">Källa</a>`:""}</p>`;
  if(rg.length)h+=`<ul class="lst">${rg.map(x=>`<li><span class="m"><b>${esc(x.titel)}</b><small>${esc(x.text)}${okUrl(x.kalla)?` <a href="${esc(x.kalla)}" target="_blank" rel="noopener">Källa</a>`:""}</small></span></li>`).join("")}</ul>`;
  if(lk.length)h+=`<p class="small mlinks" style="margin:8px 0 0">${lk.map(x=>okUrl(x.url)?`<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.titel)}</a>`:"").join("")}</p>`;
  return h+`<p class="small" style="margin:8px 0 0;color:var(--mute)">Hämtat från myndigheten ${fdy(String(row.checked_at).slice(0,10))}${D.status==="delvis"?", fler uppgifter är på väg":""}. Kontrollera alltid mot källan.</p></div>`}

async function allRows(tab,cols){const out=[];for(let i=0;;i+=1000){const r=await window.hgSb.from(tab).select(cols).eq("org_id",window.hgOrg.id).order(cols.split(",")[0]).range(i,i+999);if(r.error)throw r.error;out.push(...r.data);if(r.data.length<1000)return out}}
async function exportAll(){try{if(waiting()){toast("Vänta tills allt har skickats och försök igen");return}
  const poster=await allRows("hg_docs","path,data,updated_at"),avlasningar=await allRows("hg_readings","id,unit_id,t,at,ok");let filer=[];if(assets)filer=(await assets.list()).assets.map(a=>a.id);
  await dl.save({filename:"export-"+today()+".json",data:new Blob([JSON.stringify({foretag:(S.org&&S.org.name)||"",exporterad:new Date().toISOString(),antal:poster.length,poster,avlasningar,filer},null,1)],{type:"application/json"})});toast("Exporten är sparad, "+poster.length+" poster")}catch(e){toast("Kunde inte exportera: "+((e&&e.message)||e))}}
function delOrgDlg(){const nm=(S.org&&S.org.name)||(window.hgOrg&&window.hgOrg.name)||"",b=$("#dlgBody");
  b.innerHTML=`<div class="dh"><h2>Radera företaget</h2><button class="x" type="button" data-close="" aria-label="Stäng">×</button></div><form id="delOrgForm" class="stack" style="gap:12px"><p style="margin:0">Allt som hör till <b>${esc(nm)}</b> raderas: händelser, underlag, filer, tidrapporter och inställningar. Det går inte att ångra. Exportera först om du vill spara något.</p>
  <label class="f">Skriv företagets namn för att bekräfta<input name="nm" autocomplete="off" required></label><div class="acts"><button class="btn pri" type="submit">Radera allt</button></div></form>`;
  const d=$("#dlg");if(!d.open)d.showModal();
  $("#delOrgForm").addEventListener("submit",async e=>{e.preventDefault();if(String(new FormData(e.target).get("nm")).trim()!==nm){toast("Namnet stämmer inte");return}
    try{if(assets&&assets.purge)await assets.purge();
      const r=await window.hgSb.rpc("hg_delete_org",{p_org:window.hgOrg.id});if(r.error)throw r.error;window.hgSwitchOrg("")}catch(err){toast("Kunde inte radera: "+((err&&err.message)||err))}})}
function dataCard(){return `<div><p class="small" style="margin:0 0 8px">Uppgifterna lagras i en databas inom EU (Stockholm) och kan bara läsas av dem som är inloggade i företaget. Appen är ett stöd för din egen kontroll och dokumentation. Du ansvarar själv för att reglerna följs, och uppgifter om regler ska alltid kontrolleras mot myndighetens egen information.</p><p class="small" style="margin:0 0 8px">Exporten innehåller alla uppgifter och temperaturer från givare, och en lista över filerna. Själva bilderna och pdf:erna följer inte med.</p><div class="acts"><button class="btn sm" type="button" data-exportall="">Exportera alla uppgifter</button><button class="btn sm" type="button" data-delorg="">Radera företaget</button></div></div>`}

