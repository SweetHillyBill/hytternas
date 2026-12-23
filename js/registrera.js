/* Formulär för händelser, underlag och anmärkningar. */
/* Registrering */
/* Det viktigaste visas direkt, resten under Fler uppgifter */
const ESS={sadd:["date","crop","skiften"],godsling:["date","ftype","perha","skiften"],vaxtskydd:["date","product","perha","reason","skiften"],skord:["date","crop","skiften","yield"],inkop:["date","buy","supplier"],bete_ut:["date","count"],bete_in:["date","count"]};
function animalField(){const A=djAct().slice().sort((a,b)=>String(a.tag).localeCompare(String(b.tag))),sel=new Set((R.edit&&R.edit.djurIds)||[]);for(const i of sel){const x=S.djur.find(a=>a.id===i);if(x&&!A.includes(x))A.push(x)}
  return (A.length?`<fieldset class="f msk"><legend>Djur</legend>${A.length>8?`<input type="search" id="djq" placeholder="Sök nummer, namn eller grupp" aria-label="Sök djur" style="margin-bottom:6px">`:""}<div class="skg" id="djl">${A.map(a=>`<label data-s="${esc([a.tag,a.name,gNm(a.grupp)].join(" ").toLowerCase())}"><input type="checkbox" name="djid" value="${esc(a.id)}"${sel.has(a.id)?" checked":""}><span><b>${esc(djShort(a))}</b>${a.grupp?` <small>${esc(gNm(a.grupp))}</small>`:""}</span></label>`).join("")}</div></fieldset>`:"")+`<label class="f">${A.length?"Annat djur eller grupp":"Djur, nummer eller grupp"}<input name="animal"></label>`}
const gNm=id=>(S.grupper.find(g=>g.id===id)||{}).name||"";
let R={type:null,preset:{}};
function balInit(b,init){const f=b.querySelector("#regForm"),box=b.querySelector("#balbox");if(!f||!box)return;const vals={...init};
  const kg=f.elements.balkg;if(kg){kg.setAttribute("inputmode","decimal");if(!kg.value){const last=sortDate(S.events.filter(x=>x.type==="skord"&&x.balkg))[0];if(last)kg.value=last.balkg}}
  const tp=f.elements.tspct;if(tp){tp.setAttribute("inputmode","decimal");tp.placeholder="Från foderanalysen";if(!tp.value){const last=sortDate(S.events.filter(x=>x.type==="skord"&&x.tspct))[0];if(last)tp.value=last.tspct}}
  const nf=v=>v.toLocaleString("sv-SE",{maximumFractionDigits:1});
  const yi=f.elements.yield;
  const calc=()=>{const k=num(kg&&kg.value),P=num(tp&&tp.value);const q=P&&P>0&&P<=100?P/100:null;let T=0,H=0,N=0;for(const i of box.querySelectorAll("input[data-bal]")){const n=num(i.value);const fl=S.fields.find(z=>z.id===i.dataset.bal);const o=i.closest(".balrow").querySelector("small");if(n&&fl){N+=n;H+=fl.ha;if(k){const t=n*k/1000;T+=t;o.textContent=q?nf(t*q/fl.ha)+" ton ts per ha":nf(t/fl.ha)+" ton per ha (färsk)"}else o.textContent=""}else if(o)o.textContent=""}
    const sm=box.querySelector(".balsum");if(sm)sm.textContent=N?(N+" balar"+(k?" · "+nf(T)+" ton färsk"+(q?" · "+nf(T*q)+" ton ts · snitt "+nf(T*q/H)+" ton ts per ha":" · fyll i TS-halt för ts"):" · fyll i vikt per bal")):"";
    if(N&&k&&H&&yi){yi.value=(Math.round((q?T*q:T)/H*100)/100).toString().replace(".",",");yi.readOnly=true;yi.closest("label").firstChild.textContent=q?"Skörd, ton ts per hektar":"Skörd, ton per hektar (färsk)"}else if(yi){yi.readOnly=false;yi.closest("label").firstChild.textContent="Skörd, ton per hektar"}};
  const draw=()=>{for(const i of box.querySelectorAll("input[data-bal]"))vals[i.dataset.bal]=i.value;const ids=[...f.querySelectorAll('input[name="skiften"]:checked')].map(i=>i.value);
    box.innerHTML=ids.length?`<div class="grp" style="margin:4px 0">Antal balar per skifte</div>${ids.map(id=>{const fl=S.fields.find(z=>z.id===id);return `<label class="balrow"><span><b>${esc(id)}</b> ${fl?esc(ha(fl.ha)):""}<small></small></span><input type="number" inputmode="numeric" min="0" step="1" data-bal="${esc(id)}" name="bal_${esc(id)}" value="${esc(vals[id]==null?"":String(vals[id]))}" placeholder="Balar"></label>`}).join("")}<p class="small balsum" style="margin:6px 0 0"></p>`:"";calc()};
  f.addEventListener("change",e=>{if(e.target.name==="skiften")draw()});f.addEventListener("input",e=>{if(e.target.dataset.bal!==undefined||e.target.name==="balkg"||e.target.name==="tspct")calc()});draw()}
