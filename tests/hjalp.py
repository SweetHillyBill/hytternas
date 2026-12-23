import asyncio,json,sys,subprocess,time
from playwright.sync_api import sync_playwright
import os,tempfile
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
srv=subprocess.Popen(['python3','-m','http.server','8123','-d',R],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
U='http://localhost:8123/'
def ctx(br,w=390,h=844,clock=None):
    c=br.new_context(viewport={'width':w,'height':h},locale='sv-SE',timezone_id='Europe/Stockholm',accept_downloads=True,has_touch=w<800)
    c.add_init_script("Object.defineProperty(navigator,'serviceWorker',{value:{register:()=>Promise.reject(),addEventListener(){}}});")
    c.route('**/*',lambda r: r.fulfill(body=open(R+'/tests/mock.js').read(),content_type='text/javascript',headers={'Access-Control-Allow-Origin':'*'}) if 'vendor/supabase.js' in r.request.url else (r.continue_() if 'localhost' in r.request.url else r.abort()))
    p=c.new_page();p.errs=[];p.on('console',lambda m:p.errs.append(m.text) if m.type=='error' and 'ERR_FAILED' not in m.text else None);p.on('pageerror',lambda e:p.errs.append(str(e)));p.set_default_timeout(6000)
    if clock:p.clock.set_fixed_time(clock)
    return c,p
def org(p,name,lan,kom,on,djur,mods,ko=None):
    p.goto(U);p.fill('#hgLogin [name=nm]',name);p.click('#hgLogin button[type=submit]');p.wait_for_selector('#guideForm');p.wait_for_timeout(500)
    pre=p.eval_on_selector_all('#guideForm input:checked','e=>e.map(x=>x.name+(x.value!="on"?":"+x.value:""))')
    p.select_option('#gLan',lan);p.select_option('#gKom',kom)
    p.evaluate("([on,dj,mods])=>{for(const c of document.querySelectorAll('#guideForm input[type=checkbox]'))c.checked=c.name==='djur'?dj.includes(c.value):c.name==='mod'?mods.includes(c.value):on.includes(c.name)}",[on,djur,mods])
    if ko:p.fill('[name=ko]',ko)
    p.click('#guideForm button[type=submit]');p.wait_for_timeout(500);return pre
def go(p,v):p.evaluate("v=>{location.hash=v}",v);p.wait_for_timeout(250)
def txt(p,s):return ' '.join(p.inner_text(s).split())
def docs(p,coll=None):
    d=p.evaluate("()=>JSON.parse(localStorage.mockdb)");return [x for x in d['hg_docs'] if not coll or x['coll']==coll]
def put(p,path,data):p.evaluate("""([path,data])=>{const d=JSON.parse(localStorage.mockdb),o=d.hg_orgs[0].id;d.hg_docs=d.hg_docs.filter(x=>x.path!==path);d.hg_docs.push({org_id:o,path,coll:path.split('/')[0],data});localStorage.mockdb=JSON.stringify(d)}""",[path,data])
def shot(p,n,full=False):p.screenshot(path=os.path.join(tempfile.gettempdir(),n+'.png'),full_page=full)
