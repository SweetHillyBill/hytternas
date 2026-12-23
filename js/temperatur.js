/* Modul: Temperatur och givare. */
/* ===== Givare: automatisk temperaturloggning (utökad modul) ===== */
S.sensors=[];S.tsum=null;let sensAt=0;
const loc=iso=>{const d=new Date(iso);return new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,16)};
const tC=v=>String(Math.round(+v*10)/10).replace(".",",")+" °C";
const hasLim=u=>(u.min!==""&&u.min!=null)||(u.max!==""&&u.max!=null);
function lastOf(u){const r=S.temp.filter(x=>x.unit===u.id).sort((a,b)=>String(b.at).localeCompare(String(a.at)))[0];const sn=modOn("givare")&&S.sensors.filter(x=>x.unit_id===u.id&&x.last_seen).sort((a,b)=>String(b.last_seen).localeCompare(String(a.last_seen)))[0];if(sn){const a=loc(sn.last_seen);if(!r||a>String(r.at))return {t:+sn.last_t,at:a,ok:tOk(u,+sn.last_t),auto:true}}return r}
async function sensLoad(force){if(!modOn("givare")||!window.hgSb||!window.hgOrg)return;if(!force&&Date.now()-sensAt<15000&&S.tsumY===S.year)return;sensAt=Date.now();const Y0=S.year;S.tsumY=Y0;
  try{const [a,b]=await Promise.all([window.hgSb.from("hg_sensors").select("id,unit_id,last_seen,last_t,last_ok").eq("org_id",window.hgOrg.id),window.hgSb.rpc("hg_temp_summary",{p_org:window.hgOrg.id,p_year:+S.year})]);
    if(!a.error)S.sensors=a.data||[];if(!b.error&&b.data&&Y0===S.year)S.tsum=b.data;render()}catch(_){}}
setInterval(()=>{if(view()==="temp"&&document.visibilityState==="visible")sensLoad()},60000);
function sensCard(){const U=S.tunits,T=S.tsum||{days:[],bad:[]},nm=id=>(U.find(u=>u.id===id)||{}).name||"Borttagen enhet";
  let h=`<div class="card" style="margin-bottom:14px"><div class="h3">Givare<span class="small" style="font-weight:500">Loggar utan att du gör något</span></div><ul class="lst">${U.map(u=>{const ss=S.sensors.filter(x=>x.unit_id===u.id);
    if(!ss.length)return `<li><span class="m"><b>${esc(u.name)}</b><small>Ingen givare kopplad</small></span><button class="btn sm" type="button" data-sens="${esc(u.id)}">Koppla givare</button></li>`;
    return ss.map(x=>{const old=x.last_seen&&Date.now()-new Date(x.last_seen)>864e5;return `<li><span class="m"><b>${esc(u.name)}</b><small${old?' style="color:var(--acc)"':""}>${x.last_seen?`Senast ${fd(loc(x.last_seen).slice(0,10))} ${loc(x.last_seen).slice(11,16)}, ${tC(x.last_t)}${old?". Ingen signal på över ett dygn":""}`:"Kopplad, väntar på första avläsningen"}</small></span><button class="x" type="button" data-sensdel="${esc(x.id)}" aria-label="Koppla bort givaren">×</button></li>`}).join("")}).join("")}</ul>`;
  if((T.bad||[]).length)h+=`<div class="grp">Avvikelser från givare</div><ul class="lst">${T.bad.slice(0,8).map((x,i)=>`<li><span class="d">${fd(loc(x.at).slice(0,10))}</span><span class="m"><b>${tC(x.t)} ${esc(nm(x.unit))}</b><small>${loc(x.at).slice(11,16)}</small></span><button class="btn sm" type="button" data-sensnote="${i}">Notera åtgärd</button></li>`).join("")}</ul>`;
  if((T.days||[]).length)h+=`<div class="grp">Senaste 14 dagarna</div><ul class="lst">${T.days.slice(0,S.sensAll?999:8).map(x=>`<li><span class="d">${fd(x.day)}</span><span class="m"><b>${esc(nm(x.unit))}</b><small>${x.n} avläsningar · lägst ${tC(x.min)} · högst ${tC(x.max)}${x.bad?` · ${x.bad} utanför gränsvärdet`:""}</small></span></li>`).join("")}</ul>${T.days.length>8&&!S.sensAll?`<button class="link" type="button" data-sensall="">Visa alla</button>`:""}`;
  return h+`</div>`}
