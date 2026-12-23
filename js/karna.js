/* Gemensam grund: tillstånd, hjälpfunktioner och sparning. */
const $=s=>document.querySelector(s);
const FTS=["sadd","godsling","vaxtskydd","bearb"];
const seasonOf=e=>{if(e.season)return +e.season;const y=+String(e.date).slice(0,4),m=+String(e.date).slice(5,7);return FTS.includes(e.type)&&m>=9?y+1:y};
const yearOf=e=>["sadd","godsling","vaxtskydd","bearb","skord"].includes(e.type)?seasonOf(e):+String(e.date).slice(0,4);
const inY=e=>yearOf(e)===S.year;
const YEARS=()=>{const ys=new Set([new Date().getFullYear(),new Date().getFullYear()+1,2023,2024,2025]);for(const e of S.events)ys.add(yearOf(e));for(const d of S.docs){const y=+String(d.date).slice(0,4);if(y)ys.add(y)}return [...ys].filter(y=>y>2000).sort((a,b)=>b-a)};
const num=v=>{const n=parseFloat(String(v||"").replace(",",".").replace(/[^0-9.]/g,""));return isFinite(n)?n:null};
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
const okUrl=u=>typeof u==="string"&&u.startsWith("https://");
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const MON=["jan","feb","mar","apr","maj","jun","jul","aug","sep","okt","nov","dec"];
const fd=d=>{const p=String(d||"").slice(0,10).split("-");return p.length<3||!+p[1]?esc(d||""):(+p[2])+" "+MON[+p[1]-1]};
const ha=n=>(Math.round(n*100)/100).toLocaleString("sv-SE",{minimumFractionDigits:2,maximumFractionDigits:2})+" ha";
const S={org:null,orgLoaded:false,tid:[],temp:[],tunits:[],samFile:{},geo:null,vmode:"lista",fsel:null,vb:null,year:new Date().getFullYear(),checksAll:{},samBy:{},verks:null,verksLoaded:false,showHidden:false,checksMeta:{},checksCol:{},planMeta:{},planCol:{},events:[],docs:[],checks:{},settings:{},ignored:[],fields:[],plan:{},open:null,fopen:null,filter:"alla",q:"",fcat:"alla",fq:"",sugg:[],mailNote:"",busy:false,infos:new Set(),vtab:"plan",jyear:"",jonly:false,anm:[],anmF:"open",anmOpen:null,qg:"Djur",secs:new Set()};
let db=null,mcp=null,sample=null,dl=null,assets=null,wq=Promise.resolve();
/* Sparar i tur och ordning. Ger true först när uppgiften är sparad på servern eller i kön på enheten. */
const write=fn=>{const p=wq.then(fn).then(()=>true).catch(e=>{const t="Kunde inte spara: "+((e&&e.message)||e);flash(t);toast(t);return false});wq=p;return p};
const waiting=()=>!!(window.hgWaiting&&window.hgWaiting());
/* Kvitterar först när det verkligen är sparat */
const saved=(p,msg)=>Promise.resolve(p).then(ok=>{if(ok)toast(msg+(waiting()?". Skickas när du får kontakt":""));return ok});
function flash(t){const m=$("#status");m.textContent=t;m.classList.toggle("hide",!t)}
function confirmDel(b){if(b.dataset.sure){return true}const old=b.textContent;b.dataset.sure="1";b.textContent="Ta bort?";b.classList.add("sure");setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent=old;b.classList.remove("sure")}},4000);return false}
async function shrink(f){if(!/^image\/(jpeg|png|webp|heic|heif)/.test(f.type)||f.size<1.5e6)return f;
  try{const bm=await createImageBitmap(f);const k=Math.min(1,2400/Math.max(bm.width,bm.height));const c=document.createElement("canvas");c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);c.getContext("2d").drawImage(bm,0,0,c.width,c.height);
    const b=await new Promise(r=>c.toBlob(r,"image/jpeg",0.85));return b&&b.size<f.size?b:f}catch(_){return f}}
function toast(t){const e=document.createElement("div");e.className="toast";e.textContent=t;document.body.appendChild(e);e.setAttribute("role","status");setTimeout(()=>e.remove(),Math.max(2500,String(t).length*70))}
const tmo=(p,ms,name)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej({code:"timeout",message:name+" svarade inte inom "+Math.round(ms/1000)+" sekunder"}),ms))]);
const busy=t=>{S.busyTxt=t;const b=$('#mailForm button[type="submit"]');if(b)b.textContent=t;const m=$("#mailBtn");if(m)m.textContent=t};
const idDate=id=>{try{const ms=Number(BigInt("0x"+id)>>20n);if(ms>946684800000&&ms<4102444800000)return new Date(ms+3600e3).toISOString().slice(0,10)}catch(_){}return ""};
const BUILD="20261223.1100";
async function verCheck(){try{const r=await fetch("version.txt?t="+Date.now(),{cache:"no-store"});if(!r.ok)return;const v=(await r.text()).trim();if(!v||v===BUILD||BUILD==="dev")return;
  let tried="";try{tried=sessionStorage.getItem("hgTried")||""}catch(_){}
  const a=document.activeElement,busy=$("#dlg").open||(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName));
  if(!busy&&tried!==v){try{sessionStorage.setItem("hgTried",v)}catch(_){}location.replace(location.pathname+"?b="+encodeURIComponent(v)+location.hash);return}
  if(!$("#newbar")){const b=document.createElement("div");b.id="newbar";b.className="newbar";b.innerHTML=`<span>Ny version av appen finns</span><button type="button" data-reload="">Uppdatera</button>`;document.body.appendChild(b)}}catch(_){}}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")verCheck()});setInterval(verCheck,6e5);setTimeout(verCheck,20000);
const VIEWS=["oversikt","garden","vaxt","revision","parm","djur","tid","temp","dagbok","mer"],NAVP={djur:"garden",vaxt:"garden",temp:"garden",tid:"garden",dagbok:"garden"};
const view=()=>{const v=(location.hash||"#oversikt").slice(1);if(S.orgLoaded&&MODS.some(m=>m[0]===v)&&!modOn(v))return "garden";return VIEWS.includes(v)?v:"oversikt"};
const counts=()=>{const a=CPV().map(c=>cpStatus(c[1]));return{n:a.length,k:a.filter(s=>s==="klar"||s==="ej").length,u:a.filter(s=>s==="underlag").length}};
function dDiff(a,b){return Math.round((new Date(b)-new Date(a))/864e5)}
const sortDate=a=>a.slice().sort((x,y)=>String(y.date).localeCompare(String(x.date)));
/* Tid skriven som 2,5 eller 2:30 */
const hoursOf=v=>{const m=String(v||"").trim().match(/^(\d{1,2}):(\d{2})$/);return m&&+m[2]<60?+m[1]+(+m[2])/60:num(v)};
/* Enkel dialog med egen spara funktion. Får aldrig dela formulär med registreringen. */
function formDlg(title,html,onSave){const b=$("#dlgBody"),d=$("#dlg");
  b.innerHTML=`<div class="dh"><h2>${esc(title)}</h2><button class="x" type="button" data-close="" aria-label="Stäng">×</button></div><form id="ownForm" class="stack" style="gap:12px">${html}</form>`;
  if(!d.open)d.showModal();const f=$("#ownForm");f.addEventListener("submit",e=>{e.preventDefault();onSave(new FormData(f),f,()=>d.close())});return f}
