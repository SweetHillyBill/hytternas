"""Provkör appen med påhittade gårdar och en låtsasdatabas. Kör: python3 tests/test_app.py"""
from hjalp import *
import re,base64,io,os
N=[0,0]
def ok(n,c,info=''):
    N[0 if c else 1]+=1;print(('OK   ' if c else 'FEL  ')+n,'' if c else '=> '+str(info)[:400])
def T(n,f):
    try:
        r=f();ok(n,r[0] if isinstance(r,tuple) else r,r[1:] if isinstance(r,tuple) else r)
    except Exception as e:ok(n,False,e)
D=lambda p,c:[x['data'] for x in docs(p,c)]
def fail(p,v):p.evaluate("v=>v?localStorage.mockfail=v:localStorage.removeItem('mockfail')",v)
def toast(p):return ' | '.join(p.locator('.toast').all_inner_texts())
def w(p,ms=350):p.wait_for_timeout(ms)
def plus(p,g,t):
    p.click('.bnav .plus')
    if g:p.click(f'[data-qg="{g}"]')
    p.click(f'[data-pick={t}]')
def save(p,f='#regForm'):p.click(f+' button[type=submit]');w(p)
def rows(p):return p.eval_on_selector_all('.row .main','e=>e.map(x=>x.innerText.replace(/\\n+/g," | "))')
def st(p,tab,nm):
    go(p,'revision');p.click(f'[data-ktab={tab}]');w(p,150);return next((x.split(' | ')[-1] for x in rows(p) if nm in x),None)
