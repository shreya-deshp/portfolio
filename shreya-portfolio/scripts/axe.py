import asyncio, subprocess, sys, time
from playwright.async_api import async_playwright
B='http://localhost:4173'
PAGES=['/','/work/','/playground/','/about/','/resume/','/contact/']+[f'/work/{s}/' for s in ['trace','point-of-departure','national-gallery-of-art','weather-gov','pre-faint']]
async def main():
  async with async_playwright() as pw:
    br=await pw.chromium.launch()
    for vw,vh in [(1440,900),(375,740)]:
      c=await br.new_context(viewport={'width':vw,'height':vh},reduced_motion='reduce'); p=await c.new_page()
      for u in PAGES:
        await p.goto(B+u); await p.add_script_tag(path='node_modules/axe-core/axe.min.js')
        r=await p.evaluate("async()=>(await axe.run()).violations.map(v=>[v.id,v.impact,v.nodes.length,v.nodes[0].target.join(' ')])")
        if r: print(vw,u,r)
        if u=='/':
          await p.click('.help-btn') if vw>760 else None
          if vw>760:
            r=await p.evaluate("async()=>(await axe.run()).violations.map(v=>[v.id,v.impact,v.nodes[0].target.join(' ')])"); print('help',r); await p.keyboard.press('Escape')
      await c.close()
    c=await br.new_context(viewport={'width':1440,'height':900}); p=await c.new_page()
    await p.goto(B+'/'); await p.wait_for_timeout(1500); await p.add_script_tag(path='node_modules/axe-core/axe.min.js')
    print('intro',await p.evaluate("async()=>(await axe.run()).violations.map(v=>[v.id,v.impact,v.nodes[0].target.join(' ')])"))
    await p.keyboard.press('Enter'); await p.wait_for_timeout(1500); await p.screenshot(path='/tmp/a_home.png')
    await p.keyboard.press('w'); await p.wait_for_timeout(900); await p.screenshot(path='/tmp/a_work.png')
    await p.mouse.wheel(0,3300); await p.wait_for_timeout(900); await p.screenshot(path='/tmp/a_pf.png')
    await c.close()
    c=await br.new_context(viewport={'width':375,'height':740},is_mobile=True,has_touch=True); p=await c.new_page()
    await p.goto(B+'/work/trace/'); await p.wait_for_timeout(600); await p.screenshot(path='/tmp/a_mob.png')
    await br.close()
srv=subprocess.Popen([sys.executable,'-m','http.server','4173','--directory','out'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(1)
try: asyncio.run(main())
finally: srv.terminate()
