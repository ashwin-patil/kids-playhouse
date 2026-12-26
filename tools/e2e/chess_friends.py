# Plays chess-friends from start to finish in a real browser and saves pictures in shots/.
# Needs: pip install playwright && playwright install chromium. Start 'npm run dev' first, then: python tools/e2e/chess_friends.py d   (d = desktop, m = phone)
import asyncio,os,sys
from playwright.async_api import async_playwright
U=os.environ.get('BASE','http://localhost:8080')+'/chess-friends/'
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'shots'); os.makedirs(OUT,exist_ok=True)
shots={}
async def solve(g,label):
  # solve every task of the running activity through real pointer input
  n=0
  while True:
    r=await g.evaluate("""()=>{const r=__t.run;if(!r||!r.tasks)return null;const t=r.tasks[r.i];const q=t.q||{};return {i:r.i,n:r.tasks.length,k:t.k,sol:q.sol&&q.sol[0],allow:q.allow,targets:t.targets,need:t.need,ok:t.opts&&t.opts.findIndex(o=>o.ok),at:t.at,ms:t.ms,ps:t.ps,big:t.big,from:q.from,text:t.text}}""")
    if not r: return n
    key=r['k']+('_b' if r['k']=='pick' and await g.locator('.k-pick .bd').count() else '')+('_g' if r['big'] else '')
    if key not in shots:
      shots[key]=1; await g.wait_for_timeout(150); await g.screenshot(path=f'{OUT}/k_{key}_{(sys.argv[1] if len(sys.argv)>1 else 'd')}.png')
      o=await g.evaluate("(()=>{const m=document.querySelector('#play main');return [m.scrollHeight-m.clientHeight,m.scrollWidth-m.clientWidth]})()"); print('  shot',key,'scroll',o)
    k=r['k']
    async def tap(i): await g.locator(f'#play .sqs [data-i="{i}"]').click(force=True,timeout=3000)
    if k=='pick': await g.locator('.opts button').nth(r['ok']).click(timeout=3000,force=True)
    elif k=='tap':
      for i in r['targets'][:r['need']]: await tap(i)
    elif k=='flash': await g.wait_for_timeout(r['ms']+150); await tap(r['at'])
    elif k=='pairs':
      c=await g.evaluate("[...document.querySelectorAll('.cards button svg')].map(s=>s.innerHTML.replace(/#[0-9A-Fa-f]{6}/g,''))")
      done=set()
      for i in range(len(c)):
        for j in range(i+1,len(c)):
          if c[i]==c[j] and i not in done and j not in done:
            done|={i,j}; await g.locator('.cards button').nth(i).click(); await g.locator('.cards button').nth(j).click()
    elif k=='move': await tap(r['sol'][0]); await tap(r['sol'][1])
    elif k=='walk':
      for _ in range(16):
        if await g.locator('.nxt').count(): break
        await g.locator('[data-hint]').click(timeout=3000,force=True)
        z=await g.evaluate("(document.querySelector('#play .sqs .tip')||{dataset:{}}).dataset.i"); sel=await g.evaluate("(document.querySelector('#play .sqs .sel')||{dataset:{}}).dataset.i")
        if z is None: print('STUCK',label,r['text']); await g.screenshot(path=OUT+'/stuck.png'); break
        await tap(z); await g.wait_for_timeout(330)
    elif k=='trace':
      pts=await g.evaluate("""()=>{const S=document.querySelector('.over.live'),b=S.getBoundingClientRect(),v=S.viewBox.baseVal.width;return [...S.querySelectorAll('.ink')].map(p=>{const L=p.getTotalLength(),o=[];for(let i=0;i<=40;i++){const q=p.getPointAtLength(L*i/40);o.push([b.left+q.x/v*b.width,b.top+q.y/v*b.height])}return o})}""")
      for st in pts:
        await g.mouse.move(*st[0]); await g.mouse.down()
        for p in st[1:]: await g.mouse.move(*p)
        await g.mouse.up()
    try: await g.locator('.nxt').wait_for(timeout=2500)
    except Exception:
      if (await g.evaluate("__t.run&&__t.run.i"))==r['i']: print('NOT SOLVED',label,r['k'],r['text'],r['sol']); await g.screenshot(path=f'{OUT}/fail.png'); await g.evaluate("document.querySelector('[data-x]').click()"); return -1
      n+=1; continue
    n+=1
    await g.evaluate("document.querySelector('.nxt')&&document.querySelector('.nxt').click()")
    await g.wait_for_timeout(20)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); m=(sys.argv[1] if len(sys.argv)>1 else 'd')
    c=await b.new_context(bypass_csp=True,viewport={'width':1100,'height':760} if m=='d' else {'width':375,'height':667},color_scheme='light' if m=='d' else 'dark',reduced_motion='no-preference' if m=='d' else 'reduce')
    g=await c.new_page(); g.on('pageerror',lambda e:print('ERR',e)); g.on('console',lambda x:print('LOG',x.text) if x.type=='error' and 'ERR_' not in x.text else None)
    await g.goto(U); await g.click('#hf .big'); tot=0
    for id in await g.evaluate("__t.FLAT.map(s=>s.id)"):
      await g.locator(f'.stop[data-step="{id}"]').click(force=True); tot+=await solve(g,id)
      if not await g.locator('#dlg .reveal').count(): print('no reward',id)
      elif id=='1-0': await g.wait_for_timeout(900); await g.screenshot(path=f'{OUT}/k_award_{m}.png')
      if await g.evaluate("dlg.open"): await g.locator('#dlg [data-shut2]').click(); await g.wait_for_timeout(100)
    print('lessons done, tasks',tot, await g.evaluate("[__t.S.pts,Object.keys(__t.S.stk).length]")); await g.screenshot(path=f'{OUT}/k_mapdone_{m}.png')
    for i in range(6):
      for l in range(3):
        await g.click('#tabs [data-go=eye]'); await g.locator(f'[data-eye="{i}"][data-l="{l}"]').click(); await solve(g,f'eye{i}-{l}'); await g.locator('#dlg [data-shut2]').click(); await g.wait_for_timeout(100)
    print('eyes', await g.evaluate("__t.S.eye"))
    await g.click('#tabs [data-go=today]')
    for i in range(3): await g.locator(f'[data-puz="{i}"]').click(); await solve(g,f'puz{i}'); await g.locator('#dlg [data-shut2]').click(); await g.wait_for_timeout(100)
    await g.locator('[data-gift="1"]').click(); await g.locator('#dlg [data-shut2]').click(timeout=3000)
    seen=[]
    for q in range(4):
      await g.click('#tabs [data-go=quest]'); seen.append(await g.locator('.qb h2').inner_text()); await g.locator('[data-quest]').click()
      for _ in range(6):
        if await g.evaluate("dlg.open"): break
        await solve(g,f'quest{q}'); await g.wait_for_timeout(60)
      await g.locator('#dlg [data-shut2]').click(timeout=3000)
    print('quests',seen, await g.evaluate("[__t.S.adv.n,__t.S.pts,Object.keys(__t.S.stk).length]"))
    for mode,bot in [('pawns',0),('full',0)]:
      await g.click('#tabs [data-go=eye]'); await g.locator(f'[data-mode={mode}]').click(); await g.locator(f'[data-bot="{bot}"]').click(); await g.locator('[data-game=new]').click()
      for t in range(90):
        if await g.evaluate("dlg.open"): break
        try:
          await g.wait_for_function("dlg.open||document.querySelector('#msg')&&!/think|my turn/.test(document.querySelector('#msg').textContent)",timeout=8000)
          if await g.evaluate("dlg.open"): break
          await g.click('#gh',timeout=2000); mv=await g.evaluate("[...document.querySelectorAll('#play .tip')].map(e=>[+e.dataset.i,!!e.querySelector('.pc')&&/light/.test(e.getAttribute('aria-label'))]).sort((a,b)=>b[1]-a[1]).map(x=>x[0])")
          if len(mv)<2: await g.wait_for_timeout(300); continue
          for i in mv: await g.locator(f'#play .sqs [data-i="{i}"]').click(force=True)
          await g.wait_for_timeout(300)
          if t==5: await g.screenshot(path=f'{OUT}/k_game{mode}_{m}.png')
        except Exception as e:
          if await g.evaluate("dlg.open"): break
          print('game exc',str(e)[:120]); break
      print(mode,'moves',t, await g.evaluate("[document.querySelector('#dlg h2')?.textContent,__t.S.wins]"))
      if await g.evaluate("dlg.open"): await g.locator('#dlg [data-shut2]').click(); await g.wait_for_timeout(100)
      elif await g.locator('#play [data-x]').count(): await g.locator('#play [data-x]').click()
    await g.reload(); await g.wait_for_timeout(300); print('after reload', await g.evaluate("[__t.S.pts,Object.keys(__t.S.done).length]"))
    await b.close()
asyncio.run(main())