exe='/usr/bin/google-chrome'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=exe if os.path.exists(exe) else None)
    print('— Mjölk och får i Luleå, utan KRAV')
    c,p=ctx(b);pre=org(p,'Testgård Norr','25','2580',['vaxt'],['mjolk','far'],['vaxt','djur','tid','temp','givare'],'Smak')
    ok('ny användare får inget förkryssat',pre==[],pre)
    T('inga uppgifter från en viss gård',lambda:(not re.search('Hytternäs|Flen|Söderman|landsberg|Kiwa',p.evaluate("document.body.innerText")),))
    for v in ['oversikt','garden','vaxt','djur','tid','temp','dagbok','parm','revision','mer']:
        go(p,v);sh=p.evaluate("document.documentElement.scrollWidth-innerWidth");ok('vy '+v,sh<=0 and p.locator('#v-'+v).is_visible() and len(txt(p,'#v-'+v))>20,sh);shot(p,'N_'+v)
    def f():
        plus(p,'Djur','halsa');p.fill('#regForm [name=text]','Hovvård');save(p);a=len(D(p,'events'))
        go(p,'temp');p.locator('button[data-tunit=""]').first.click();p.fill('#tuForm [name=name]','Frys');save(p,'#tuForm');nolim=len(D(p,'meta'));t=toast(p);p.fill('#tuForm [name=max]','-18');save(p,'#tuForm');return a==1 and len(D(p,'events'))==1 and 'minst ett' in t,a,len(D(p,'events')),t
    T('ny kyl skapar ingen spökhändelse, gränsvärde krävs',f)
    def f():
        go(p,'dagbok');p.locator('[data-editev]').first.click();p.click('[data-close]');go(p,'djur');p.locator('#v-djur [data-grp=""]').first.click();p.fill('#grpForm [name=name]','Tackor');p.fill('#grpForm [name=antal]','40');save(p,'#grpForm');e=D(p,'events');return len(e)==1 and e[0]['text']=='Hovvård' and bool(e[0]['date']) and '40 djur' in txt(p,'#v-djur'),e
    T('gammal händelse skrivs inte över',f)
    def f():
        go(p,'temp');p.fill('#tempForm [name=t]','-5');save(p,'#tempForm');p.evaluate("()=>window.hgRerender()");v=p.input_value('#tempForm [name=t]');p.fill('#tempForm [name=note]','Flyttade varor');save(p,'#tempForm');r=D(p,'temp');leer=p.input_value('#tempForm [name=t]');go(p,'oversikt');return v=='-5' and len(r)==1 and r[0]['ok'] is False and leer=='' and 'Utanför gränsvärdet' in txt(p,'#v-oversikt'),v,r,leer
    T('avvikelse: formuläret töms inte, syns på Hem',f)
    def f():
        go(p,'temp');p.click('[data-edtemp]');p.fill('#ownForm [name=t]','-19,5');save(p,'#ownForm');r=D(p,'temp')[0];return r['t']==-19.5 and r['ok'] is True,r
    T('avläsning kan ändras',f)
    def f():
        go(p,'djur');p.locator('#v-djur [data-djur=""]').click();p.fill('#ownForm [name=tag]','F-77');p.select_option('#ownForm [name=art]','far');save(p,'#ownForm');return any(x['tag']=='F-77' and x['art']=='far' for x in D(p,'djur')),
    T('får kan läggas in för hand',f)
    def f():
        go(p,'djur');p.locator('#v-djur .vh [data-cdb]').click();p.fill('#cdbForm [name=txt]','SE 012345 0123 4 2022-02-25 K 01 SE 012345 0100 1\nSE 012345 0124 5 2023-03-25 K 01\nSE 012345 0125 6 2024-03-25 T 01');save(p,'#cdbForm');m=txt(p,'#cdbMsg');save(p,'#cdbForm');n=len(D(p,'djur'));return '3 djur i listan, 3 nya' in m and n==4,m,n
    T('CDB: djur utan mor hoppas inte över',f)
    def f():
        p.locator('#v-djur .vh [data-cdb]').click();p.fill('#cdbForm [name=txt]','SE 012345 0123 4 2022-02-25 K 01');save(p,'#cdbForm');g=txt(p,'#cdbGone');save(p,'#cdbForm');ut=[x for x in D(p,'djur') if x['ut']];return '2 djur i appen finns inte' in g and not ut,g,ut
    T('CDB: inget markeras utgånget utan ditt val',f)
    def f():
        plus(p,'Djur','behandling');p.locator('[name=djid]').first.check();p.fill('[name=product]','Penicillin');p.fill('[name=until]','2099-01-01');save(p);plus(p,'Djur','slakt');p.locator('[name=djid]').first.check();save(p);k=txt(p,'#kwarn');n=len([e for e in D(p,'events') if e['type']=='slakt']);save(p);s=[e for e in D(p,'events') if e['type']=='slakt'];u=[a for a in D(p,'djur') if a['ut']];return 'Karens pågår' in k and n==0 and len(s)==1 and len(u)==1,k,n,s,u
    T('slakt under karens varnar, djuret går ur listan',f)
    T('slakt räknas inte som underlag för döda djur',lambda:(st(p,'L','Döda djur')=='Saknas' and st(p,'L','Djurmärkning')=='Kontrollera',rows(p)))
    def f():
        go(p,'dagbok');n=len(D(p,'events'));p.locator('[data-delev]').first.click();w(p);a=len(D(p,'events'));p.locator('[data-delev]').first.click();w(p);return a==n and len(D(p,'events'))==n-1,n,a
    T('radering kräver bekräftelse',f)
    def f():
        go(p,'djur');p.locator('[data-bmove]').first.click();p.select_option('#moveForm [name=bete]','_ny');p.fill('[name=nyname]','Hagen');p.fill('#moveForm [name=date]','2026-06-01');save(p,'#moveForm');p.click('[data-bin]');p.fill('#moveForm [name=date]','2026-09-01');save(p,'#moveForm');q=D(p,'betning');p.click('[data-betedit]');p.fill('#ownForm [name=to]','2026-09-10');save(p,'#ownForm');return len(q)==1 and D(p,'betning')[0]['to']=='2026-09-10' and D(p,'betning')[0]['antal']=='40',D(p,'betning')
    T('bete: släpp, ta in och ändra',f)
    def f():
        a=st(p,'L','Djurskydd');go(p,'mer');p.click('[data-mer=mods]');p.click('[data-modt=djur]');w(p);d=st(p,'L','Djurskydd');go(p,'djur');v=p.locator('#v-djur').is_visible();go(p,'mer');p.click('[data-modt=vaxt]');w(p);p.click('.bnav .plus');fl=p.locator('[data-qg="Fält"]').count();p.click('[data-close]');p.click('[data-modt=djur]');p.click('[data-modt=vaxt]');w(p);return a==d=='Underlag finns' and not v and fl==0,a,d,v,fl
    T('modul av: underlag kvar, vy och knappar göms',f)
    img=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==')
    p.context.route('**/_blob/**',lambda r:r.fulfill(body=img,content_type='image/png'))
    def f():
        go(p,'parm');p.click('#v-parm [data-preset=underlag]');n=p.locator('#regForm input[type=file]').count();p.set_input_files('#regForm input[type=file]',[{'name':'a.pdf','mimeType':'application/pdf','buffer':b'x'},{'name':'b.png','mimeType':'image/png','buffer':img}]);p.fill('#regForm [name=title]','Veterinärfaktura');save(p);d=D(p,'docs')[0]
        go(p,'parm');p.fill('#q','vet');w(p);p.click('[data-editdoc]');p.locator('[name=keepf]').first.uncheck();save(p);e=D(p,'docs')[0];return n==1 and d['cp']=='L4' and len(d['files'])==2 and len(e['files'])==1 and e['files'][0]['name']=='b.png',n,d['cp'],e['files']
    T('underlag: ett filfält, rätt mapp, bilaga kan tas bort',f)
    def f():
        go(p,'revision')
        with p.expect_download() as dl:p.click('#expBtn2')
        s=open(dl.value.path(),encoding='utf8').read();return 'data:image/jpeg' in s and '_blob/' not in s and 'Testgård Norr' in s and 'Betesjournal 2026' in s and 'Temperaturlogg 2026' in s and 'Hytternäs' not in s,re.findall('<h[12]>.*?</h',s)
    T('export: bilder inbäddade, bete och temperatur med',f)
    def f():
        go(p,'tid');fail(p,'1');p.fill('#tidForm [name=hours]','2:30');save(p,'#tidForm');t=toast(p);bar=txt(p,'#netbar');p.reload();w(p,1200);a=txt(p,'#v-tid');fail(p,None);p.evaluate("dispatchEvent(new Event('online'))");w(p,900);r=D(p,'tid');return 'Skickas när' in t and '1 ändring' in bar and '2,5 h' in a and len(r)==1 and r[0]['hours']==2.5 and p.locator('#netbar').count()==0,t,bar,a[:120],r
    T('utan nät: sparas, överlever omladdning, skickas sen',f)
    def f():
        fail(p,'deny');p.fill('#tidForm [name=hours]','7');save(p,'#tidForm');t=toast(p);fail(p,None);return 'Kunde inte spara' in t and 'Tiden är sparad' not in t.split('Kunde')[-1] and len(D(p,'tid'))==1,t
    T('nekad sparning säger inte Sparat',f)
    def f():
        p.click('[data-edtid]');p.fill('#ownForm [name=hours]','3');save(p,'#ownForm');return D(p,'tid')[0]['hours']==3,
    T('tid kan ändras',f)
    ok('inga fel i webbläsaren',not p.errs,p.errs);c.close()

    print('— Växtodling i Skåne, utan djur')
    c,p=ctx(b);org(p,'Slättgården','12','1287',['vaxt'],[],['vaxt','tid'])
    def f():
        plus(p,'Fält','sadd');p.fill('[name=text]','Norra fältet');save(p);return len(D(p,'events'))==1,toast(p)
    T('fältåtgärd går att spara utan skiften',f)
    def f():
        go(p,'vaxt');p.locator('#v-vaxt [data-skimp]').click();p.fill('#ownForm [name=t]','Skifte;Gröda;Areal;Grödkod\n1A;Vete (höst);150,5;4\n2A;Korn (vår);60;2\n3A;Ärter;20;30\n4A;Slåttervall;10;50\n5A;Betesmark;5;52\n5A;dubblett;1;1');save(p,'#ownForm');m=txt(p,'#skMsg');save(p,'#ownForm');x=txt(p,'#v-vaxt');return '5 skiften' in m and '1 rad' in m and '240,50 ha Åker totalt' in x and '210,50 ha Spannmål' in x,m,x[:260]
    T('egna skiften klistras in och summeras rätt',f)
    def f():
        plus(p,'Fält','sadd');L=p.eval_on_selector_all('[name=skiften]','e=>e.map(x=>x.value)');e=p.evaluate("()=>[...document.querySelectorAll('#regForm select')].map(x=>x.value)");p.check('[name=skiften][value="1A"]');p.fill('[name=crop]','Vete (höst)');save(p);return sorted(L)==['1A','2A','3A','4A'] and all(x=='' for x in e) and D(p,'events')[-1]['skiften']==['1A'] and 'seedEko' not in D(p,'events')[-1],L,e,D(p,'events')[-1]
    T('vete, korn och ärter går att välja, inget antas',f)
    def f():
        go(p,'vaxt');p.locator('#v-vaxt [data-skifte=""]').click();p.fill('#ownForm [name=id]','9a');p.fill('#ownForm [name=ha]','2,5');p.fill('#ownForm [name=crop]','Majs');save(p,'#ownForm');return any(x['id']=='9A' for x in D(p,'sam')[0]['fields']),
    T('skifte läggs in för hand',f)
    shot(p,'N_slatt');plus(p,'Fält','sadd');w(p);shot(p,'N_sadd');p.click('[data-close]');p.click('.bnav .plus');w(p);p.click('[data-pick=underlag]');shot(p,'N_underlag')
    ok('inga fel i webbläsaren',not p.errs,p.errs);c.close()

    print('— Årsskiftet')
    c,p=ctx(b,clock='2026-12-31T12:00:00+01:00');org(p,'Årsgård','25','2580',['vaxt','butik','avlopp','krav'],['kott'],['vaxt','tid'],'Kiwa')
    put(p,'docs/a',{'title':'Registreringsbeslut','date':'2024-05-01','cp':'F1','source':'manuell','perm':True});put(p,'docs/b',{'title':'Avloppstillstånd','date':'2026-05-01','cp':'M8','source':'manuell'});put(p,'docs/c',{'title':'Hygienintyg','date':'2025-05-01','cp':'F7','source':'manuell','until':'2027-01-20'})
    put(p,'tid/a',{'date':'2026-12-31','hours':5,'person':'A','act':'x'});put(p,'tid/b',{'date':'2027-01-01','hours':4,'person':'A','act':'x'});put(p,'events/k',{'type':'kontroll','date':'2026-03-01','myn':'KRAV via Kiwa','cp':'A0'})
    p.clock.set_fixed_time('2027-01-02T12:00:00+01:00');p.reload();w(p,1000)
    T('tills vidare och slutdatum gäller nästa år',lambda:(st(p,'F','Registrering')=='Underlag finns' and st(p,'F','hygien')=='Underlag finns',rows(p)))
    def f():
        a=st(p,'M','avlopp');p.locator('.row .main',has_text='avlopp').click();w(p);p.click('[data-docperm]');w(p);return a=='Kontrollera' and st(p,'M','avlopp')=='Underlag finns',a
    T('äldre tillstånd frågas om i stället för Saknas',f)
    def f():go(p,'oversikt');x=txt(p,'#v-oversikt');return 'Hygienintyg Går ut 20 jan' in x,x
    T('Hem påminner om det som går ut',f)
    def f():go(p,'tid');x=txt(p,'#v-tid');return 'denna vecka 9 h' in x,x[:120]
    T('veckan hålls ihop över nyår',f)
    def f():
        go(p,'mer');p.click('[data-mer=ftg]');p.click('[data-guide]');p.fill('[name=ko]','Smak');p.click('#guideForm button[type=submit]');w(p,600);go(p,'revision');p.click('[data-ktab=K]');x=txt(p,'.mmeta');return '1 mar 2026' in x,x
    T('tidigare kontroller finns kvar vid byte av kontrollorgan',f)
    ok('inga fel i webbläsaren',not p.errs,p.errs);c.close()

    print('— Start utan kontakt')
    c,p=ctx(b);org(p,'Testgård','25','2580',['vaxt'],['kott'],['tid']);p.evaluate("indexedDB.deleteDatabase('hgdata')");fail(p,'1');p.reload();w(p,900)
    T('ber inte om nytt företag',lambda:('Ingen kontakt' in txt(p,'#hgLogin') and 'Företagets namn' not in txt(p,'#hgLogin'),txt(p,'#hgLogin')));c.close()

    print('— Företaget med inbyggda kartor (samma kod, publika filer)')
    c,p=ctx(b);org(p,'INBYGGD','04','0482',['vaxt','krav','skog','butik','mobil','kyl','dammar'],['kott'],['vaxt','djur','tid','temp']);w(p,1200);go(p,'vaxt')
    T('skiften och karta fungerar som förut',lambda:('77,25 ha Åker totalt' in txt(p,'#v-vaxt') and p.locator('[data-vmode=karta]').count()==1,txt(p,'#v-vaxt')[:200]))
    p.click('[data-vmode=karta]');w(p,500);ok('kartan ritas',p.locator('#fmap path').count()>50);shot(p,'N_karta')
    p.select_option('[data-ysel]:visible','2024');w(p);T('ärter räknas som åker 2024',lambda:(float(re.search(r'([\d,]+) ha Åker',txt(p,'#v-vaxt')).group(1).replace(',','.'))>68.08,txt(p,'#v-vaxt')[:200]))
    small=[]
    for v in ['oversikt','djur','temp','parm','revision','mer']:
        go(p,v);small+=p.evaluate("()=>[...document.querySelectorAll('section:not(.hide) button')].filter(e=>e.offsetParent&&!e.closest('p')&&e.getBoundingClientRect().height<43).map(e=>e.innerText.slice(0,20)+Math.round(e.getBoundingClientRect().height))")
    ok('tryckytor minst 44',not small,small);go(p,'oversikt');shot(p,'N_hem');go(p,'revision');shot(p,'N_rev')
    ok('inga fel i webbläsaren',not p.errs,p.errs);c.close();b.close()
srv.terminate();print(f'\n{N[0]} godkända, {N[1]} fel');sys.exit(1 if N[1] else 0)
