# Plays chess-quest from start to finish in a real browser and saves pictures in shots/.
# Needs: pip install playwright && playwright install chromium. Start 'npm run dev' first, then: python tools/e2e/chess_quest.py d   (d = desktop, m = phone)
import asyncio,os,sys
from playwright.async_api import async_playwright
U=os.environ.get('BASE','http://localhost:8080')+'/chess-quest/'
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'shots'); os.makedirs(OUT,exist_ok=True); m=(sys.argv[1] if len(sys.argv)>1 else 'd'); shots=set()
async def shot(g,k):
  if k in shots: return
  shots.add(k); await g.wait_for_timeout(200); await g.screenshot(path=f'{OUT}/q_{k}_{m}.png')
async def solve(g,label,stop=None,wrong=False):
  n=0
  while True:
    if stop and n>=stop: return n
    r=await g.evaluate("""()=>{const r=__t.run;if(!r||!r.tasks)return null;const t=r.tasks[r.i];return {i:r.i,k:t.k,id:t.id,sol:t.q&&t.q.sol&&t.q.sol[0],kind:t.q&&t.q.kind,targets:t.targets,need:t.need,ok:t.opts&&t.opts.findIndex(o=>o.ok),at:t.at,ms:t.ms,text:t.text,par:!!t.parade,mini:!!t.minis,tight:!!t.tight,hats:t.m&&Object.keys(t.m.hats).length}}""")
    if not r: return n
    k=r['k']; key=k+('_par' if r['par'] else '_tw' if r['tight'] else '_mini' if r['mini'] else '')+('_h' if r['hats'] else ''); 
    if key not in shots:
      await shot(g,key); o=await g.evaluate("(()=>{const m=document.querySelector('#play main');return [m.scrollHeight-m.clientHeight,m.scrollWidth-m.clientWidth]})()"); print('  ',key,o)
    async def tap(i): await g.locator(f'#play .sqs [data-i="{i}"]').click(force=True,timeout=4000)
    if k=='pick': await g.locator('.opts button').nth(r['ok']).click(force=True,timeout=3000)
    elif k=='tap':
      for i in r['targets'][:r['need']]: await tap(i)
    elif k=='rebuild':
      await g.wait_for_timeout(r['ms']+100)
      for i in r['at']: await tap(i); await g.wait_for_timeout(40)
    elif k=='solve':
      if wrong and r['kind']!='x':
        w=await g.evaluate("(()=>{const q=__t.run.tasks[__t.run.i].q;return Quest.allMoves(q.pos).find(a=>!q.sol.some(s=>s[0]==a[0]&&s[1]==a[1]))})()")
        if w:
          await tap(w[0]); await tap(w[1]); await g.wait_for_timeout(700); await shot(g,'wrong_'+r['kind']); 
          if not await g.evaluate("__t.run"): return n
          await g.wait_for_timeout(1700)
      await tap(r['sol'][0]); await tap(r['sol'][1])
      if r['kind']=='mate2':
        try: await g.wait_for_function("/finish it/.test(document.querySelector('#msg').textContent)",timeout=6000)
        except Exception: print('M2 FAIL',r['id']); return -1
        s=await g.evaluate("""()=>{const b=[...document.querySelectorAll('#play .sqs button')];const M={Pawn:'p',Rook:'r',Knight:'n',Bishop:'b',Queen:'q',King:'k'};const p=Chess.empty();b.forEach(e=>{const a=e.getAttribute('aria-label').match(/(light|dark) (\\w+)/);if(a)p.b[+e.dataset.i]=a[1]=='light'?M[a[2]].toUpperCase():M[a[2]]});return Quest.allMoves(p).find(x=>{const u=Chess.move(p,...x);return Chess.check(u,false)&&Chess.mate(u)})}""")
        await tap(s[0]); await tap(s[1])
      await g.wait_for_timeout(350); await shot(g,'won_'+r['kind'])
    elif k=='room':
      for _ in range(30):
        if await g.locator('.nxt').count(): break
        await g.locator('[data-hint]').click(force=True); z=await g.evaluate("(document.querySelector('#play .sqs .tip')||{dataset:{}}).dataset.i")
        if z is None: print('STUCK',label); return -1
        await tap(z); await g.wait_for_timeout(330)
    try: await g.locator('.nxt').wait_for(timeout=2500)
    except Exception:
      if await g.evaluate("__t.run&&__t.run.i")==r['i']: print('NOT SOLVED',label,r); await g.screenshot(path=OUT+'/fail.png'); await g.evaluate("document.querySelector('[data-x]').click()"); return -1
      n+=1; continue
    n+=1; await g.evaluate("document.querySelector('.nxt')&&document.querySelector('.nxt').click()"); await g.wait_for_timeout(20)
