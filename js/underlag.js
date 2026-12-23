/* Filer, pdf, mailbilagor och kopiering till Drive. */
const blobUrl=id=>"_blob/"+encodeURIComponent(id);
function filesHtml(d){if(!Array.isArray(d.files)||!d.files.length)return "";return `<span class="thumbs">${d.files.map(f=>/^image\//.test(f.type||"")?`<button type="button" class="tb" data-view="${esc(f.id)}" data-vt="img" aria-label="Visa bild"><img src="${blobUrl(f.id)}" alt="${esc(f.name||"Bild")}" loading="lazy"></button>`:`<button type="button" class="pdf" data-view="${esc(f.id)}" data-vt="${/pdf/.test(f.type||"")?"pdf":"file"}" data-vn="${esc(f.name||"underlag.pdf")}">${esc(/pdf/.test(f.type||"")?"PDF":/text/.test(f.type||"")?"Text":"Fil")}</button>`).join("")}</span>`}
const syncLock=()=>{const d=$("#dlg");document.documentElement.classList.toggle("lock",!!((d&&d.open)||$("#lb")||$("#lb2")))};
new MutationObserver(syncLock).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["open"]});
async function saveBlob(id,name){try{if(!dl)throw new Error("Nedladdning stöds inte här");const r=await fetch(blobUrl(id));const b=await r.blob();await dl.save({filename:name||"underlag.pdf",data:b})}catch(e){toast("Kunde inte ladda ner: "+((e&&e.message)||e))}}
let pdfLib=null;
async function renderPdf(id,box){try{if(!pdfLib){pdfLib=await import(new URL("pdfjs/pdf.min.mjs",location.href).href);pdfLib.GlobalWorkerOptions.workerSrc=new URL("pdfjs/pdf.worker.min.mjs",location.href).href}
  const buf=typeof id==="string"?await (await fetch(blobUrl(id))).arrayBuffer():id;const doc=await pdfLib.getDocument({data:buf}).promise;box.innerHTML="";
  const W=Math.min(box.clientWidth||window.innerWidth,1400),dpr=Math.min(window.devicePixelRatio||1,2.5);
  for(let i=1;i<=doc.numPages;i++){const pg=await doc.getPage(i);const v0=pg.getViewport({scale:1});const sc=W/v0.width*dpr*1.6;const vp=pg.getViewport({scale:sc});const c=document.createElement("canvas");c.width=vp.width;c.height=vp.height;box.appendChild(c);await pg.render({canvasContext:c.getContext("2d"),viewport:vp}).promise;if(!box.isConnected)return}
  }catch(e){box.innerHTML=`<p class="lbh">Pdf:en kunde inte visas här. Använd Ladda ner.</p>`}}
