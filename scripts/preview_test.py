import asyncio, subprocess, sys, time
from playwright.async_api import async_playwright
B='http://localhost:4174/'
async def main():
  async with async_playwright() as pw:
    br=await pw.chromium.launch(); c=await br.new_context(viewport={'width':1440,'height':900}); p=await c.new_page(); err=[]
    p.on('console',lambda m: err.append(m.text) if m.type=='error' else None); p.on('pageerror',lambda e: err.append(str(e)))
    await p.goto(B); await p.wait_for_timeout(1500); await p.keyboard.press('Enter'); await p.wait_for_timeout(1500)
    for k in 'wparch':
      await p.keyboard.press(k); await p.wait_for_timeout(900)
      print(k, await p.locator('main h1').inner_text(), await p.evaluate('document.activeElement.tagName'))
    await p.locator('#p-trace h2 a').click(); await p.wait_for_timeout(1000); print(p.url.replace(B,''), await p.locator('main h1').inner_text())
    print('broken', await p.evaluate("async()=>{for(const i of document.images){i.loading='eager';await i.decode().catch(()=>{})}return [...document.images].filter(i=>!i.naturalWidth).length}"))
    await p.go_back(); await p.wait_for_timeout(900); print('back', await p.locator('main h1').inner_text())
    print('font', await p.evaluate("[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family+' '+f.unicodeRange.slice(0,12))"), 'errors', err)
    await br.close()
srv=subprocess.Popen([sys.executable,'-m','http.server','4174','--directory','preview/dist'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(1)
try: asyncio.run(main())
finally: srv.terminate()