async function sensDlg(uid){const u=S.tunits.find(x=>x.id===uid);if(!u||!window.hgSb)return;const b=$("#dlgBody"),d=$("#dlg");
  const raw=crypto.getRandomValues(new Uint8Array(24)),key=btoa(String.fromCharCode(...raw)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
  const hb=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(key)),hash=[...new Uint8Array(hb)].map(x=>x.toString(16).padStart(2,"0")).join("");
  const r=await window.hgSb.from("hg_sensors").insert({org_id:window.hgOrg.id,unit_id:uid,key_hash:hash});
  if(r.error){toast("Kunde inte koppla givaren: "+r.error.message);return}
  const url=(window.hgSb.supabaseUrl||"https://npdstplyajciefkiahct.supabase.co")+"/functions/v1/hg-temp?k="+key+"&t=$"+"{ev.tC}";
  b.innerHTML=`<div class="dh"><h2>Koppla givare till ${esc(u.name)}</h2><button class="x" type="button" data-close="" aria-label="Stäng">×</button></div><div class="stack" style="gap:12px">
  <p style="margin:0">Givaren skickar temperaturen till den här adressen. <b>Adressen visas bara nu</b>, så kopiera den innan du stänger. Den som har adressen kan skicka in temperaturer för just den här enheten, inget annat.</p>
  <label class="f">Adress<textarea id="sensUrl" rows="4" readonly style="font-size:13px;word-break:break-all">${esc(url)}</textarea></label>
  <div class="acts" style="margin:0"><button class="btn pri" type="button" id="sensCopy">Kopiera adressen</button></div>
  <div><div class="grp">Shelly med temperaturgivare</div><p class="small" style="margin:0">Öppna enheten i Shelly appen eller i enhetens egen webbsida. Välj Actions, lägg till en action för händelsen Temperature change med villkoret Any, och klistra in adressen. Har enheten flera givare väljer du den som sitter i ${esc(u.name)}.</p></div>
  <div><div class="grp">Andra givare och system</div><p class="small" style="margin:0">Allt som kan anropa en webbadress fungerar. Byt ut <code>$${"{"}ev.tC}</code> sist i adressen mot temperaturen, till exempel 3.5.</p></div>
  <p class="small" style="margin:0">Appen sparar högst en avläsning var tionde minut per givare, och alltid direkt när temperaturen passerar gränsvärdet.</p></div>`;
  if(!d.open)d.showModal();
  $("#sensCopy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(url);toast("Adressen är kopierad")}catch(_){$("#sensUrl").select();toast("Markera och kopiera adressen")}});
  sensLoad(true)}
async function tempExport(){try{const Y=+S.year,nm=id=>(S.tunits.find(u=>u.id===id)||{}).name||id,rows=[];
  for(const r of S.temp.filter(r=>String(r.at).startsWith(String(Y))))rows.push([String(r.at).replace("T"," "),nm(r.unit),String(r.t).replace(".",","),r.ok===false?"Nej":r.ok===null?"Ej bedömd":"Ja","Manuell",r.by||"",r.note||""]);
  if(modOn("givare")&&window.hgSb)for(let i=0;i<80;i++){const q=await window.hgSb.from("hg_readings").select("unit_id,t,at,ok").eq("org_id",window.hgOrg.id).gte("at",new Date(Y,0,1).toISOString()).lt("at",new Date(Y+1,0,1).toISOString()).order("at").range(i*1000,i*1000+999);if(q.error)throw q.error;for(const r of q.data)rows.push([loc(r.at).replace("T"," "),nm(r.unit_id),String(r.t).replace(".",","),r.ok?"Ja":"Nej","Givare","",""]);if(q.data.length<1000)break}
  if(!rows.length){toast("Det finns inga avläsningar "+Y);return}
  rows.sort((a,b)=>a[0].localeCompare(b[0]));rows.unshift(["Tid","Enhet","Temperatur","Inom gränsvärde","Källa","Signatur","Åtgärd"]);
  const csv="﻿"+rows.map(r=>r.map(x=>`"${String(x).replace(/"/g,'""')}"`).join(";")).join("\r\n");await dl.save({filename:"temperaturlogg-"+Y+".csv",data:new Blob([csv],{type:"text/csv"})})}catch(e){toast("Kunde inte exportera: "+((e&&e.message)||e))}}
/* ===== Temperatur ===== */
/* true inom gränsen, false utanför, null när gränsvärde saknas */
const tOk=(u,t)=>!hasLim(u)?null:!(u.min!==""&&u.min!=null&&t<+u.min)&&!(u.max!==""&&u.max!=null&&t>+u.max);
function tempSum(){const Y=String(S.year),L=S.temp.filter(r=>String(r.at).startsWith(Y)),a=(modOn("givare")&&S.tsum&&S.tsum.year)||{n:0,bad:0};if(!L.length&&!a.n)return "";const bad=L.filter(r=>r.ok===false).length;return `Temperaturlogg ${Y}: ${L.length} manuella avläsningar${a.n?` och ${a.n} från givare`:""}, ${pl(bad+(a.bad||0),"avvikelse","avvikelser")}.`}
function rTemp(){
  {const a=document.activeElement;if(a&&a.closest&&a.closest("#tempForm")&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))return}
  sensLoad();
  const U=S.tunits,now=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,16);
  let h=`<div class="vh"><div><h1>Temperatur</h1><p>Kyl och frys. Avläsningarna räknas som underlag för livsmedelskontrollens punkt om temperatur.</p></div><button class="btn" type="button" data-tunit="">+ Kyl eller frys</button></div>`;
  if(!U.length){$("#v-temp").innerHTML=h+`<div class="card"><p class="empty" style="margin:0">Lägg först till dina kylar och frysar med gränsvärden.</p><button class="btn pri" type="button" data-tunit="">+ Kyl eller frys</button></div>`;return}
  h+=`<div class="tiles" style="margin-bottom:14px">${U.map(u=>{const r=lastOf(u);return `<div class="tile${r&&r.ok===false?" bad":""}"><b>${r?(String(r.t).replace(".",","))+" °C":"Ingen avläsning"}</b><span>${esc(u.name)}${r&&r.auto?" · givare":""}${r?" · "+fd(String(r.at).slice(0,10))+" "+String(r.at).slice(11,16):""}</span><small>${hasLim(u)?"":`<b class="late" style="font-size:13px">Gränsvärde saknas</b> `}${u.min!==""&&u.min!=null?"min "+u.min+" ":""}${u.max!==""&&u.max!=null?"max "+u.max:""} <button class="link" type="button" data-tunit="${esc(u.id)}">Ändra</button></small></div>`}).join("")}</div>`;
  h+=`<form id="tempForm" class="card stack" style="gap:10px;margin-bottom:14px"><div class="h3">Ny avläsning</div>
    <div class="two"><label class="f">Enhet<select name="unit">${U.map(u=>`<option value="${esc(u.id)}">${esc(u.name)}</option>`).join("")}</select></label><label class="f">Temperatur, °C<input name="t" inputmode="decimal" required placeholder="Till exempel 3,5"></label></div>
    <div class="two"><label class="f">Tid<input type="datetime-local" name="at" value="${now}" required></label><label class="f">Signatur<input name="by" value="${esc(S.tidMe||"")}"></label></div>
    <label class="f">Åtgärd om avvikelse<input name="note" placeholder="Till exempel flyttade varorna, ringde kylservice"></label>
    <div class="acts"><button class="btn pri" type="submit">Spara</button></div></form>`;
  if(modOn("givare"))h+=sensCard();
  const L=S.temp.filter(r=>String(r.at).startsWith(String(S.year))).sort((a,b)=>String(b.at).localeCompare(String(a.at)));
  h+=`<div class="card"><div class="h3">Logg ${S.year}<button class="link" type="button" data-tempexp="">Exportera</button></div><p class="small" style="margin:0 0 6px">${L.filter(r=>r.ok===false).length} avvikelser bland de manuella avläsningarna</p>${L.length?`<ul class="lst">${L.slice(0,40).map(r=>{const u=U.find(x=>x.id===r.unit);return `<li><span class="d">${fd(String(r.at).slice(0,10))}</span><span class="m"><b>${String(r.t).replace(".",",")} °C ${esc(u?u.name:"")}</b><small>${esc([String(r.at).slice(11,16),r.by,r.ok===false?"AVVIKELSE":r.ok===null?"gränsvärde saknades":"",r.note].filter(Boolean).join(" · "))}</small></span><button class="link" type="button" data-edtemp="${esc(r.id)}">Ändra</button><button class="x" type="button" data-deltemp="${esc(r.id)}" aria-label="Ta bort">×</button></li>`}).join("")}</ul>`:`<p class="empty">Inga avläsningar än.</p>`}</div><div style="height:90px"></div>`;
  $("#v-temp").innerHTML=h;
}
document.addEventListener("submit",e=>{if(e.target.id!=="tempForm")return;e.preventDefault();const f=new FormData(e.target);const t=num(String(f.get("t")||"").replace(/^−/,"-"));const raw=String(f.get("t")||"").trim();const neg=/^[-−]/.test(raw);const v=t==null?null:(neg?-Math.abs(t):t);
  if(v==null){toast("Ange temperaturen");return}const u=S.tunits.find(x=>x.id===f.get("unit"));const ok=u?tOk(u,v):null;const note=String(f.get("note")||"").trim();
  if(ok===false&&!note&&!e.target.dataset.warned){e.target.dataset.warned="1";toast("Utanför gränsvärdet. Skriv vilken åtgärd du gjorde och spara igen");return}
  const r={unit:String(f.get("unit")),t:v,at:String(f.get("at")),by:String(f.get("by")||"").trim(),note,ok,created:Date.now()};S.tidMe=r.by||S.tidMe;
  if(document.activeElement)document.activeElement.blur();delete e.target.dataset.warned;delete e.target.dataset.dirty;e.target.reset();saved(write(()=>db.collection("temp").add(r)),ok===false?"Avvikelsen är sparad":ok===null?"Sparad, men enheten saknar gränsvärde":"Avläsningen är sparad")});