function htmlText(h){try{const doc=new DOMParser().parseFromString(String(h).replace(/<(br|\/p|\/div|\/tr|\/h[1-6]|\/li)[^>]*>/gi,"$&\n").replace(/<\/td>/gi," \t "),"text/html");return (doc.body.textContent||"").replace(/[ \t]*\t[ \t]*/g,"   ").replace(/\n\s*\n\s*\n+/g,"\n\n").trim()}catch(_){return String(h)}}
function b64bytes(b){const s=atob(String(b).replace(/-/g,"+").replace(/_/g,"/").replace(/\s/g,""));const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
function b64bin(b){return atob(String(b).replace(/-/g,"+").replace(/_/g,"/").replace(/\s/g,""))}
function decWord(v){return String(v||"").replace(/=\?([^?]+)\?([BbQq])\?([^?]*)\?=/g,(m,cs,enc,t)=>{try{const bin=enc.toUpperCase()==="B"?atob(t):t.replace(/_/g," ").replace(/=([0-9A-F]{2})/gi,(x,h)=>String.fromCharCode(parseInt(h,16)));return new TextDecoder(/8/.test(cs)?"utf-8":cs).decode(Uint8Array.from(bin,c=>c.charCodeAt(0)))}catch(_){return t}}).replace(/^"|"$/g,"")}
function hdrParam(h,name){const m=h.match(new RegExp(name+"\\*?=\\s*(\"[^\"]*\"|[^;\\r\\n]*)","i"));if(!m)return "";let v=m[1].trim();if(/^[\w-]+'[^']*'/.test(v)){try{v=decodeURIComponent(v.replace(/^[\w-]+'[^']*'/,""))}catch(_){}}return decWord(v)}
function mimeParts(raw){const out=[];const walk=txt=>{const i=txt.search(/\r?\n\r?\n/);if(i<0)return;const head=txt.slice(0,i).replace(/\r?\n[ \t]+/g," ");const body=txt.slice(i).replace(/^\r?\n\r?\n/,"");const ct=(head.match(/^content-type:\s*([^;\r\n]+)/im)||[])[1]||"text/plain";
  if(/^multipart\//i.test(ct)){const b=hdrParam(head,"boundary");if(!b)return;for(const part of body.split("--"+b).slice(1)){if(part.startsWith("--"))break;walk(part.replace(/^\r?\n/,""))}return}
  const fn=hdrParam(head,"filename")||hdrParam(head,"name");const enc=((head.match(/^content-transfer-encoding:\s*(\S+)/im)||[])[1]||"").toLowerCase();if(fn||/^content-disposition:\s*attachment/im.test(head))out.push({name:fn,mime:ct.trim().toLowerCase(),enc,body})};walk(raw);return out}
function mimeAtt(raw,a){const L=mimeParts(raw);const p=L.find(x=>x.name===a.name)||L.find(x=>x.name&&a.name&&x.name.toLowerCase()===a.name.toLowerCase())||L.find(x=>a.mime&&x.mime===a.mime.toLowerCase())||L[0];if(!p)return null;
  const bin=p.enc==="base64"?atob(p.body.replace(/[^A-Za-z0-9+/=]/g,"")):p.body;const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i)&255;if(/^text\//.test(p.mime))return{text:new TextDecoder().decode(u)};return{bytes:u,mime:p.mime}}
function attData(r){const C=(r&&Array.isArray(r.content))?r.content:[];for(const c of C){if(!c)continue;if(c.type==="resource"&&c.resource){if(c.resource.blob)return{bytes:b64bytes(c.resource.blob),mime:c.resource.mimeType||""};if(c.resource.text)return{text:c.resource.text}}if(c.type==="image"&&c.data)return{bytes:b64bytes(c.data),mime:c.mimeType||"image/png"};if(c.type==="blob"&&c.data)return{bytes:b64bytes(c.data),mime:c.mimeType||""}}
  const P=r&&r.payload;if(P&&typeof P==="object"){for(const k of ["data","base64","blob","content"])if(typeof P[k]==="string"&&P[k].length>100&&/^[A-Za-z0-9+/_=\-\s]+$/.test(P[k].slice(0,200)))return{bytes:b64bytes(P[k]),mime:P.mimeType||P.contentType||""};if(P.resource&&P.resource.blob)return{bytes:b64bytes(P.resource.blob),mime:P.resource.mimeType||""}}
  const t=typeof P==="string"?P:C.filter(c=>c&&c.type==="text").map(c=>c.text).join("\n");return t?{text:t}:null}
async function openAtt(a){let o=$("#lb2");if(o)o.remove();o=document.createElement("div");o.id="lb2";o.className="lbx2";document.body.appendChild(o);o.addEventListener("click",e=>{if(e.target.closest("[data-lbx2]")){o.remove();return}if(e.target.closest("img,canvas"))o.classList.toggle("zoom")});
  o.innerHTML=`<div class="lbs pdfv"><p class="lbh">Hämtar ${esc(a.name)}…</p></div><div class="lbt"><button type="button" class="lbx" data-lbx2="" aria-label="Stäng">×</button></div>`;const box=o.querySelector(".pdfv");
  try{let d;if(a.src==="outlook"){const r=await tmo(mcp.callTool("Microsoft 365","read_resource",{uri:a.uri},{cache:true}),90000,"Outlook");d=attData(r)}
    else{const r=await tmo(mcp.callTool("Gmail","get_message",{messageId:a.mid,messageFormat:"RAW"},{cache:true}),90000,"Gmail");const P=r&&r.payload||{};const raw=P.raw||(P.message&&P.message.raw);if(!raw)throw {message:"mailet kom tomt tillbaka (bilagan kan vara för stor, över 4 MB)"};d=mimeAtt(b64bin(raw),a)}
    if(!d)throw {message:"bilagan kom tomt tillbaka"};
    const mime=d.mime||a.mime||"";if(d.bytes&&/pdf/i.test(mime+a.name)){await renderPdf(d.bytes.buffer,box);return}
    if(d.bytes&&/^image\//.test(mime)){let bin="";for(let i=0;i<d.bytes.length;i+=8192)bin+=String.fromCharCode.apply(null,d.bytes.subarray(i,i+8192));box.innerHTML=`<img alt="${esc(a.name)}" src="data:${esc(mime)};base64,${btoa(bin)}">`;return}
    if(d.text){box.innerHTML=`<article class="mailtxt"><h2></h2><div class="mb"></div></article>`;box.querySelector("h2").textContent=a.name;box.querySelector(".mb").textContent=d.text;return}
    throw {message:"filtypen kan inte visas här"}}
  catch(e){box.innerHTML=`<p class="lbh"></p>`;box.querySelector("p").textContent="Kunde inte öppna bilagan: "+errMsg(e)+"."}}
function attBtns(el,at){el.innerHTML="";if(!at.length)return;const h=document.createElement("div");h.textContent="Bilagor";h.style.marginBottom="6px";el.appendChild(h);const w=document.createElement("div");w.className="acts";el.appendChild(w);
  for(const a of at){const b=document.createElement("button");b.type="button";b.className="btn sm";b.textContent="Öppna "+a.name;b.addEventListener("click",()=>openAtt(a));w.appendChild(b)}}
async function mailFiles(s){const out=[];const up=async(blob,name,type)=>{const b=await shrink(blob);const r=await assets.upload(b);out.push({id:r.id,name,type:r.contentType||b.type||type})};
  if((s.src||s.source)==="outlook"){if(!s.uri)return out;const r=await tmo(mcp.callTool("Microsoft 365","read_resource",{uri:s.uri},{cache:true}),90000,"Outlook");const P=(parseMs(r)[0])||r.payload||{};
    for(const a of (P.attachments||[]).filter(a=>!a.isInline&&a.uri).slice(0,6)){try{const d=attData(await tmo(mcp.callTool("Microsoft 365","read_resource",{uri:a.uri},{cache:true}),90000,"Outlook"));if(d&&d.bytes)await up(new Blob([d.bytes],{type:d.mime||a.contentType||""}),a.name,d.mime);else if(d&&d.text)await up(new Blob([d.text],{type:"text/plain"}),(a.name||"bilaga")+".txt","text/plain")}catch(_){}}
    return out}
  const r=await tmo(mcp.callTool("Gmail","get_thread",{threadId:s.tid,messageFormat:"METADATA_ONLY"},{cache:true}),90000,"Gmail");const ms=Array.isArray((r.payload||{}).messages)?r.payload.messages:[];
  for(const m of ms.slice(0,4)){try{const g=await tmo(mcp.callTool("Gmail","get_message",{messageId:m.id,messageFormat:"RAW"},{cache:true}),90000,"Gmail");const raw=(g.payload||{}).raw;if(!raw)continue;
      for(const p of mimeParts(b64bin(raw)).filter(p=>p.name&&!/^image0\d\d\./i.test(p.name)&&!/^text\/(plain|html)/.test(p.mime)).slice(0,6)){const bin=p.enc==="base64"?atob(p.body.replace(/[^A-Za-z0-9+/=]/g,"")):p.body;if(bin.length>15e6)continue;const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i)&255;
        await up(new Blob([u],{type:p.mime||"application/octet-stream"}),p.name,p.mime)}}catch(_){}}
  return out}
const weakT=t=>/^\s*(img|pxl|dsc|dcim|screenshot|skärmbild|skarmbild|photo|foto|bild|scan|image|document|dokument)?[\s_.\-]*\d[\d_.\-\s]{5,}/i.test(String(t||""))||/^\s*screenshot/i.test(String(t||""));
const fidOf=u=>(String(u||"").match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]{20,})/)||[])[1]||"";
const toB64=b=>new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>res(String(fr.result).split(",")[1]||"");fr.onerror=rej;fr.readAsDataURL(b)});
const dfail=new Set();let dsync=false,dtimer=null;
const dsName=s=>String(s||"").replace(/[\\/:*?"<>|]+/g," ").replace(/\s+/g," ").trim().slice(0,120);
function driveSoon(){clearTimeout(dtimer);dtimer=setTimeout(driveSync,4000)}
async function driveSync(){
  if(dsync||!db||!window.hgGas||!window.hgMailOn)return;dsync=true;let n=0;
  const yr=d=>String(d.date||"").slice(0,4)||String(S.year),mn=cp=>pmFolderName(cp),pre=d=>String(d.date||"").slice(0,10);
  const save=async(blob,name,path)=>window.hgGas({a:"save",name:dsName(name),mime:blob.type||"application/octet-stream",b64:await toB64(blob),path});
  try{
    for(const [coll,list] of [["docs",S.docs],["events",S.events]])for(const d of list.slice()){
      if(!Array.isArray(d.files)||!d.files.some(f=>!f.drive&&!dfail.has(f.id)))continue;
      const cp=coll==="docs"?d.cp:(d.cp||((TY[d.type]||[])[3])),path=[yr(d),mn(cp)],files=[];let ch=false;
      for(const f of d.files){if(f.drive||dfail.has(f.id)){files.push(f);continue}
        try{const r=await fetch(blobUrl(f.id));if(!r.ok)throw 0;const b=await r.blob();const ext=(String(f.name||"").match(/\.[a-z0-9]{2,5}$/i)||[""])[0]||(/pdf/.test(b.type)?".pdf":/png/.test(b.type)?".png":".jpg");
          const base=coll==="docs"?(d.title||f.name):((TY[d.type]||[,,"Händelse"])[2]+(d.text?" "+d.text:""));
          const x=await save(b,pre(d)+" "+dsName(base).slice(0,80)+(d.files.length>1?" "+(d.files.indexOf(f)+1):"")+ext,path);files.push({...f,drive:x.url});ch=true;n++}
        catch(_){dfail.add(f.id);files.push(f)}}
      if(ch){const patch={files};if(coll==="docs"&&!okUrl(d.url))patch.url=files.find(f=>f.drive).drive;await db.doc(coll+"/"+d.id).update(patch)}}
    for(const d of S.docs.slice()){
      if(fidOf(d.url)||(d.files&&d.files.length)||d.driveTried||dfail.has(d.id)||d.source==="drive")continue;
      const path=[yr(d),mn(d.cp)];
      if(d.source==="gmail"&&d.tid){try{const r=await window.hgGas({a:"savemail",id:d.tid,path,prefix:pre(d),title:d.title});const fs=r.files||[];if(fs.length){await db.doc("docs/"+d.id).update({url:fs[0].url,drive:fs.map(f=>({name:f.name,url:f.url}))});n+=fs.length}else dfail.add(d.id)}catch(e){dfail.add(d.id);if(e&&e.message==="not_found")await db.doc("docs/"+d.id).update({driveTried:true})}}
      else if(d.source==="onedrive"&&d.odId&&d.odDrive&&window.hgOneDriveFile){window.hgMsNoPopup=true;try{const b=await window.hgOneDriveFile(d.odDrive,d.odId);const ext=(String(d.odName||"").match(/\.[A-Za-z0-9]{2,5}$/)||[""])[0];const y=await save(b,pre(d)+" "+dsName(d.title).slice(0,100)+ext,path);await db.doc("docs/"+d.id).update({url:y.url,drive:[{name:y.name,url:y.url}]});n++}catch(_){dfail.add(d.id)}finally{window.hgMsNoPopup=false}}
      else if(d.source==="outlook"&&d.uri&&window.hgOutlookOn&&mcp){window.hgMsNoPopup=true;try{const r=await tmo(mcp.callTool("Microsoft 365","read_resource",{uri:d.uri},{cache:true}),90000,"Outlook");const P=(parseMs(r)[0])||r.payload||{};const out=[];
          for(const a of (P.attachments||[]).filter(a=>!a.isInline&&a.uri).slice(0,6)){const x=attData(await tmo(mcp.callTool("Microsoft 365","read_resource",{uri:a.uri},{cache:true}),90000,"Outlook"));if(x&&x.bytes){const y=await save(new Blob([x.bytes],{type:x.mime||a.contentType||""}),pre(d)+" "+(a.name||"bilaga"),path);out.push({name:y.name,url:y.url})}}
          if(out.length){await db.doc("docs/"+d.id).update({url:out[0].url,drive:out});n+=out.length}else dfail.add(d.id)}catch(_){dfail.add(d.id)}finally{window.hgMsNoPopup=false}}}
    let m=0;const org=async(fid,name,path)=>{const r=await window.hgGas({a:"organize",fid,name:dsName(name),path});if(r&&r.ok)m++;return r};
    for(const [coll,list] of [["docs",S.docs],["events",S.events]])for(const d of list.slice()){
      const cp=coll==="docs"?d.cp:(d.cp||((TY[d.type]||[])[3])),path=[yr(d),coll==="docs"||cp?mn(cp):({Djur:"Djur","Fält":"Växtodling",Skog:"Skog"}[(TY[d.type]||[])[0]]||"Företaget")],ps=path.join("/"),lp=[yr(d),mynOfSec(String(cp||"A")[0])[4]].join("/");
      const base=pre(d)+" "+dsName(coll==="docs"?d.title:((TY[d.type]||[,,"Händelse"])[2]+(d.text?", "+d.text:""))).slice(0,100);
      if(Array.isArray(d.files)&&d.files.some(f=>f.drive)){let ch=false;const files=[];
        for(const [i,f] of d.files.entries()){const nm=base+(d.files.length>1?" "+(i+1):"");if(f.drive&&(f.dname!==nm||f.dp2!==ps)&&!dfail.has("o"+f.id)){try{await org(fidOf(f.drive),nm,path);files.push({...f,dname:nm,dpath:lp,dp2:ps});ch=true;continue}catch(_){dfail.add("o"+f.id)}}files.push(f)}
        if(ch)await db.doc(coll+"/"+d.id).update({files});continue}
      if(coll!=="docs")continue;
      const ds=Array.isArray(d.drive)&&d.drive.length?d.drive:(fidOf(d.url)?[{url:d.url}]:[]);
      if(!ds.length||(d.dname===base&&d.dp2===ps)||dfail.has("o"+d.id))continue;
      try{for(const [i,f] of ds.entries()){const fid=fidOf(f.url);if(fid)await org(fid,base+(ds.length>1?" "+(i+1):""),path)}await db.doc("docs/"+d.id).update({dname:base,dpath:lp,dp2:ps})}catch(_){dfail.add("o"+d.id)}}
    n+=0;if(m)toast(m+(m>1?" filer":" fil")+" namngivna och sorterade i Drive");
  }finally{dsync=false}
  if(n)toast(n+(n>1?" filer sparade":" fil sparad")+" i Drive")}
async function viewMail(m){let o=$("#lb");if(o)o.remove();o=document.createElement("div");o.id="lb";document.body.appendChild(o);o.addEventListener("click",e=>{if(e.target.closest("[data-lbx]")){o.remove();const o2=$("#lb2");if(o2)o2.remove()}});
  o.innerHTML=`<div class="lbs mailv"><article class="mailtxt"><h2></h2><p class="mh"></p><div class="mb">Hämtar mailet…</div><p class="ma"></p></article></div><div class="lbt"><button type="button" class="lbx" data-lbx="" aria-label="Stäng">×</button></div>`;
  const A=o.querySelector("article");A.querySelector("h2").textContent=m.subject||"(utan ämne)";A.querySelector(".mh").textContent=[m.sender,m.date?fd(m.date):""].filter(Boolean).join(" · ");
  const body=A.querySelector(".mb"),att=A.querySelector(".ma");
  if(m.src==="drive"||m.src==="onedrive"){const fid=fidOf(m.url);body.innerHTML=fid?`<iframe src="https://drive.google.com/file/d/${esc(fid)}/preview" style="width:100%;height:70vh;border:0;border-radius:10px;background:#fff" allow="autoplay"></iframe>`:`<p>Filen ligger i ${m.src==="onedrive"?"OneDrive eller SharePoint":"Google Drive"}.</p>`;if(okUrl(m.url))att.innerHTML=`<a class="btn sm" href="${esc(m.url)}" target="_blank" rel="noopener">Öppna filen i ${m.src==="onedrive"?"OneDrive":"Drive"}</a>`;return}
  try{if(!mcp)throw {code:"server_not_connected"};
    if(m.src==="outlook"){if(!m.uri)throw {message:"mailets adress saknas"};const r=await tmo(mcp.callTool("Microsoft 365","read_resource",{uri:m.uri},{cache:true}),60000,"Outlook");const P=(parseMs(r)[0])||r.payload||{};
      const b=P.body||{};body.textContent=b.contentType==="html"?htmlText(b.content):(b.content||P.bodyPreview||"(tomt mail)");const at=(P.attachments||[]).filter(a=>!a.isInline&&a.uri).map(a=>({src:"outlook",uri:a.uri,name:a.name||"bilaga",mime:a.contentType||""}));attBtns(att,at)}
    else{const r=await tmo(mcp.callTool("Gmail","get_thread",{threadId:m.tid,messageFormat:"PLAIN_TEXT"},{cache:true}),60000,"Gmail");const P=r.payload||{};const ms=Array.isArray(P.messages)?P.messages:[];
      body.textContent=ms.map(x=>(ms.length>1?"— "+(x.sender||"")+" "+String(x.date||"").slice(0,10)+"\n":"")+String(x.plaintextBody||x.snippet||"").trim()).join("\n\n")||"(tomt mail)";
      const at=[].concat(...ms.map(x=>(x.attachments||[]).filter(a=>a.filename&&!/^image0\d\d\./i.test(a.filename)).map(a=>({src:"gmail",mid:x.id,aid:a.id,name:a.filename,mime:a.mimeType||""}))));attBtns(att,at)}
  }catch(e){body.textContent="Kunde inte hämta mailet: "+errMsg(e)+"."}}
function viewFile(id,t,name){let o=$("#lb");if(!o){o=document.createElement("div");o.id="lb";document.body.appendChild(o);o.addEventListener("click",e=>{if(e.target.closest("[data-lbx]")||e.target===o){o.remove();return}if(e.target.closest("img,canvas")){o.classList.toggle("zoom")}})}
  o.className="";const tools=`<div class="lbt">${t!=="img"&&dl?`<button type="button" class="btn sm" data-lbdl="${esc(id)}" data-vn="${esc(name||"underlag.pdf")}">Ladda ner</button>`:""}<button type="button" class="lbx" data-lbx="" aria-label="Stäng">×</button></div>`;
  if(t==="img"){o.innerHTML=`<div class="lbs"><img src="${blobUrl(id)}" alt="Underlag"></div>${tools}<p class="lbh">Tryck på bilden för att zooma</p>`;return}
  if(t==="file"){o.innerHTML=`<div class="lbs pdfv"><article class="mailtxt"><div class="mb">Laddar…</div></article></div>${tools}`;const mb=o.querySelector(".mb");fetch(blobUrl(id)).then(r=>r.text()).then(x=>{mb.textContent=x}).catch(()=>{mb.textContent="Filen kan inte visas här. Använd Ladda ner."});return}
  o.innerHTML=`<div class="lbs pdfv"><p class="lbh">Laddar pdf…</p></div>${tools}<p class="lbh">Tryck på sidan för att zooma</p>`;renderPdf(id,o.querySelector(".pdfv"))}
function parseMs(r){const P=r&&r.payload;if(Array.isArray(P))return P;if(P&&typeof P==="object"){for(const k of ["value","messages","results","items"])if(Array.isArray(P[k]))return P[k];if(P.id)return [P]}
  let txt=typeof P==="string"?P:"";if(!txt&&r&&Array.isArray(r.content))txt=r.content.map(c=>c&&c.text||"").join("");const out=[];let d=0,st=-1,inS=false,esc2=false;
  for(let i=0;i<txt.length;i++){const ch=txt[i];if(inS){if(esc2)esc2=false;else if(ch==="\\")esc2=true;else if(ch==='"')inS=false;continue}if(ch==='"'){inS=true;continue}if(ch==="{"){if(d===0)st=i;d++}else if(ch==="}"){d--;if(d===0&&st>=0){try{out.push(JSON.parse(txt.slice(st,i+1)))}catch(_){}st=-1}}}return out}
const errMsg=e=>{const c=e&&e.code;return c==="timeout"?e.message:c==="server_not_connected"?"är inte inkopplat än":c==="needs_reauth"?"godkände inte inloggningen, logga ut och in i appen igen":c==="not_in_manifest"||c==="approval_required"?"behöver ditt godkännande, tryck Sök igen och tillåt":c==="server_unavailable"?"svarar inte just nu":(c||((e&&e.message)||"okänt fel"))};
