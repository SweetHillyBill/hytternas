/* Pärmen. */
function rParm(){
  const all=sortDate(S.docs).filter(d=>docLive(d,S.year)),rv=S.docs.filter(d=>d.review),q=S.q.trim().toLowerCase();
  const FL=PMF.filter(f=>PMS.some(x=>x[1]===f[0]&&pmSubOn(x))||all.some(d=>pmSub(d.cp)[1]===f[0]));
  if(S.pm&&!FL.some(f=>f[0]===S.pm))S.pm="";
  let h=`<div class="vh"><div><h1>Pärmen</h1><p>Underlag ${S.year}, sorterade i mappar.${okUrl(S.settings.driveFolder)?` <a href="${esc(S.settings.driveFolder)}" target="_blank" rel="noopener">Öppna i Google Drive</a>`:""}</p></div></div>`;
  h+=`<div class="acts" style="margin-bottom:12px"><button class="btn pri" type="button" data-reg="" data-preset="underlag">+ Underlag</button><button class="btn${window.hgMailOn?"":" hide"}" type="button" id="mailBtn"${S.busy?" disabled":""}>${S.busy?esc(S.busyTxt||"Söker…"):"Sök i mail och filer"}</button></div>`;
  if(!S.mcp)h+=rMail();
  h+=`<div class="tools" style="margin:0 0 14px"><input type="search" id="q" value="${esc(S.q)}" placeholder="Sök i hela pärmen" aria-label="Sök i pärmen"></div>`;
  pmHide=false;
  if(q){const docs=all.filter(d=>[d.title,d.sender,d.note,pmSub(d.cp)[2],pmFolderName(d.cp)].join(" ").toLowerCase().includes(q));
    h+=`<div class="card">${docs.length?`<ul class="lst">${docs.map(docLine).join("")}</ul>`:`<p class="empty" style="margin:0">Inga underlag matchar sökningen.</p>`}</div>`}
  else if(!S.pm){
    if(rv.length)h+=`<div class="card" style="margin-bottom:14px"><div class="h3">Nya att kontrollera</div><p class="small" style="margin:-4px 0 4px">Inlagda automatiskt. Kontrollera mappen och tryck Stämmer.</p><ul class="lst">${rv.map(docLine).join("")}</ul></div>`;
    h+=FL.map(f=>{const ds=all.filter(d=>pmSub(d.cp)[1]===f[0]),ns=new Set(ds.map(d=>pmSub(d.cp)[0])).size;return `<div class="acc"><button class="acch" type="button" data-pm="${f[0]}"><span><b>${f[1]}</b><small>${ds.length?ds.length+" underlag i "+pl(ns,"mapp","mappar"):"Tom"}</small></span><i>›</i></button></div>`}).join("")}
  else{const f=FL.find(x=>x[0]===S.pm),full=[],empty=[];pmHide=true;
    for(const x of PMS.filter(x=>x[1]===S.pm)){const ds=all.filter(d=>pmSub(d.cp)[0]===x[0]),u=pmUsers(x);
      if(ds.length)full.push(`<div class="card" style="margin-bottom:12px"><div class="h3">${esc(x[2])}<button class="link" type="button" data-reg="" data-preset="underlag" data-cp="${x[0]}">+ Lägg till</button></div>${u.length?`<p class="small" style="margin:-4px 0 4px">Används av ${esc(u.join(" och "))}</p>`:""}<ul class="lst">${ds.map(docLine).join("")}</ul></div>`);
      else if(pmSubOn(x))empty.push(x)}
    pmHide=false;
    h+=`<button class="pback" type="button" data-pm="">‹ Alla mappar</button><h2 class="pmh">${f[1]}</h2>`+(full.join("")||`<div class="card" style="margin-bottom:12px"><p class="empty" style="margin:0">Inga underlag i ${esc(f[1])} ${S.year}.</p></div>`);
    if(empty.length)h+=`<div class="card"><div class="h3">Tomma mappar<button class="link" type="button" data-pmempty="">${S.pmEmpty?"Göm":"Visa "+empty.length}</button></div>${S.pmEmpty?`<ul class="lst">${empty.map(x=>`<li><span class="m">${esc(x[2])}${pmUsers(x).length?`<small>Används av ${esc(pmUsers(x).join(" och "))}</small>`:""}</span><button class="btn sm" type="button" data-reg="" data-preset="underlag" data-cp="${x[0]}">+ Lägg till</button></li>`).join("")}</ul>`:""}</div>`}
  $("#v-parm").innerHTML=h+`<div style="height:90px"></div>`;
}
