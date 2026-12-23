/* Modul: Tidrapport. */
/* ===== Tidrapport ===== */
const TACT=["Djurskötsel","Växtodling","Skog","Butik och försäljning","Underhåll och reparation","Administration","Evenemang"];
const isoWeek=d=>{const t=new Date(d+"T12:00:00");const day=(t.getDay()+6)%7;t.setDate(t.getDate()-day+3);const f=new Date(t.getFullYear(),0,4);return 1+Math.round(((t-f)/864e5-3+((f.getDay()+6)%7))/7)};
/* År och vecka enligt ISO, så att veckan över nyår hålls ihop */
const isoWY=d=>{const t=new Date(d+"T12:00:00"),day=(t.getDay()+6)%7;t.setDate(t.getDate()-day+3);return t.getFullYear()+"v"+String(isoWeek(d)).padStart(2,"0")};
const hrs=n=>(Math.round(n*100)/100).toLocaleString("sv-SE")+" h";
function rTid(){
  {const a=document.activeElement;if(a&&a.closest&&a.closest("#tidForm")&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))return}
  const Y=String(S.year),L=S.tid.filter(r=>String(r.date).startsWith(Y)),me=S.tidMe||"";
  const persons=[...new Set(S.tid.map(r=>r.person).filter(Boolean))],acts=[...new Set([...TACT,...S.tid.map(r=>r.act).filter(Boolean)])];
  const sum=a=>a.reduce((x,r)=>x+(+r.hours||0),0),td=today(),wk=isoWY(td),mo=td.slice(0,7);
  let h=`<div class="vh"><div><h1>Tidrapport ${Y}</h1><p>${hrs(sum(L))} totalt · denna vecka ${hrs(sum(S.tid.filter(r=>r.date&&isoWY(r.date)===wk)))} · denna månad ${hrs(sum(S.tid.filter(r=>String(r.date).startsWith(mo))))}</p></div><button class="btn" type="button" data-tidexp="">Exportera</button></div>`;
  h+=`<form id="tidForm" class="card stack" style="gap:10px;margin-bottom:14px"><div class="h3">Registrera tid</div>
    <div class="two"><label class="f">Datum<input type="date" name="date" value="${td}" required></label><label class="f">Timmar<input name="hours" inputmode="decimal" placeholder="Till exempel 2,5 eller 2:30" required></label></div>
    <div class="two"><label class="f">Person<input name="person" list="tidP" value="${esc(me)}" placeholder="Namn"></label><label class="f">Aktivitet<input name="act" list="tidA" placeholder="Välj eller skriv"></label></div>
    <label class="f">Anteckning<input name="text" placeholder="Valfritt"></label>
    <datalist id="tidP">${persons.map(x=>`<option value="${esc(x)}">`).join("")}</datalist><datalist id="tidA">${acts.map(x=>`<option value="${esc(x)}">`).join("")}</datalist>
    <div class="acts"><button class="btn pri" type="submit">Spara</button></div></form>`;
  const byA={},byP={};for(const r of L){byA[r.act||"Övrigt"]=(byA[r.act||"Övrigt"]||0)+(+r.hours||0);byP[r.person||"Okänd"]=(byP[r.person||"Okänd"]||0)+(+r.hours||0)}
  if(L.length)h+=`<div class="tiles" style="margin-bottom:14px">${Object.entries(byA).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,v])=>`<div class="tile"><b>${hrs(v)}</b><span>${esc(k)}</span></div>`).join("")}</div>`;
  if(Object.keys(byP).length>1)h+=`<div class="card" style="margin-bottom:14px"><div class="h3">Per person ${Y}</div><ul class="lst">${Object.entries(byP).map(([k,v])=>`<li><span class="m"><b>${esc(k)}</b></span><span>${hrs(v)}</span></li>`).join("")}</ul></div>`;
  h+=`<div class="card"><div class="h3">Senaste</div>${L.length?`<ul class="lst">${sortDate(L).slice(0,S.tidAll?999:30).map(r=>`<li><span class="d">${fd(r.date)}</span><span class="m"><b>${hrs(+r.hours||0)} ${esc(r.act||"")}</b><small>${esc([r.person,r.text].filter(Boolean).join(" · "))}</small></span><button class="link" type="button" data-edtid="${esc(r.id)}">Ändra</button><button class="x" type="button" data-deltid="${esc(r.id)}" aria-label="Ta bort">×</button></li>`).join("")}</ul>${L.length>30&&!S.tidAll?`<button class="link" type="button" data-tidall="">Visa alla ${L.length}</button>`:""}`:`<p class="empty">Ingen tid registrerad ${Y}.</p>`}</div><div style="height:90px"></div>`;
  $("#v-tid").innerHTML=h;
}
document.addEventListener("submit",e=>{if(e.target.id!=="tidForm")return;e.preventDefault();const f=new FormData(e.target);const n=hoursOf(f.get("hours"));if(!n||n<=0||n>24){toast("Ange timmar mellan 0 och 24");return}
  const r={date:String(f.get("date")),hours:n,person:String(f.get("person")||"").trim(),act:String(f.get("act")||"").trim(),text:String(f.get("text")||"").trim(),created:Date.now()};S.tidMe=r.person;
  if(document.activeElement)document.activeElement.blur();delete e.target.dataset.dirty;saved(write(()=>db.collection("tid").add(r)),"Tiden är sparad");e.target.reset();e.target.elements.date.value=today();e.target.elements.person.value=r.person});
async function tidExport(){const rows=[["Datum","Vecka","Person","Aktivitet","Timmar","Anteckning"],...sortDate(S.tid.filter(r=>String(r.date).startsWith(String(S.year)))).reverse().map(r=>[r.date,isoWY(r.date),r.person||"",r.act||"",String(r.hours).replace(".",","),r.text||""])];
  const csv="﻿"+rows.map(r=>r.map(x=>`"${String(x).replace(/"/g,'""')}"`).join(";")).join("\r\n");try{await dl.save({filename:"tidrapport-"+S.year+".csv",data:new Blob([csv],{type:"text/csv"})})}catch(_){}}
function tidDlg(id){const r=S.tid.find(x=>x.id===id);if(!r)return;
  formDlg("Ändra tid",`<div class="two"><label class="f">Datum<input type="date" name="date" required value="${esc(r.date)}"></label><label class="f">Timmar<input name="hours" required value="${esc(String(r.hours).replace(".",","))}"></label></div><div class="two"><label class="f">Person<input name="person" list="tidP" value="${esc(r.person||"")}"></label><label class="f">Aktivitet<input name="act" list="tidA" value="${esc(r.act||"")}"></label></div><label class="f">Anteckning<input name="text" value="${esc(r.text||"")}"></label><div class="acts"><button class="btn pri" type="submit">Spara</button></div>`,(f,_,close)=>{const n=hoursOf(f.get("hours"));if(!n||n>24){toast("Ange timmar mellan 0 och 24");return}close();saved(write(()=>db.doc("tid/"+id).update({date:String(f.get("date")),hours:n,person:String(f.get("person")).trim(),act:String(f.get("act")).trim(),text:String(f.get("text")).trim(),edited:Date.now()})),"Tiden är ändrad")})}
