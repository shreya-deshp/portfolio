import asyncio, json, sys, subprocess, time
from playwright.async_api import async_playwright
B='http://localhost:4173'
fails=[]; passes=0
def ok(c,msg):
    global passes
    if c: passes+=1
    else: fails.append(msg); print('FAIL',msg,flush=True)
PAGES=['/','/work/','/playground/','/about/','/resume/','/contact/']+[f'/work/{s}/' for s in ['trace','point-of-departure','national-gallery-of-art','weather-gov','pre-faint']]+[f'/playground/{s}/' for s in ['tolerance-poster','arabic-type','book-spread','spectral']]
path=lambda p: p.url.replace(B,'').split('#')[0]
async def settle(p): await p.wait_for_timeout(900)

async def main():
  async with async_playwright() as pw:
    br=await pw.chromium.launch()
    errors=[]
    async def new(**kw):
        c=await br.new_context(**{'viewport':{'width':1440,'height':900},**kw}); p=await c.new_page()
        p.on('console',lambda m: errors.append((p.url,m.text)) if m.type in('error','warning') else None)
        p.on('pageerror',lambda e: errors.append((p.url,str(e))))
        return c,p
    c,p=await new()
    await p.goto(B+'/'); await settle(p); await p.wait_for_timeout(800)
    ok(await p.evaluate("document.documentElement.classList.contains('intro')"),'intro shows on first visit')
    ok(await p.evaluate("document.activeElement.classList.contains('enter')"),'intro focuses Enter')
    ok(await p.evaluate("document.getElementById('page').hasAttribute('inert')"),'page inert behind intro')
    await p.mouse.move(420,330); await p.wait_for_timeout(500); await p.screenshot(path='/tmp/s_intro.png')
    await p.keyboard.press('Enter'); await p.wait_for_timeout(330); await p.screenshot(path='/tmp/s_mid.png')
    await settle(p); await p.screenshot(path='/tmp/s_home.png')
    ok(not await p.evaluate("document.documentElement.classList.contains('intro')"),'intro gone after Enter')
    ok(await p.evaluate("!document.getElementById('page').hasAttribute('inert')"),'page usable after intro')
    async def press(k,want,label=None):
        await p.keyboard.press(k); await settle(p)
        ok(path(p)==want,f'{k} -> {want} (got {path(p)})')
        ok(await p.evaluate("document.activeElement.tagName")=='H1',f'{k} focuses h1 (got {await p.evaluate("document.activeElement.outerHTML.slice(0,60)")})')
    for k,w in [('w','/work/'),('p','/playground/'),('a','/about/'),('r','/resume/'),('c','/contact/'),('W','/work/')]:
        await press(k,w)
        cur=await p.locator('nav#nav a.page[aria-current=page]').all_inner_texts()
        ok(len(cur)==1,f'{k}: one active nav item {cur}')
    # H (and "Home" in the menu) is the opening screen with the name, from any page
    intro="document.documentElement.classList.contains('intro')"
    await p.keyboard.press('h'); await settle(p)
    ok(path(p)=='/' and await p.evaluate(intro) and await p.evaluate("document.activeElement.classList.contains('enter')"),'h shows the opening screen')
    await p.keyboard.press('h'); await settle(p); ok(await p.evaluate(intro),'h stays on the opening screen')
    await p.keyboard.press('Enter'); await p.wait_for_timeout(1500); ok(not await p.evaluate(intro),'Enter goes on to the home page')
    await p.keyboard.press('h'); await settle(p); ok(await p.evaluate(intro),'h on the home page shows the opening screen')
    await p.keyboard.press('a'); await settle(p); ok(path(p)=='/about/' and not await p.evaluate(intro),'shortcut leaves the opening screen')
    await p.locator('#nav a.page',has_text='Home').click(); await settle(p); ok(path(p)=='/' and await p.evaluate(intro),'menu Home shows the opening screen')
    await p.keyboard.press('w'); await settle(p); ok(path(p)=='/work/','back to UX design')
    # help panel
    await p.keyboard.press('Shift+?'); await p.wait_for_timeout(200)
    ok(await p.evaluate("document.querySelector('dialog.help:not(.mail)').open"),'? opens help')
    await p.screenshot(path='/tmp/s_help.png')
    await p.keyboard.press('Shift+?'); await p.wait_for_timeout(200)
    ok(not await p.evaluate("document.querySelector('dialog.help:not(.mail)').open"),'? closes help')
    await p.keyboard.press('Shift+?'); await p.keyboard.press('Escape'); await p.wait_for_timeout(200)
    ok(not await p.evaluate("document.querySelector('dialog.help:not(.mail)').open"),'Esc closes help')
    await p.keyboard.press('Shift+?'); await press('a','/about/')
    ok(not await p.evaluate("document.querySelector('dialog.help:not(.mail)').open"),'shortcut from help closes it')
    # modifiers
    for k in ['Control+w','Control+h','Alt+r','Meta+c','Control+p']:
        await p.keyboard.press(k); await p.wait_for_timeout(250)
        ok(path(p)=='/about/',f'{k} ignored')
    # text fields
    for html in ['<input id=t>','<textarea id=t></textarea>','<div id=t contenteditable=true>x</div>','<select id=t><option>a</option><option>w</option></select>']:
        await p.evaluate("h=>{document.getElementById('t')?.remove();document.querySelector('main').insertAdjacentHTML('beforeend',h)}",html)
        await p.focus('#t'); 
        for k in 'whcrpg': await p.keyboard.press(k)
        await p.keyboard.press('Shift+?'); await p.wait_for_timeout(300)
        ok(path(p)=='/about/' and not await p.evaluate("document.querySelector('dialog.help:not(.mail)').open"),f'typing ignored in {html[:12]}')
    await p.evaluate("document.getElementById('t').remove()")
    # disable
    await p.click('.help-btn'); await p.get_by_label('Single-key shortcuts').uncheck(); await p.keyboard.press('Escape')
    await p.keyboard.press('w'); await p.wait_for_timeout(400); ok(path(p)=='/about/','shortcuts off')
    await p.reload(); await settle(p); await p.keyboard.press('w'); await p.wait_for_timeout(400); ok(path(p)=='/about/','off persists')
    await p.click('.help-btn'); await p.get_by_label('Single-key shortcuts').check(); await p.click('dialog[open] .close')
    await press('w','/work/')
    # history + cards + case study
    await p.go_back(); await settle(p); ok(path(p)=='/about/','back button')
    await p.go_forward(); await settle(p); ok(path(p)=='/work/','forward button')
    await p.locator('#p-trace').hover(); await p.wait_for_timeout(500); await p.screenshot(path='/tmp/s_hover.png')
    ok(await p.evaluate("document.documentElement.dataset.cursorState")=='label','cursor label over card')
    await p.mouse.move(60,700); await p.wait_for_timeout(400)
    ok(await p.evaluate("[document.documentElement.dataset.cursorState, document.querySelector('.cursor-ring span').textContent]")==['',''],'plain dot and ring over blank space')
    ok(await p.evaluate("getComputedStyle(document.querySelector('.cursor-ring'),'::before').width")=='34px','ring is round over blank space')
    await p.locator('nav#nav a.page').first.hover(); await p.wait_for_timeout(300)
    ok(await p.evaluate("document.documentElement.dataset.cursorState")=='link','ring grows over links')
    await p.locator('#p-trace h2 a').click(); await settle(p); ok(path(p)=='/work/trace/','card opens case')
    await p.go_back(); await settle(p)
    for part in ['figure','.card-top','p:not(.card-top)']:
        box=await p.locator(f'#p-trace {part}').bounding_box()
        await p.mouse.click(box['x']+box['width']/2,box['y']+box['height']/2); await settle(p)
        ok(path(p)=='/work/trace/',f'whole card opens case ({part})')
        await p.go_back(); await settle(p)
    await p.locator('#p-trace h2 a').click(); await settle(p)
    await p.screenshot(path='/tmp/s_case.png')
    await p.get_by_role('link',name='Iterations',exact=True).click(); await p.wait_for_timeout(1200)
    ok(await p.evaluate("document.activeElement.id")=='iterations','TOC moves focus')
    ok(await p.locator('.toc a[aria-current]').inner_text()=='Iterations','TOC highlights section')
    ok(await p.evaluate("new DOMMatrix(getComputedStyle(document.querySelector('.progress')).transform).a")>0.3,'progress bar moves')
    await p.locator('.right .step').first.click(); await settle(p); ok(path(p)=='/work/national-gallery-of-art/','next project')
    ok(await p.evaluate("scrollY")<50,'next starts at top')
    await p.keyboard.press('g'); ok(await p.evaluate("document.documentElement.classList.contains('grid-on')"),'g grid on')
    await p.keyboard.press('Escape'); ok(not await p.evaluate("document.documentElement.classList.contains('grid-on')"),'esc grid off')
    async def home():
        await p.keyboard.press('h'); await settle(p); await p.keyboard.press('Escape'); await p.wait_for_timeout(1500)
    await home()
    ok('you are here' not in (await p.content()).lower(),'entrance words removed')
    await p.locator('#nav .sub a',has_text='Spectral Exploration').click(); await p.wait_for_timeout(1500)
    ok(path(p)=='/playground/spectral/','page list opens the project page')
    ok(await p.title()=='Spectral Exploration · Shreya Deshpande','project tab title')
    await p.keyboard.press('p'); await settle(p)
    ok(await p.locator('main .card').count()==4 and await p.locator('main .card a[target=_blank]').count()==0,'playground cards stay on the site')
    await p.locator('#p-book-spread figure').click(force=True); await settle(p)
    ok(path(p)=='/playground/book-spread/','whole playground card opens its page')
    await p.locator('.right .step').first.click(); await settle(p); ok(path(p)=='/playground/spectral/','next stays in playground')
    await home()
    ok(await p.title()=='Shreya Deshpande Portfolio','home tab title')
    await p.keyboard.press('w'); await settle(p)
    ok(await p.locator('main .card').count()==6,'UX design lists every project')
    await p.locator('#nav .sub a',has_text='EpiMonitor').click(); await p.wait_for_timeout(1500)
    ok(await p.evaluate("document.activeElement.id")=='p-pre-faint' and path(p)=='/work/','page list scrolls to card')
    await home()
    ok(await p.locator('main .card').count()==3,'home shows three picked projects')
    await p.evaluate("scrollTo(0,0)")
    # back button and the locked card
    c2,q=await new(); await q.add_init_script("sessionStorage.setItem('introSeen','1')")
    for here,parent in (('/work/trace/','/work/'),('/playground/spectral/','/playground/')):
        await q.goto(B+here); await settle(q)
        await q.click('.back-btn'); await settle(q); ok(path(q)==parent,'back goes to the main list from '+here)
    await q.goto(B+'/work/trace/'); await settle(q)
    await q.locator('.pager a',has_text='Next').first.click(); await settle(q)
    await q.click('.back-btn'); await settle(q); ok(path(q)=='/work/','back after Next still goes to the main list')
    for main in ('/','/work/','/playground/','/about/','/resume/','/contact/'):
        await q.goto(B+main); await settle(q); ok(await q.locator('.back-btn').count()==0,'no back button on '+main)
    await q.goto(B+'/work/'); await settle(q)
    await q.locator('#explanatory-ai').scroll_into_view_if_needed(); await q.locator('#explanatory-ai figure').hover(); await q.wait_for_timeout(500)
    ok(await q.evaluate("document.documentElement.dataset.cursorState")=='lock','lock cursor over unpublished work')
    await c2.close()
    # About: the play window and the coffee shop popup
    c2,q=await new(); await q.add_init_script("sessionStorage.setItem('introSeen','1')"); await q.goto(B+'/about/'); await settle(q)
    fits="(()=>{const a=document.querySelector('.arcade').getBoundingClientRect();return [...document.querySelectorAll('.kit button')].every(b=>b.getBoundingClientRect().bottom<=a.bottom)})()"
    ok(await q.evaluate(fits),'paint colors and brushes are not cut off')
    await q.get_by_role('button',name='Row',exact=True).click(); await q.locator('.board:visible button.play').click()
    await q.wait_for_selector('.board:visible .panel-card h3:text("Splash! You hit something.")',timeout=30000); ok(True,'sitting still in the boat ends the run')
    await q.get_by_role('button',name='Coffee',exact=True).click()
    ok(await q.locator('.mug').get_attribute('data-drink')=='cortado','first drink')
    await q.get_by_role('button',name='Skip drink').click(); ok(await q.locator('.mug').get_attribute('data-drink')=='lavender','each drink has its own cup')
    hold=q.get_by_role('button',name='Hold to pour'); await hold.scroll_into_view_if_needed(); await hold.hover()
    await q.mouse.down(); await q.wait_for_timeout(400); await q.mouse.up(); await q.wait_for_timeout(200)
    ok(await q.locator('.pour .score').inner_text()=='Not quite full!','letting go early fails and the result stays')
    await q.get_by_role('button',name='Retry').click(); ok(await hold.count()==1,'coffee retry')
    await q.get_by_role('button',name='Bike',exact=True).click(); await q.locator('.board:visible button.play').click()
    await q.wait_for_selector('.board:visible .panel-card h3:text("Oof, you crashed!")',timeout=20000); ok(True,'bike crash shows retry')
    await q.locator('.board:visible button.play').click(); ok(await q.locator('.board:visible .panel-card').count()==0,'bike retry')
    await q.get_by_role('button',name='Full screen').click(); await q.wait_for_timeout(500); ok(await q.locator('.arcade.big').count()==1,'full screen on')
    await q.get_by_role('button',name='Exit full screen').click(); await q.wait_for_timeout(500); ok(await q.locator('.arcade.big').count()==0,'full screen off')
    await q.get_by_role('button',name='Know a good coffee shop?').click(); await q.keyboard.press('w'); await q.wait_for_timeout(400)
    ok(path(q)=='/about/' and await q.locator('dialog.mail[open]').count()==1,'coffee popup opens and keeps the keys')
    await c2.close()
    # replay
    await home(); await p.click('.brand'); await p.wait_for_timeout(300)
    ok(await p.evaluate("document.documentElement.classList.contains('intro')"),'name replays intro')
    await p.keyboard.press('Escape'); await settle(p); await p.wait_for_timeout(600)
    ok(not await p.evaluate("document.documentElement.classList.contains('intro')"),'Esc leaves intro')
    await p.reload(); await settle(p); ok(not await p.evaluate("document.documentElement.classList.contains('intro')"),'intro once per session')
    # keyboard only tab
    await p.keyboard.press('Tab')
    ok('Skip' in await p.evaluate("document.activeElement.textContent"),'skip link first')
    seen=[]
    for i in range(14):
        await p.keyboard.press('Tab'); seen.append(await p.evaluate("(()=>{const e=document.activeElement;const s=getComputedStyle(e);return [e.textContent.trim().slice(0,25)||e.ariaLabel, s.outlineStyle!=='none']})()"))
    ok(all(v for _,v in seen),f'visible focus on tab stops {seen}')
    await c.close()
    # intro shortcut
    c,p=await new(); await p.goto(B+'/'); await settle(p); await p.keyboard.press('a'); await settle(p)
    ok(path(p)=='/about/','shortcut from intro'); ok(not await p.evaluate("document.documentElement.classList.contains('intro')"),'intro closed by shortcut'); await c.close()
    c,p=await new(); await p.goto(B+'/'); await settle(p); await p.click('.intro-actions a[href="/resume/"]'); await settle(p); ok(path(p)=='/resume/','intro link'); await c.close()
    c,p=await new(); await p.goto(B+'/'); await settle(p); await p.mouse.wheel(0,200); await p.wait_for_timeout(1500); ok(not await p.evaluate("document.documentElement.classList.contains('intro')"),'scroll leaves intro'); await c.close()
    # reduced motion
    c,p=await new(reduced_motion='reduce'); await p.goto(B+'/'); await settle(p)
    ok(not await p.evaluate("document.documentElement.classList.contains('intro')"),'reduced motion skips intro')
    await p.keyboard.press('w'); await settle(p); ok(path(p)=='/work/','nav with reduced motion'); await c.close()
    # About photo pile
    c,p=await new(); await c.add_init_script("sessionStorage.setItem('introSeen','1')"); await p.goto(B+'/about/'); await settle(p)
    num=p.locator('.caption small').first; ok(await num.inner_text()=='1/8','pile starts at first photo')
    await p.locator('.pile').click(); ok(await num.inner_text()=='2/8','pile click goes to next')
    await p.keyboard.press('ArrowLeft'); ok(await num.inner_text()=='1/8','pile left arrow goes back')
    await p.keyboard.press('ArrowLeft'); ok(await num.inner_text()=='8/8' and path(p)=='/about/','pile wraps and stays on page'); await c.close()
    # all pages: desktop + mobile
    for name,kw in [('desk',{}),('tablet',{'viewport':{'width':900,'height':1100}}),('mob',{'viewport':{'width':375,'height':740},'is_mobile':True,'has_touch':True}),('tiny',{'viewport':{'width':320,'height':640},'is_mobile':True,'has_touch':True})]:
        c,p=await new(**kw); await c.add_init_script("sessionStorage.setItem('introSeen','1')")
        links=set()
        for u in PAGES:
            r=await p.goto(B+u); await p.wait_for_load_state('networkidle'); ok(r.status==200,u+' status')
            over=await p.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth")
            ok(over<=0,f'{name} {u} overflow {over}')
            await p.evaluate("async()=>{for(const i of document.images){i.loading='eager';await i.decode().catch(()=>{})}}")
            bad=await p.evaluate("[...document.images].filter(i=>!i.naturalWidth).map(i=>i.src)"); ok(not bad,f'{u} broken {bad}')
            ok(await p.locator('h1:visible').count()==1,f'{u} one h1')
            sizes=await p.evaluate("[...new Set([...document.querySelectorAll('#page *')].filter(e=>e.offsetParent!==null&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())).map(e=>getComputedStyle(e).fontSize))]")
            ok(set(sizes)<={'12.8px','16.6px','19px','22.6px'},f'{name} {u} type sizes {sizes}')
            links|=set(await p.evaluate("[...document.querySelectorAll('a[href^=\"/\"]')].map(a=>a.getAttribute('href'))"))
            if name in('desk','mob'):
                await p.screenshot(path=f'/tmp/{name}_{u.strip("/").replace("/","_") or "home"}.png',full_page=True)
        for l in links:
            r=await p.request.get(B+l); ok(r.status==200,f'link {l} {r.status}')
        if name=='mob':
            await p.goto(B+'/'); await p.click('.menu-btn'); await p.wait_for_timeout(200); await p.screenshot(path='/tmp/s_menu.png')
            ok(await p.locator('#nav a.page:visible').count()==6,'mobile menu shows 6')
            await p.keyboard.press('Escape'); await p.wait_for_timeout(200); ok(await p.locator('#nav a.page:visible').count()==0,'Esc closes menu')
            await p.click('.menu-btn'); await p.click('#nav a.page[href="/about/"]'); await settle(p); ok(path(p)=='/about/' and await p.locator('#nav a.page:visible').count()==0,'menu navigates and closes')
        await c.close()
    c,p=await new(viewport={'width':375,'height':740},is_mobile=True,has_touch=True); await p.goto(B+'/'); await settle(p); await p.wait_for_timeout(900); await p.screenshot(path='/tmp/s_intro_mob.png')
    await p.tap('.enter'); await p.wait_for_timeout(1800); ok(not await p.evaluate("document.documentElement.classList.contains('intro')"),'tap Enter'); await c.close()
    await br.close()
  print('passed',passes,'failed',len(fails))
  print('console:',json.dumps(errors[:15],indent=1))
srv=subprocess.Popen([sys.executable,'-m','http.server','4173','--directory','out'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(1)
try: asyncio.run(main())
finally: srv.terminate()