function openReg(preset,extra,edit){R={type:preset||null,preset:extra||{},edit:edit||null};drawReg();const d=$("#dlg");if(!d.open)d.showModal()}
function drawReg(){
  const b=$("#dlgBody");
  if(!R.type){
    const g=["Djur","Fält","Skog","Gården"].filter(grpOn);if(!g.includes(S.qg))S.qg=g[0];
    const quick=[["pick","underlag","Underlag eller dokument"],...(modOn("tid")?[["go","tid","Arbetstid"]]:[]),...(modOn("temp")?[["go","temp","Temperatur"]]:[]),...(modOn("djur")?[["go","djur","Betesflytt"]]:[])];
    b.innerHTML=`<div class="dh"><h2>Vad vill du registrera?</h2><button class="x" type="button" data-close="" aria-label="Stäng">×</button></div><div class="types">${quick.map(q=>q[0]==="pick"?`<button type="button" data-pick="${q[1]}">${q[2]}</button>`:`<button type="button" data-go="${q[1]}">${q[2]}</button>`).join("")}</div><div class="grp" style="margin:18px 0 8px">Händelse i dagboken</div>${g.length>1?`<div class="chips" style="margin-bottom:10px">${g.map(x=>`<button type="button" data-qg="${x}" aria-pressed="${S.qg===x}">${x}</button>`).join("")}</div>`:""}<div class="types">${TYPES.filter(t=>t[0]===S.qg&&typeOn(t)).map(t=>`<button type="button" data-pick="${t[1]}">${t[2]}</button>`).join("")}</div>`;
    return;
  }
  if(R.type==="verks"){
    const v=VV(),st=S.settings;
    b.innerHTML=`<div class="dh"><h2>Verksamhet</h2><button class="x" type="button" data-close="" aria-label="Stäng">×</button></div><form id="verksForm" class="stack" style="gap:12px">
<label class="f">Beskriv verksamheten med egna ord<textarea name="text" rows="3" placeholder="Till exempel: dikor på djupströbädd, vall och havre, säljer kött via styckeri">${esc(v.text||"")}</textarea></label>
${sample?`<div class="acts" style="margin:0"><button class="btn sm" type="button" id="tolka">Tolka texten och fyll i</button><span class="small" id="tolkaMsg"></span></div>`:""}
<div><div class="grp">Det här bedrivs</div>${VOPT.map(o=>`<label class="vchk"><input type="checkbox" name="${o[0]}"${v[o[0]]?" checked":""}><span><b>${o[1]}</b><small>${o[2]}</small></span></label>`).join("")}</div>
<div><div class="grp">Livsmedel och miljö</div>${VOPT2.map(o=>`<label class="vchk"><input type="checkbox" name="${o[0]}"${v[o[0]]?" checked":""}><span><b>${o[1]}</b><small>${o[2]}</small></span></label>`).join("")}</div>
<div><div class="grp">Djur</div>${DJUR.map(d=>`<label class="vchk"><input type="checkbox" name="djur" value="${d[0]}"${(v.djur||[]).includes(d[0])?" checked":""}><span><b>${d[1]}</b></span></label>`).join("")}</div>
<div class="two"><label class="f">Djurenheter (ungefär)<input name="de" inputmode="decimal" value="${esc(v.de||"")}" placeholder="Till exempel 35"></label><label class="f">Åkermark enligt SAM<input value="${esc(ha(akerHa()))}" disabled></label></div>
<p class="small" style="margin:0">Datum för kommande kontroller anger du per myndighet under Tillsyn.</p>
<div class="acts"><button class="btn pri" type="submit">Spara</button></div></form>`;
    $("#verksForm").addEventListener("submit",ev=>{ev.preventDefault();const fd=new FormData(ev.target);
      const nv={text:String(fd.get("text")||"").trim(),djur:fd.getAll("djur"),de:String(fd.get("de")||"").trim()};for(const o of [...VOPT,...VOPT2])nv[o[0]]=fd.get(o[0])==="on";nv.v2=true;
      S.verks=nv;S.verksLoaded=true;$("#dlg").close();render();saved(write(()=>db.doc("meta/verks").set(nv)),"Verksamheten är sparad")});
    return;
  }
  if(R.type==="myn"){const m=MYN.find(x=>x[0]===R.preset.k),c=mynCfg(m[0]);
    b.innerHTML=`<div class="dh"><h2>${esc(m[1])}</h2><button class="x" type="button" data-close="" aria-label="Stäng">×</button></div><form id="mynForm" class="stack" style="gap:12px">
<label class="f">Nästa kontroll, datum och tid<input type="datetime-local" name="next" value="${esc((c.next||"").slice(0,16))}"></label>
<label class="f">Kontrollant eller handläggare<input name="who" value="${esc(c.who)}" placeholder="Namn"></label>
<label class="f">Kontaktuppgifter och anteckning<textarea name="note" rows="3">${esc(c.note)}</textarea></label>
<p class="small" style="margin:0">Genomförda kontroller registrerar du som Kontrollbesök, med protokollet som bilaga. Senaste kontrollen visas då automatiskt.</p>
<div class="acts"><button class="btn pri" type="submit">Spara</button><button class="btn" type="button" data-reg="" data-preset="kontroll" data-mynp="${esc(m[4])}">Registrera kontrollbesök</button></div></form>`;
    $("#mynForm").addEventListener("submit",ev=>{ev.preventDefault();const fd=new FormData(ev.target);const nx=String(fd.get("next")||""),who=String(fd.get("who")||"").trim(),note=String(fd.get("note")||"").trim();
      const myn={...(S.settings.myn||{})};myn[m[0]]={...(myn[m[0]]||{}),next:nx,who,note};const up={myn};if(m[0]==="K"){up.nextRevision=nx;up.auditor=who}
      S.settings={...S.settings,...up};$("#dlg").close();render();saved(write(()=>db.doc("meta/settings").update(up)),"Sparat")});
    return}
  let h=`<div class="dh"><h2>${R.type==="underlag"?(R.edit?"Ändra underlag":"Nytt underlag"):R.type==="anm"?"Ny anmärkning":(R.edit?"Ändra ":"")+esc(TY[R.type][2])}</h2><button class="x" type="button" data-close="" aria-label="Stäng">×</button></div><form id="regForm" class="stack" style="gap:12px">`;
  if(R.type==="anm"){
    h+=`<label class="f">Vad gäller det<input name="title" required placeholder="Till exempel behandlingsjournal saknar karenstid"></label><div class="two"><label class="f">Källa<select name="source">${Object.entries(SRC).map(([k,v])=>`<option value="${k}"${R.preset.src===k?" selected":""}>${v}</option>`).join("")}</select></label><label class="f">Regel (valfri)<input name="rule" placeholder="5.1.4.2"></label></div><div class="two"><label class="f">Datum<input type="date" name="date" value="${today()}" required></label><label class="f">Åtgärdas senast<input type="date" name="deadline"></label></div><label class="f">Beskrivning<textarea name="detail" rows="3"></textarea></label>`;
  }else if(R.type==="underlag"){
    h+=`${assets&&!R.edit?`<label class="f">Bilder eller pdf<input type="file" name="file" accept="image/*,application/pdf" multiple></label>`:""}<label class="f">Rubrik<input name="title" placeholder="Till exempel faktura för halm"></label><div class="two"><label class="f">Datum<input type="date" name="date" value="${today()}" required></label><label class="f">Mapp i pärmen<select name="cp">${R.preset.cp?"":`<option value="">Automatiskt efter rubrik och fil</option>`}${cpOpts(R.preset.cp||"")}</select></label></div><p class="small cphint" id="cphint"></p><details class="more"${R.edit&&(R.edit.until||R.edit.perm||R.edit.note||R.edit.url)?" open":""}><summary>Giltighetstid, länk och anteckning</summary><div class="stack" style="gap:12px"><label class="f">Gäller till<input type="date" name="until"></label><label class="chk"><input type="checkbox" name="perm"> Gäller tills vidare, till exempel tillstånd och beslut</label><label class="f">Länk till filen<input name="url" placeholder="https://…"></label><label class="f">Anteckning<input name="note"></label></div></details><p class="ywarn" id="ywarn" hidden></p>`;
  }else{
    const fl=TY[R.type][4];const ess=ESS[R.type]||fl;
    const one=k=>{const [lab,kind]=F[k];
      if(kind==="date")return `<label class="f">${lab}<input type="date" name="${k}" ${k==="date"?`value="${S.year===new Date().getFullYear()?today():""}" required`:""}></label>`;
      if(kind==="skifte")return `<label class="f">${lab}<select name="skifte" required><option value="">Välj skifte</option>${S.fields.filter(f=>CAT(f)!=="ovr").map(f=>`<option value="${esc(f.id)}"${R.preset.sk===f.id?" selected":""}>${esc(f.id)} · ${esc(f.crop)} · ${ha(f.ha)}</option>`).join("")}</select></label>`;
      if(kind==="multi"){const pre=R.preset.sk;return `<fieldset class="f msk"><legend>${lab}</legend>${S.fields.some(isAker)?"":`<p class="small" style="margin:0 0 6px">Du har inga skiften inlagda. Spara ändå och beskriv var i anteckningen, eller <button class="link" type="button" data-go="vaxt">lägg in skiften först</button>.</p>`}${FCN.filter(c=>["spann","vall","aker"].includes(c[0])&&S.fields.some(f=>FCAT(f)===c[0])).map(([k,n])=>`<div class="grp" style="margin:4px 0">${n}</div><div class="skg">${S.fields.filter(f=>FCAT(f)===k).map(f=>`<label><input type="checkbox" name="skiften" value="${esc(f.id)}"${pre===f.id?" checked":""}><span><b>${esc(f.id)}</b> ${esc(String(f.crop||"").split(",")[0])}</span></label>`).join("")}</div>`).join("")}</fieldset>`}
      if(kind==="season")return `<label class="f">${lab}<select name="season"><option value="">Automatiskt efter datum</option>${[...new Set([new Date().getFullYear()+1,...YEARS()])].sort((a,b)=>b-a).map(y=>`<option>${y}</option>`).join("")}</select></label>`;
      if(kind==="animal")return animalField();
      if(k==="crop")return `<label class="f">${lab}<input name="crop" list="cropR"></label><datalist id="cropR">${cropList().map(c=>`<option value="${esc(c)}">`).join("")}</datalist>`;
      if(kind.startsWith("sel:"))return `<label class="f">${lab}<select name="${k}"${k==="myn"?" required":""}><option value="">Välj</option>${kind.slice(4).split("|").map(o=>`<option${R.preset[k]===o?" selected":""}>${esc(o)}</option>`).join("")}</select></label>`;
      if(kind==="buy")return `<label class="f">${lab}<select name="buy">${BUY.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join("")}</select></label>`;
      return `<label class="f">${lab}<input name="${k}"${k==="text"?' placeholder="Valfritt"':""}></label>`};
    const layout=L=>{let o="",pair=[];for(const k of L){if(["text","skiften","animal"].includes(k)){if(pair.length){o+=`<div class="two">${pair.join("")}</div>`;pair=[]}o+=one(k);if(k==="skiften"&&R.type==="skord")o+=`<div id="balbox"></div>`}else{pair.push(one(k));if(pair.length===2){o+=`<div class="two">${pair.join("")}</div>`;pair=[]}}}return o+(pair.length?`<div class="two">${pair.join("")}</div>`:"")};
    const extra=fl.filter(k=>!ess.includes(k)&&k!=="text"),op=R.edit&&extra.some(k=>R.edit[k]);
    h+=layout(fl.filter(k=>ess.includes(k)&&k!=="text"));if(extra.length)h+=`<details class="more"${op?" open":""}><summary>Fler uppgifter</summary><div class="stack" style="gap:12px">${layout(extra)}</div></details>`;if(fl.includes("text"))h+=one("text");
    if(["slakt","dott"].includes(R.type)&&djAct().length&&!R.edit)h+=`<label class="chk"><input type="checkbox" name="utg" checked> Markera valda djur som utgångna i djurlistan</label>`;
    h+=`<p class="ywarn" id="kwarn" role="alert" hidden></p>`;
  }
  if(assets&&R.type!=="anm"&&(R.type!=="underlag"||R.edit)){const ef=(R.edit&&Array.isArray(R.edit.files))?R.edit.files:[];
    if(ef.length)h+=`<div class="f"><span>Bifogat</span>${ef.map(f=>`<label class="chk"><input type="checkbox" name="keepf" value="${esc(f.id)}" checked> ${esc(f.name||"fil")}</label>`).join("")}<small>Bocka ur det som ska tas bort.</small></div>`;
    h+=`<label class="f">Bifoga bild eller pdf<input type="file" name="file" accept="image/*,application/pdf" multiple></label>`}
  h+=`<div class="acts"><button class="btn pri" type="submit">Spara</button>${R.preset.locked?"":`<button class="btn" type="button" data-back="">Tillbaka</button>`}</div></form>`;
  b.innerHTML=h;b.scrollTop=0;
  if(R.edit){const e=R.edit,f=b.querySelector("#regForm");
    for(const el of f.elements){if(!el.name||el.name==="djid"||el.name==="keepf"||el.type==="file")continue;
      if(el.type==="checkbox"&&el.name!=="skiften"){el.checked=!!e[el.name];continue}
      if(el.name==="animal"){el.value=e.animalExtra!==undefined?e.animalExtra:(e.djurIds?"":e.animal||"");continue}
      if(el.name==="myn"){const v=e.mynk?(MYN.find(m=>m[0]===e.mynk)||[])[4]:e.myn;if(v&&![...el.options].some(o=>o.value===v)){const k=mynKey(v),m=MYN.find(x=>x[0]===k);el.value=m?m[4]:""}else el.value=v||"";continue}
      if(el.tagName==="SELECT"&&e[el.name]&&![...el.options].some(o=>o.value===String(e[el.name])))el.add(new Option(e[el.name],e[el.name]));
      if(el.name==="skiften"){el.checked=(e.skiften||[e.skifte]).includes(el.value);continue}
      if(el.name==="buy"){if(e.cp)el.value=e.cp;continue}
      if(e[el.name]!==undefined&&e[el.name]!==null)el.value=e[el.name];}
    if(R.type==="skord")balInit(b,e.bales||{});
    return}
  if(R.type==="skord")balInit(b,{});
  if(R.type==="underlag"){const hf=b.querySelector("#regForm"),hn=b.querySelector("#cphint");if(hf&&hn&&!R.preset.cp){const hu=()=>{if(hf.elements.cp.value){hn.textContent="";return}const fe=hf.querySelector("input[type=file]"),fl=fe&&fe.files?Array.from(fe.files).map(f=>f.name):[];const t=[hf.elements.title.value,hf.elements.note.value,...fl].join(" ").trim();if(!t){hn.textContent="";return}const c=autoCp(t),sh=(DLINK[c]||[]).filter(x=>CPN[x]&&rel(x));{const u=pmUsers(pmSub(c));hn.textContent="Hamnar i "+pmFolderName(c)+": "+pmSub(c)[2]+(u.length?". Används av "+u.join(" och "):"")}};hf.addEventListener("input",hu);hf.addEventListener("change",hu)}}
  if(R.type==="underlag"){const di=b.querySelector('input[name="date"]'),w=b.querySelector("#ywarn");const upd=()=>{const y=+String(di.value).slice(0,4);R.yok=false;if(y&&y!==S.year){w.hidden=false;w.textContent=`Datumet ligger i ${y}, men du tittar på ${S.year}. Underlaget sparas under ${y}.`}else w.hidden=true};di.addEventListener("input",upd);upd()}
  const dq=b.querySelector("#djq");if(dq)dq.addEventListener("input",()=>{const q=dq.value.trim().toLowerCase();for(const l of b.querySelectorAll("#djl label"))l.classList.toggle("hide",!!q&&!l.dataset.s.includes(q)&&!l.querySelector("input").checked)});
}
document.addEventListener("submit",e=>{if(e.target.id!=="mailForm")return;e.preventDefault();const f=e.target;S.mq={q:f.elements.q.value.trim(),a:f.elements.a.value,b:f.elements.b.value,acct:f.elements.acct.value};fetchMail()});
$("#dlg").addEventListener("submit",e=>{
  if(e.target.id!=="regForm")return;
  e.preventDefault();const type=R.type,edit=R.edit;if(!db){flash("Lagringen är inte tillgänglig i den här vyn.");return}
  const fdata=new FormData(e.target);const fd2=Object.fromEntries(fdata.entries());const sks=fdata.getAll("skiften");
  if(TY[R.type]&&TY[R.type][4].includes("skiften")&&!sks.length&&S.fields.some(isAker)){toast("Välj minst ett skifte");return}
  if(R.type==="anm"){
    const a={title:fd2.title.trim(),source:fd2.source,rule:(fd2.rule||"").trim(),date:fd2.date,deadline:fd2.deadline||"",detail:(fd2.detail||"").trim(),status:"open",created:Date.now()};
    $("#dlg").close();saved(write(()=>db.collection("anm").add(a)),"Anmärkningen är sparad");return;
  }else if(R.type==="underlag"){
    const yy=+String(fd2.date).slice(0,4);if(yy&&yy!==S.year&&!R.yok){R.yok=true;const w=$("#ywarn");if(w){w.hidden=false;w.textContent=`Datumet ligger i ${yy}, men du tittar på ${S.year}. Tryck Spara igen för att spara under ${yy}, eller ändra datumet.`;w.scrollIntoView({block:"center"})}const sb=e.target.querySelector('button[type="submit"]');if(sb)sb.textContent="Spara under "+yy;return}
    const fl=fdata.getAll("file").filter(f=>f&&f.size);const u=(fd2.url||"").trim();let title=(fd2.title||"").trim();
    if(!title&&fl.length)title=fl[0].name.replace(/\.[^.]+$/,"");if(!title){toast("Skriv en rubrik eller välj en bild");return}
    if(!fd2.cp)fd2.cp=autoCp([title,fd2.note,...fl.map(f=>f.name)].join(" "));
    if(weakT(title))title=(CPN[fd2.cp]||"Underlag")+(fd2.note?", "+String(fd2.note).trim().slice(0,60):"");
    if(fd2.until&&fd2.until<fd2.date){toast("Gäller till är före datumet");return}
    const base={title,date:fd2.date,cp:fd2.cp,url:okUrl(u)?u:"",note:(fd2.note||"").trim(),until:fd2.perm?"":fd2.until||"",perm:!!fd2.perm};
    if(u&&!okUrl(u)){toast("Länken måste börja med https://");return}
    const keep=new Set(fdata.getAll("keepf")),was=(edit&&edit.files)||[],gone=was.filter(f=>!keep.has(f.id));
    $("#dlg").close();if(fl.length)toast("Laddar upp "+pl(fl.length,"fil","filer")+"…");
    saved(write(async()=>{const files=was.filter(f=>keep.has(f.id));for(const f of fl){const b=await shrink(f);const r=await assets.upload(b);files.push({id:r.id,name:f.name,type:r.contentType||b.type})}
      if(edit){await db.doc("docs/"+edit.id).update({...base,review:false,...(files.length||was.length?{files}:{})});for(const g of gone)await assets.delete(g.id)}
      else await db.collection("docs").add({...base,source:"manuell",created:Date.now(),...(files.length?{files}:{})})}),edit?"Underlaget är ändrat":"Underlaget är sparat");return;
  }else{
    const t=TY[R.type];const ev={type:R.type,date:fd2.date,cp:fd2.buy||(R.type==="kontroll"&&MYNCP[mynKey(fd2.myn)])||t[3],created:(R.edit&&R.edit.created)||Date.now()};
    for(const k of ["season","uteFrom","uteTo","animal","count","product","until","amount","crop","supplier","seed","seedEko","perha","ftype","substance","reason","yield","balkg","tspct","status","certorg","pack","myn","text"])if(fd2[k]&&String(fd2[k]).trim())ev[k]=String(fd2[k]).trim();
    if(sks.length){ev.skiften=sks;ev.skifte=sks[0]}
    if(R.type==="skord"){const kg=num(fd2.balkg),P=num(fd2.tspct),q=P&&P>0&&P<=100?P/100:null,bl={},ys={};let T=0,H=0;for(const id of sks){const n=num(fd2["bal_"+id]);if(n>0){bl[id]=n;const fl=S.fields.find(z=>z.id===id);if(kg&&fl){const t=n*kg/1000;T+=t;H+=fl.ha;ys[id]=Math.round((q?t*q:t)/fl.ha*100)/100}}}
      if(Object.keys(bl).length){ev.bales=bl;if(kg){ev.yields=ys;ev.tons=Math.round(T*100)/100;if(q){ev.tonsTs=Math.round(T*q*100)/100;ev.yieldUnit="ts"}else ev.yieldUnit="fresh";if(H)ev.yield=String(Math.round((q?T*q:T)/H*100)/100).replace(".",",")}}}
    if(type==="kontroll")ev.mynk=mynKey(fd2.myn);
    const djids=fdata.getAll("djid"),dtxt=String(fd2.animal||"").trim();if(djids.length){ev.djurIds=djids;ev.animalExtra=dtxt;ev.animal=[...djids.map(i=>S.djur.find(a=>a.id===i)).filter(Boolean).map(djShort),dtxt].filter(Boolean).join(", ")}
    if(type==="slakt"&&!e.target.dataset.kok){const k=karensFor(djids,dtxt,fd2.date);if(k.length){e.target.dataset.kok="1";const w=$("#kwarn");w.hidden=false;w.textContent="Karens pågår: "+k.map(x=>[x.animal,x.product,"till "+fdy(x.until)].filter(Boolean).join(", ")).join(". ")+". Kontrollera innan djuret slaktas. Tryck Spara ändå om uppgiften är fel eller redan utredd.";w.scrollIntoView({block:"center"});const sb=e.target.querySelector('button[type="submit"]');if(sb)sb.textContent="Spara ändå";return}}
    const keep=new Set(fdata.getAll("keepf")),was=(edit&&edit.files)||[],gone=was.filter(f=>!keep.has(f.id)),nfl=fdata.getAll("file").filter(f=>f&&f.size),utg=fd2.utg==="on"?djids:[];
    $("#dlg").close();if(nfl.length)toast("Laddar upp "+pl(nfl.length,"fil","filer")+"…");
    saved(write(async()=>{const files=was.filter(f=>keep.has(f.id));for(const f of nfl){const b=await shrink(f);const r=await assets.upload(b);files.push({id:r.id,name:f.name,type:r.contentType||b.type})}if(files.length)ev.files=files;
      if(edit){ev.edited=Date.now();await db.doc("events/"+edit.id).set(ev)}else await db.collection("events").add(ev);
      for(const g of gone)await assets.delete(g.id);for(const i of utg)await db.doc("djur/"+i).update({ut:ev.date,utSkal:t[2],grupp:""})}),edit?"Ändringen är sparad":"Sparat: "+t[2])
  }
});
