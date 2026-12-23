/* Rita om, tryck, inmatning och uppstart. */
function render(){driveSoon();
  const v=view();rHead();
  document.querySelectorAll("[data-v]").forEach(a=>{if(a.dataset.v===v||(a.dataset.v===NAVP[v]&&!a.classList.contains("sub")))a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
  document.querySelectorAll("[data-mod]").forEach(a=>a.classList.toggle("hide",!modOn(a.dataset.mod)));
  if(S.orgLoaded&&(!S.org||!S.org.setupDone||S.guide)){for(const x of VIEWS)$("#v-"+x).classList.toggle("hide",x!=="oversikt");{const gl=$("#gLan");if(!$("#guideForm")||(KOM&&gl&&gl.options.length<2))rGuide()}return}
  for(const x of VIEWS)$("#v-"+x).classList.toggle("hide",x!==v);
  const a=document.activeElement,id=a&&a.id,pos=a&&a.selectionStart;
  if(a&&(a.dataset.note||a.dataset.pnote||a.dataset.anmnote))return;
  /* En uppdatering i bakgrunden får inte tömma ett halvfyllt formulär */
  const keepF=["tidForm","tempForm"].map(k=>{const f=$("#"+k);return f&&f.dataset.dirty&&!$("#v-"+v).classList.contains("hide")?[k,Object.fromEntries(new FormData(f)),f.dataset.warned]:null}).filter(Boolean);
  ({oversikt:rOversikt,garden:rGarden,dagbok:rDagbok,vaxt:rVaxt,revision:rRevision,parm:rParm,djur:rDjur,tid:rTid,temp:rTemp,mer:rMer})[v]();
  if(NAVP[v]==="garden"){const sec=$("#v-"+v);if(!sec.querySelector(".back"))sec.insertAdjacentHTML("afterbegin",`<a class="back" href="#garden">‹ Gården</a>`)}
  for(const [fid,vals,warned] of keepF){const f=$("#"+fid);if(!f)continue;for(const [k,x] of Object.entries(vals))if(f.elements[k])f.elements[k].value=x;f.dataset.dirty="1";if(warned)f.dataset.warned="1"}
  if(id&&(id==="q"||id==="fq")){const e=$("#"+id);if(e){e.focus();try{e.setSelectionRange(pos,pos)}catch(_){}}}
}
document.addEventListener("click",async e=>{
  const t=e.target.closest("button,a");if(!t)return;const d=t.dataset;
  if(d.qg0)S.qg=d.qg0;
  if(d.reg!==undefined){openReg(d.preset||null,{sk:d.sk,cp:d.cp,myn:d.mynp,src:d.src,locked:!!d.preset});return}
  if(d.ktab){S.ktab=d.ktab;render();window.scrollTo(0,0);return}
  if(d.myn!==undefined){openReg("myn",{k:d.myn,locked:true});return}
  if(d.close!==undefined){$("#dlg").close();return}
  if(d.pick){R.type=d.pick;drawReg();return}
  if(d.back!==undefined){R.type=null;drawReg();return}
  if(d.anmdone){const a=S.anm.find(x=>x.id===d.anmdone);if(a&&db){const dn=a.status!=="done";a.status=dn?"done":"open";render();saved(write(()=>db.doc("anm/"+a.id).update({status:a.status,doneDate:dn?today():""})),dn?"Bockad som åtgärdad":"Öppen igen")}return}
  if(d.anmopen){S.anmOpen=S.anmOpen===d.anmopen?null:d.anmopen;{const a=S.anm.find(x=>x.id===d.anmopen);if(a&&view()!=="revision"){S.anmF="open";S.ktab=ANMTAB[a.source]||"K";location.hash="revision"}}render();return}
  if(d.anmf){S.anmF=d.anmf;render();return}
  if(d.delanm){if(db&&confirmDel(t))write(()=>db.doc("anm/"+d.delanm).delete());return}
  if(d.editev){const ev=S.events.find(x=>x.id===d.editev);if(ev&&TY[ev.type])openReg(ev.type,{locked:true},ev);return}
  if(d.verks!==undefined){openReg("verks",{locked:true});return}
  if(d.showhid!==undefined){S.showHidden=!S.showHidden;if(S.showHidden&&view()!=="revision")location.hash="revision";else render();return}
  if(d.allev!==undefined){S.allEv=!S.allEv;render();return}
  if(d.vmode){S.vmode=d.vmode;render();return}
  if(d.mailview){const k=d.mailview;const o=k[0]==="s"?S.sugg[+k.slice(1)]:S.docs.find(x=>x.id===k.slice(1));if(o)viewMail({src:o.src||o.source,tid:o.tid,uri:o.uri,url:o.url||o.odUrl,subject:o.subject||o.title,sender:o.sender,date:o.date});return}
  if(d.view){viewFile(d.view,d.vt,d.vn);return}
  if(d.lbdl){saveBlob(d.lbdl,d.vn);return}
  if(d.fpick){S.fsel=d.fpick;render();return}
  if(d.mz){if(d.mz==="reset")S.vb=null;else zoomMap(d.mz==="in"?0.6:1.6);return}
  if(d.showlist){S.vmode="lista";S.fopen=d.showlist;S.fcat="alla";S.jonly=false;render();setTimeout(()=>{const b=document.querySelector(`[data-fopen="${CSS.escape(d.showlist)}"]`);if(b)b.scrollIntoView({block:"center"})},50);return}
  if(d.showmap){S.vmode="karta";S.fcat="alla";S.jonly=false;zoomTo(d.showmap);render();setTimeout(()=>{const m=$(".fgo")||$(".mapwrap");if(m)m.scrollIntoView({block:"start"})},0);return}
  if(d.qg){S.qg=d.qg;if($("#dlg").open&&!R.type)drawReg();else render();return}
  if(d.sec){S.secsClosed=S.secsClosed||new Set();const op=S.secs.has(d.sec)||(["L","F","M"].includes(d.sec)&&!S.secsClosed.has(d.sec));if(op){S.secs.delete(d.sec);S.secsClosed.add(d.sec)}else{S.secs.add(d.sec);S.secsClosed.delete(d.sec)};render();return}
  if(d.info){S.infos.has(d.info)?S.infos.delete(d.info):S.infos.add(d.info);render();return}
  if(d.open){S.open=S.open===d.open?null:d.open;render();return}
  if(d.fopen){S.fopen=S.fopen===d.fopen?null:d.fopen;render();return}
  if(d.goto){S.open=d.goto;S.secs.add(d.goto[0]);S.ktab=mynOfSec(d.goto[0])[0];location.hash="revision";setTimeout(()=>{const r=$("#cp-"+d.goto);if(r)r.scrollIntoView({block:"center"})},50);return}
  if(d.st){setCheck(d.id,{s:d.st});render();return}
  if(d.home!==undefined){homeDlg();return}
  if(d.pmhome!==undefined){S.pm="";S.q=""}
  if(d.go){const dg=$("#dlg");if(dg.open)dg.close();location.hash=d.go;return}
  if(d.pm!==undefined){S.pm=d.pm;S.pmEmpty=false;render();window.scrollTo(0,0);return}
  if(d.pmempty!==undefined){S.pmEmpty=!S.pmEmpty;render();return}
  if(d.pmgo){S.pm=pmSub(d.pmgo)[1];S.q="";location.hash="parm";return}
  if(d.gotab){S.ktab=d.gotab;location.hash="revision";return}
  if(d.todoall!==undefined){S.todoAll=!S.todoAll;render();return}
  if(d.docperm){saved(write(()=>db.doc("docs/"+d.docperm).update({perm:true})),"Gäller tills vidare");return}
  if(d.skifte!==undefined){skifteDlg(d.skifte);return}
  if(d.skimp!==undefined){skimpDlg();return}
  if(d.skdel){if(S.events.some(e=>onF(e,d.skdel)&&yearOf(e)===S.year)){toast("Skiftet har händelser "+S.year+" och kan inte tas bort");return}if(!confirmDel(t))return;$("#dlg").close();saved(saveFields(S.fields.filter(f=>f.id!==d.skdel)),"Skiftet är borttaget");return}
  if(d.djur!==undefined){djurDlg(d.djur);return}
  if(d.djgone!==undefined){S.djGone=!S.djGone;render();return}
  if(d.betedit){betEditDlg(d.betedit);return}
  if(d.edtid){tidDlg(d.edtid);return}
  if(d.edtemp){tempDlg(d.edtemp);return}
  if(d.reload!==undefined){location.reload();return}
  if(d.mer){S.mer=S.mer===d.mer?"":d.mer;render();return}
  if(d.minfo!==undefined){S.minfo=!S.minfo;render();return}
  if(d.dgf){S.dgf=d.dgf;render();return}
  if(d.fb!==undefined){fbDlg();return}
  if(d.exportall!==undefined){exportAll();return}
  if(d.delorg!==undefined){delOrgDlg();return}
  if(d.guide!==undefined){S.guide=true;render();rGuide();window.scrollTo(0,0);return}
  if(d.guidex!==undefined){S.guide=false;render();return}
  if(d.modt){const ms=new Set((S.org&&S.org.modules)||[]);if(ms.has(d.modt)){ms.delete(d.modt);for(const m of MODS)if(m[3]===d.modt)ms.delete(m[0])}else ms.add(d.modt);orgSave({modules:modFix([...ms])});if(d.modt==="vaxt"&&ms.has("vaxt")&&!VV().vaxt){const nv={...VV(),vaxt:true,v2:true};S.verks=nv;write(()=>db.doc("meta/verks").set(nv))}sensLoad(true);render();return}
  if(d.orgsw){if(window.hgSwitchOrg)window.hgSwitchOrg(d.orgsw);return}
  if(d.orgnew!==undefined){if(window.hgSwitchOrg)window.hgSwitchOrg("");return}
  if(d.tidexp!==undefined){tidExport();return}
  if(d.tidall!==undefined){S.tidAll=true;render();return}
  if(d.deltid){if(confirmDel(t))write(()=>db.doc("tid/"+d.deltid).delete());return}
  if(d.deltemp){if(confirmDel(t))write(()=>db.doc("temp/"+d.deltemp).delete());return}
  if(d.tunit!==undefined){tunitDlg(d.tunit);return}
  if(d.cdb!==undefined){cdbDlg();return}
  if(d.grp!==undefined){grpDlg(d.grp);return}
  if(d.bete!==undefined){beteDlg(d.bete);return}
  if(d.bmove){moveDlg(d.bmove,false);return}
  if(d.bin){moveDlg(d.bin,true);return}
  if(d.betexp!==undefined){betExport();return}
  if(d.djall!==undefined){S.djAll=!S.djAll;render();return}
  if(d.delbet){if(confirmDel(t))write(()=>db.doc("betning/"+d.delbet).delete());return}
  if(d.grpdel){if(!confirmDel(t))return;const gid=d.grpdel;$("#dlg").close();write(async()=>{for(const a of S.djur.filter(a=>a.grupp===gid))await db.doc("djur/"+a.id).update({grupp:""});await db.doc("grupper/"+gid).delete()});return}
  if(d.betedel){if(!confirmDel(t))return;if(S.betning.some(p=>p.bete===d.betedel)){toast("Betet finns i betesjournalen och kan inte tas bort");return}$("#dlg").close();write(()=>db.doc("beten/"+d.betedel).delete());return}
  if(d.sens){sensDlg(d.sens);return}
  if(d.sensdel){if(confirmDel(t)){const r=await window.hgSb.from("hg_sensors").delete().eq("id",d.sensdel);if(r.error)toast("Kunde inte koppla bort: "+r.error.message);else{toast("Givaren är bortkopplad");sensLoad(true)}}return}
  if(d.sensall!==undefined){S.sensAll=true;render();return}
  if(d.tempexp!==undefined){tempExport();return}
  if(d.sensnote!==undefined){const x=((S.tsum&&S.tsum.bad)||[])[+d.sensnote],f=$("#tempForm");if(x&&f){f.elements.unit.value=x.unit;f.elements.t.value=String(x.t).replace(".",",");f.elements.at.value=loc(x.at);f.scrollIntoView({block:"center"});f.elements.note.focus()}return}
  if(d.tudel){if(!confirmDel(t))return;const items=S.tunits.filter(x=>x.id!==d.tudel);S.tunits=items;write(()=>db.doc("meta/tempunits").set({items}));$("#dlg").close();render();return}
  if(d.editdoc){const dd=S.docs.find(x=>x.id===d.editdoc);if(dd)openReg("underlag",{cp:dd.cp,locked:true},dd);return}
  if(d.docok){if(db)saved(write(()=>db.doc("docs/"+d.docok).update({review:false})),"Godkänt");return}
  if(d.deldoc){if(!db)return;const dd=S.docs.find(x=>x.id===d.deldoc);if(!confirmDel(t))return;write(async()=>{await db.doc("docs/"+d.deldoc).delete();if(assets&&dd&&dd.files)for(const f of dd.files){try{await assets.delete(f.id)}catch(_){}}});return}
  if(d.delev){if(!db)return;const ee=S.events.find(x=>x.id===d.delev);if(!confirmDel(t))return;write(async()=>{await db.doc("events/"+d.delev).delete();if(assets&&ee&&ee.files)for(const f of ee.files){try{await assets.delete(f.id)}catch(_){}}});return}
  if(d.fcat){S.fcat=d.fcat;render();return}
  if(d.take){const sg=S.sugg[+d.take];if(sg&&sg.date&&+sg.date.slice(0,4)!==S.year&&!t.dataset.sure){t.dataset.sure="1";t.textContent="Spara under "+sg.date.slice(0,4)+"?";return}await take([+d.take]);return}
  if(d.skip){const s=S.sugg[+d.skip];S.sugg.splice(+d.skip,1);S.ignored=[...S.ignored,s.tid].slice(-3000);render();if(db)write(()=>db.doc("meta/ignored").set({ids:S.ignored}));return}
  if(t.id==="takeAll"){const n=S.sugg.filter(x=>x.date&&+x.date.slice(0,4)!==S.year).length;if(n&&!t.dataset.sure){t.dataset.sure="1";t.textContent=`${n} hamnar i annat år, tryck igen`;return}await take(S.sugg.map((_,i)=>i));return}
  if(t.id==="editMq"){S.mailForm=true;render();return}
  if(t.id==="closeMail"){S.sugg=[];S.mailNote="";S.mailForm=false;S.mcp=null;render();return}
  if(t.id==="signOut"){if(waiting()&&!t.dataset.sure){t.dataset.sure="1";t.textContent="Osparat försvinner. Logga ut ändå?";toast("Det finns ändringar som inte har skickats än");return}if(window.hgSignOut)window.hgSignOut();return}
  if(t.id==="mailBtn"){S.mcp=null;S.mailForm=!S.mailForm;render();return}
  if(d.cpsearch){if(S.busy)return;const id=d.cpsearch,wide=/^(A0|A3|L0|F0|M0|F1|L12|V2)$/.test(id);S.mcp=id;S.mailForm=false;S.mq={q:CPQ[id]||String(CPN[id]||"").split(/[ ,:]+/).slice(0,2).join(" OR "),a:(S.year-(wide?2:0))+"-01-01",b:S.year<new Date().getFullYear()?(S.year+1)+"-01-01":""};fetchMail();return}
  if(d.mrange){const f=$("#mailForm");if(!f)return;const Y=S.year,td=today();let a="",b="";
    if(d.mrange==="year"){a=Y+"-01-01";b=(Y+1)+"-01-01"}else if(d.mrange==="rev"){a=S.settings.lastRevision||"";b=""}else if(d.mrange==="12"){const x=new Date();x.setFullYear(x.getFullYear()-1);a=x.toISOString().slice(0,10)}
    f.elements.a.value=a;f.elements.b.value=b;return}
  if(t.id==="expBtn"||t.id==="expBtn2"){exportDoc();return}
  if(t.id==="tolka"){tolka();return}
});
$("#dlg").addEventListener("click",e=>{if(e.target===$("#dlg"))$("#dlg").close()});
document.addEventListener("change",e=>{
  const x=e.target.dataset||{};
  if(x.ysel!==undefined){S.year=+e.target.value;S.fopen=null;S.open=null;S.tsum=null;mergeCP();sensLoad(true);window.scrollTo(0,0);render();return}
  if(x.fgo!==undefined){const id=e.target.value;if(!id)return;zoomTo(id);render();return}
  if(e.target.id==="jonly"){S.jonly=e.target.checked;render();return}
  if(x.scp!==undefined)S.sugg[+x.scp].cp=e.target.value;
  if(x.pnext){setPlan(x.pnext,{next:e.target.value});render()}
});
let at;document.addEventListener("input",e=>{
  if(e.target.form&&/^(tidForm|tempForm)$/.test(e.target.form.id))e.target.form.dataset.dirty="1";
  const x=e.target.dataset||{};
  if(x.note)setCheck(x.note,{n:e.target.value},900);
  if(x.anmnote){const id=x.anmnote,v=e.target.value;clearTimeout(at);at=setTimeout(()=>{if(db)write(()=>db.doc("anm/"+id).update({action:v}))},900)}
  if(x.pnote)setPlan(x.pnote,{note:e.target.value},900);
  if(e.target.id==="q"){S.q=e.target.value;render()}
  if(e.target.id==="fq"){S.fq=e.target.value;render()}
});
function mergeCP(){const Y=S.year,pre=Y+"_",legacy=Y===2026,ck={},pl={};
  if(legacy)Object.assign(ck,S.checksMeta);
  for(const [k,v] of Object.entries(S.checksCol)){if(k.startsWith(pre))ck[k.slice(pre.length)]=v;else if(legacy&&!/^\d{4}_/.test(k))ck[k]=v}
  for(const [k,v] of Object.entries(S.checksCol))if(k.startsWith(pre))ck[k.slice(pre.length)]=v;
  const np=(Y+1)+"_";if(Y+1===2027)Object.assign(pl,S.planMeta);
  for(const [k,v] of Object.entries(S.planCol)){if(k.startsWith(np))pl[k.slice(np.length)]=v;else if(Y+1===2027&&!/^\d{4}_/.test(k))pl[k]=v}
  for(const [k,v] of Object.entries(S.planCol))if(k.startsWith(np))pl[k.slice(np.length)]=v;
  S.checks=ck;S.plan=pl;
  const SB={...S.samFile,...S.samBy};const ks=Object.keys(SB).map(Number).sort((a,b)=>a-b);const sy=SB[Y]?Y:(ks.filter(k=>k<=Y).pop()||ks[0]);S.fields=(sy&&SB[sy])||[];S.samYear=sy||Y}
const tmr={};
function setCheck(id,patch,delay){const v={...(S.checks[id]||{}),...patch},key=S.year+"_"+id;S.checksCol={...S.checksCol,[key]:v};mergeCP();clearTimeout(tmr["c"+key]);const go=()=>{if(db)write(()=>db.doc("checks/"+key).set(v))};if(delay)tmr["c"+key]=setTimeout(go,delay);else go()}
function setPlan(id,patch,delay){const v={...(S.plan[id]||{}),...patch},key=(S.year+1)+"_"+id;S.planCol={...S.planCol,[key]:v};mergeCP();clearTimeout(tmr["p"+key]);const go=()=>{if(db)write(()=>db.doc("plan/"+key).set(v))};if(delay)tmr["p"+key]=setTimeout(go,delay);else go()}
addEventListener("hashchange",()=>{window.scrollTo(0,0);render()});
render();
(async()=>{
  const C=await window.hgReady;
  [db,mcp,sample,dl,assets]=await Promise.all(["db","mcp","sample","downloads","assets"].map(n=>C.use(n).catch(()=>null)));
  if(!db){flash("Lagringen är inte tillgänglig. Ladda om sidan.");return}
  /* Rad överst när något väntar på kontakt eller inte gick att spara */
  window.hgOnQueue=q=>{let b=$("#netbar");if(!q.n&&!q.failed.length&&!q.offline){if(b)b.remove();return}if(!b){b=document.createElement("div");b.id="netbar";b.setAttribute("role","status");document.querySelector("main").prepend(b)}b.className="msg"+(q.failed.length?" bad":"");b.textContent=q.failed.length?pl(q.failed.length,"ändring","ändringar")+" kunde inte sparas: "+q.failed[q.failed.length-1].message+". Kontrollera det du senast förde in.":q.n?pl(q.n,"ändring är sparad","ändringar är sparade")+" på enheten och skickas när du får kontakt.":"Ingen kontakt. Du ser senast hämtade uppgifter och kan fortsätta registrera."};
  window.hgOnQueue({n:waiting()?window.hgWaiting():0,failed:[],offline:!!window.hgOffline});
  const timer=setTimeout(()=>flash("Väntar på data. Kontrollera uppkopplingen."),10000);
  const ok=()=>{clearTimeout(timer);flash("")},err=e=>{clearTimeout(timer);flash("Synken stoppade ("+((e&&e.code)||"fel")+"). Ladda om sidan.")};
  const hyt=window.hgOrg&&window.hgOrg.id===HYT;window.hgRerender=render;fbLoad();
  db.doc("meta/org").onSnapshot(s=>{S.org=s.exists?s.data():null;S.orgLoaded=true;applyOrg();render()},err);
  for(const c of ["djur","grupper","beten","betning"])db.collection(c).onSnapshot(s=>{S[c]=s.docs.map(d=>({id:d.id,...d.data()}));render()},err);
  db.doc("meta/djur").onSnapshot(s=>{S.djurMeta=s.exists?s.data():null;render()},err);
  db.collection("tid").onSnapshot(s=>{S.tid=s.docs.map(d=>({id:d.id,...d.data()}));render()},err);
  db.collection("temp").onSnapshot(s=>{S.temp=s.docs.map(d=>({id:d.id,...d.data()}));render()},err);
  db.doc("meta/tempunits").onSnapshot(s=>{S.tunits=(s.exists&&s.data().items)||[];render()},err);
  if(hyt){S.geos={};for(const [y,u] of [[2023,"geo.json"],[2026,"geo2026.json"]])fetch(u).then(r=>r.ok?r.json():null).then(g=>{if(g){S.geos[y]=g;render()}}).catch(()=>{});
  fetch("samhist.json").then(r=>r.ok?r.json():null).then(j=>{if(j){S.samFile=Object.fromEntries(Object.entries(j).map(([k,v])=>[+k,v]));mergeCP();render()}}).catch(()=>{});}else{S.noSam=true;S.geos={}}
  db.collection("events").onSnapshot(s=>{ok();S.events=s.docs.map(d=>({id:d.id,...d.data()}));render()},err);
  db.collection("anm").onSnapshot(s=>{ok();S.anm=s.docs.map(d=>({id:d.id,...d.data()}));render()},err);
  db.collection("docs").onSnapshot(s=>{ok();S.docs=s.docs.map(d=>({id:d.id,...d.data()}));render()},err);
  db.doc("meta/checks").onSnapshot(s=>{S.checksMeta=(s.exists&&s.data().items)||{};mergeCP();render()},err);
  db.collection("checks").onSnapshot(s=>{S.checksCol=Object.fromEntries(s.docs.map(d=>[d.id,d.data()]));mergeCP();render()},err);
  db.doc("meta/plan").onSnapshot(s=>{S.planMeta=(s.exists&&s.data().items)||{};mergeCP();render()},err);
  db.collection("plan").onSnapshot(s=>{S.planCol=Object.fromEntries(s.docs.map(d=>[d.id,d.data()]));mergeCP();render()},err);
  setTimeout(()=>{if(window.hgOffline)window.hgOnQueue({n:window.hgWaiting(),failed:[],offline:true})},1500);
  db.doc("meta/verks").onSnapshot(s=>{S.verks=s.exists?s.data():null;S.verksLoaded=true;render()},err);
  db.doc("meta/settings").onSnapshot(s=>{S.settings=(s.exists&&s.data())||{};render()},err);
  db.doc("meta/ignored").onSnapshot(s=>{S.ignored=(s.exists&&s.data().ids)||[]},err);
  db.collection("sam").onSnapshot(s=>{S.samBy=Object.fromEntries(s.docs.filter(d=>Array.isArray(d.data().fields)).map(d=>[+d.id,d.data().fields]));mergeCP();render()},err);
  try{const dk=await C.use("desktop");if(dk&&dk.install&&await dk.install.state()==="available"){const b=document.createElement("button");b.className="btn sm";b.type="button";b.textContent="Installera på datorn";b.style.marginTop="10px";b.addEventListener("click",async()=>{try{await dk.install.request()}catch(_){}});$("#sideFoot").after(b)}}catch(_){}
})();