function tunitDlg(id){const u=S.tunits.find(x=>x.id===id)||{id:"",name:"",kind:"kyl",min:"",max:""};const b=$("#dlgBody");
  b.innerHTML=`<div class="dh"><h2>${u.id?"Ändra":"Ny"} kyl eller frys</h2><button class="x" type="button" data-close="" aria-label="Stäng">×</button></div><form id="tuForm" class="stack" style="gap:12px">
  <label class="f">Namn<input name="name" required value="${esc(u.name)}" placeholder="Till exempel Kylrum 1"></label>
  <label class="f">Typ<select name="kind"><option value="kyl"${u.kind==="kyl"?" selected":""}>Kyl</option><option value="frys"${u.kind==="frys"?" selected":""}>Frys</option></select></label>
  <div class="two"><label class="f">Lägsta, °C<input name="min" inputmode="decimal" value="${esc(u.min)}" placeholder="Till exempel 0"></label><label class="f">Högsta, °C<input name="max" inputmode="decimal" value="${esc(u.max)}" placeholder="Kyl t.ex. 7, frys −18"></label></div>
  <p class="small" style="margin:0">Ange minst ett gränsvärde, annars kan appen inte varna. Färskt kött högst +7 °C och fryst kött −18 °C eller kallare. Följ annars det som står på varorna.</p>
  <div class="acts"><button class="btn pri" type="submit">Spara</button>${u.id?`<button class="btn" type="button" data-tudel="${esc(u.id)}">Ta bort</button>`:""}</div></form>`;
  const d=$("#dlg");if(!d.open)d.showModal();
  $("#tuForm").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.target);const pn=x=>{const s=String(x||"").trim();if(!s)return "";const n=num(s);return n==null?"":(/^[-−]/.test(s)?-Math.abs(n):n)};
    const nu={id:u.id||Date.now().toString(36),name:String(f.get("name")).trim(),kind:String(f.get("kind")),min:pn(f.get("min")),max:pn(f.get("max"))};
    if(!hasLim(nu)){toast("Ange minst ett gränsvärde");return}if(nu.min!==""&&nu.max!==""&&nu.min>nu.max){toast("Lägsta kan inte vara högre än högsta");return}
    const items=[...S.tunits.filter(x=>x.id!==nu.id),nu];S.tunits=items;d.close();render();saved(write(()=>db.doc("meta/tempunits").set({items})),"Sparat")})}
