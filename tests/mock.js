/* Låtsasdatabas för testerna. Används aldrig i appen. */
(()=>{const K="mockdb";const load=()=>JSON.parse(localStorage.getItem(K)||'{"hg_docs":[],"hg_orgs":[],"hg_feedback":[],"hg_sensors":[],"hg_readings":[],"hg_local":[],"hg_local_requests":[],"files":[]}');
const save=d=>localStorage.setItem(K,JSON.stringify(d));
class Q{constructor(t){this.t=t;this.f=[];this.op="sel"}
 select(){return this}order(){return this}range(a,b){this.r=[a,b];return this}limit(n){this.r=[0,n-1];return this}
 eq(k,v){this.f.push(r=>r[k]===v);return this}in(k,v){this.f.push(r=>v.includes(r[k]));return this}gte(){return this}lt(){return this}
 upsert(x){this.op="up";this.x=x;return this}insert(x){this.op="ins";this.x=x;return this}update(x){this.op="upd";this.x=x;return this}delete(){this.op="del";return this}
 then(a,b){return this.run().then(a,b)}
 async run(){if(localStorage.mockfail==="1")return{data:null,error:{message:"TypeError: Failed to fetch"},status:0};if(localStorage.mockfail==="deny"&&this.op!=="sel")return{data:null,error:{message:"new row violates row-level security policy",code:"42501"},status:403};const d=load(),T=d[this.t]=d[this.t]||[],m=r=>this.f.every(f=>f(r));let data=null;
  if(this.op==="sel"){data=T.filter(m);if(this.r)data=data.slice(this.r[0],this.r[1]+1);return{data,error:null}}
  if(this.op==="ins"){T.push({id:crypto.randomUUID(),...this.x})}
  if(this.op==="up"){const i=T.findIndex(r=>this.t==="hg_docs"?r.org_id===this.x.org_id&&r.path===this.x.path:r.code===this.x.code);if(i<0)T.push(this.x);else T[i]=this.x}
  if(this.op==="upd")T.filter(m).forEach(r=>Object.assign(r,this.x));
  if(this.op==="del")d[this.t]=T.filter(r=>!m(r));save(d);return{data,error:null}}}
function createClient(){const s={access_token:"x"};return{supabaseUrl:"https://mock",auth:{onAuthStateChange(){},getSession:async()=>({data:{session:s}}),signOut:async()=>{}},from:t=>new Q(t),
 rpc:async(n,p)=>{const d=load();if(n==="hg_create_org"){const id=p.p_name.startsWith("INBYGGD")?"c533ade9-f846-4204-bfb9-d5065183631b":crypto.randomUUID();d.hg_orgs.push({id,name:p.p_name});save(d);return{data:id,error:null}}return{data:null,error:null}},
 removeAllChannels(){},channel:()=>({on(){return this},subscribe(){return this}}),
 storage:{from:()=>({upload:async(id)=>{if(localStorage.mockfail)return{error:{message:"Failed to fetch"}};const d=load();d.files.push(id);save(d);return{error:null}},remove:async a=>{const d=load();d.files=d.files.filter(x=>!a.includes(x));save(d);return{}},list:async()=>({data:[]})})}}}

window.supabase={createClient}})();