async def close(g,why):
  try: await g.locator('#dlg [data-shut2]').first.click(timeout=4000)
  except Exception: print('no popup',why); await g.screenshot(path=OUT+'/fail.png')
  await g.wait_for_timeout(100)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); c=await b.new_context(bypass_csp=True,viewport={'width':1100,'height':760} if m=='d' else {'width':375,'height':667},color_scheme='light' if m=='d' else 'dark',reduced_motion='no-preference' if m=='d' else 'reduce')
    g=await c.new_page(); g.on('pageerror',lambda e:print('ERR',e)); await g.goto(U); await g.wait_for_timeout(400); await shot(g,'hello'); await g.fill('#hname','Maya'); await g.click('#hf .big'); await g.wait_for_timeout(200); await shot(g,'home')
    for q in range(3):
      await g.evaluate("__t.show('quest')")
      for s in range(5):
        nd=g.locator('[data-node]').nth(s%2 if s<4 else 0); lab=await nd.get_attribute('aria-label'); await nd.click(force=True); await g.wait_for_timeout(100)
        if lab in('Campfire','Mystery'): await shot(g,lab); await g.locator('#c1,[data-ev]').first.click(); await g.wait_for_timeout(60); await close(g,lab)
        else:
          await solve(g,f'quest{q}-{lab}',wrong=(q==0 and lab in('Boss','Trick gate')))
          if lab=='Boss': await g.wait_for_timeout(900); await shot(g,'rescued'); await close(g,'boss')
        await g.wait_for_timeout(80)
        if q==1 and s==2: await shot(g,'mid')
    print('quests',await g.evaluate("[__t.S.qn,__t.S.foes,Object.keys(__t.S.stk),__t.S.pts]"))
    for r in range(3):
      for k in await g.evaluate("__t.KINDS"):
        await g.evaluate("__t.show('pat')"); await g.locator(f'[data-pat={k}]').click(force=True); await solve(g,k+str(r),wrong=(r==0 and m=='d')); 
        if r==0 and k=='kfork': await g.wait_for_timeout(700); await shot(g,'patwin')
        await close(g,k)
    print('patterns',await g.evaluate("Object.values(__t.S.pat).map(x=>x.m).join('')")); await g.evaluate("__t.show('pat')"); await shot(g,'pats')
    for e in ['twin','next','which','mate','build','xray']:
      for r in range(5): await g.evaluate("__t.show('pat')"); await g.locator(f'[data-eye={e}]').click(force=True); await solve(g,e+str(r)); await close(g,e)
    print('eyes',await g.evaluate("JSON.stringify(__t.S.eye)"))
    await g.click('#tabs [data-go=puz]'); await shot(g,'puz')
    for i in range(5): await g.locator(f'[data-day="{i}"]').click(); await solve(g,f'day{i}'); await close(g,'day')
    await g.locator('[data-gift="0"]').click(); await g.wait_for_timeout(600); await close(g,'gift')
    for k in ['maze','two','mix']: await g.locator(f'[data-extra={k}]').click(); await solve(g,k); await close(g,k)
    await g.locator('[data-train]').click(); await solve(g,'train',stop=7); await shot(g,'train')
    for _ in range(3):
      if await g.evaluate("!__t.run"): break
      t=await g.evaluate("(()=>{const t=__t.run.tasks[__t.run.i];return t.k=='pick'?['p',t.opts.findIndex(o=>!o.ok)]:['s',...Quest.allMoves(t.q.pos).find(a=>!t.q.sol.some(s=>s[0]==a[0]&&s[1]==a[1]))]})()")
      if t[0]=='p': await g.locator('.opts button').nth(t[1]).click(force=True); await g.wait_for_timeout(600)
      else: await g.locator(f'#play .sqs [data-i="{t[1]}"]').click(force=True); await g.locator(f'#play .sqs [data-i="{t[2]}"]').click(force=True); await g.wait_for_timeout(2500)
    await g.wait_for_timeout(2300); await shot(g,'trainend'); await close(g,'train')
    print('end',await g.evaluate("[__t.S.train,__t.S.pts,__t.S.solved,__t.S.lv,Object.keys(__t.S.stk).length]"))
    for t in ['book','me','quest','puz','pat']:
      await g.click(f'#tabs [data-go={t}]'); await shot(g,'t_'+t); o=await g.evaluate("[...document.querySelectorAll('#view *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1&&!e.closest('svg')).length"); o and print('overflow',t,o)
    await g.reload(); await g.wait_for_timeout(300); print('reload',await g.evaluate("[__t.S.pts,__t.S.qn]")); await b.close()
asyncio.run(main())