const signed=x=>{const s=String(x||"").trim(),n=num(s);return n==null?null:/^[-−]/.test(s)?-Math.abs(n):n};
function tempDlg(id){const r=S.temp.find(x=>x.id===id);if(!r)return;
  formDlg("Ändra avläsning",`<label class="f">Enhet<select name="unit">${S.tunits.map(u=>`<option value="${esc(u.id)}"${u.id===r.unit?" selected":""}>${esc(u.name)}</option>`).join("")}</select></label><div class="two"><label class="f">Temperatur, °C<input name="t" required value="${esc(String(r.t).replace(".",","))}"></label><label class="f">Tid<input type="datetime-local" name="at" required value="${esc(r.at)}"></label></div><label class="f">Signatur<input name="by" value="${esc(r.by||"")}"></label><label class="f">Åtgärd om avvikelse<input name="note" value="${esc(r.note||"")}"></label><div class="acts"><button class="btn pri" type="submit">Spara</button></div>`,(f,_,close)=>{const t=signed(f.get("t"));if(t==null){toast("Ange temperaturen");return}const u=S.tunits.find(x=>x.id===f.get("unit"));close();saved(write(()=>db.doc("temp/"+id).update({unit:String(f.get("unit")),t,at:String(f.get("at")),by:String(f.get("by")).trim(),note:String(f.get("note")).trim(),ok:u?tOk(u,t):null,edited:Date.now()})),"Avläsningen är ändrad")})}
