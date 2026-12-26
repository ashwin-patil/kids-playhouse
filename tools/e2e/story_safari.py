# Plays story-safari from start to finish in a real browser and saves pictures in shots/.
# Needs: pip install playwright && playwright install chromium. Start 'npm run dev' first, then: python tools/e2e/story_safari.py d   (d = desktop, m = phone, t = tablet)
import asyncio,os,sys
from playwright.async_api import async_playwright
U=os.environ.get('BASE','http://localhost:8080')+'/story-safari/'
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'shots'); os.makedirs(OUT,exist_ok=True)
M=sys.argv[1] if len(sys.argv)>1 else 'd'; W,H={'d':(1100,760),'m':(375,667),'t':(1180,820)}[M]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); c=await b.new_context(bypass_csp=True,viewport={'width':W,'height':H},reduced_motion='no-preference' if M=='d' else 'reduce'); g=await c.new_page(); g.on('pageerror',lambda e:print('ERR',e)); g.set_default_timeout(6000)
    async def shot(k): await g.wait_for_timeout(90); await g.screenshot(path=f'{OUT}/ss_{k}_{M}.png')
    async def close(): await g.locator('#dlg [data-shut2]').click(); await g.wait_for_timeout(80)
    async def wide(k):
      o=await g.evaluate("[...document.querySelectorAll('#play main *, #view *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1&&!e.closest('svg')&&!e.closest('.line')).length"); o and print('overflow',k,o)
    await g.goto(U); await g.wait_for_timeout(300); await shot('hello'); await g.fill('#hname','Max'); await g.click('#hf .big'); await shot('home'); await g.click('[data-gift]'); await g.click('#rs'); await shot('riddle'); await g.click('#rs'); await g.wait_for_timeout(250); print('gift gone:',await g.locator('[data-gift]').count()==0)
    for si,s in enumerate(await g.evaluate("STORIES.map(s=>({id:s.id,w:Object.keys(s.words),ask:s.ask,n:s.pages.length}))")):
      for rnd in ([0,1] if si<2 else [0]):
        await g.evaluate("__t.show('read')"); await g.locator(f'.cover[data-story={s["id"]}]').click(); k=0
        while await g.locator('.reader').count():
          while await g.locator('.gem:not(.got)').count(): await g.locator('.gem:not(.got)').first.click()
          if rnd==0: await shot(f'p_{s["id"]}_{k}'); await wide(s['id'])
          if k==0 and si==0: await g.locator('.gem, .w').nth(3).click(); await shot('word')
          k+=1
          if await g.locator('[data-to]').count(): await g.locator('[data-to]').nth(rnd).click()
          else: await g.click('#nx')
        for qi,q in enumerate(s['ask']):
          if si==0 and rnd==0 and qi==0: await g.locator('.opt',has_text=q['o'][1]).click(); await shot('q_wrong')
          if 'q' in q: await g.locator('.opt',has_text=q['o'][0]).first.click()
          elif 'find' in q:
            if si==0 and rnd==0: await g.locator('.sen').first.click(); await g.wait_for_timeout(100)
            await g.locator('.sen',has_text=q['s']).click()
          else:
            for t in q['order']: await g.locator('.opt',has_text=t).click()
          if si==1: await shot(f'q{qi}')
          await g.click('#go')
        await g.wait_for_timeout(300 if M!='d' else 900); si==0 and await shot(f'award{rnd}'); await close()
    print('stories',await g.evaluate("JSON.stringify(Object.fromEntries(Object.entries(__t.S.done).map(([k,v])=>[k,[v.n,v.b,v.p.length]])))"),await g.evaluate("[__t.S.read,Object.keys(__t.S.words).length,__t.S.pts]"))
    await g.click('#tabs [data-go=clue]'); await shot('clue'); await g.locator('.hero [data-case]').click()
    for n in range(14):
      if n==0: await shot('case1'); i=await g.evaluate("__t.run.c.i"); await g.locator('.line button').nth((i+1)%4).click(); await shot('case_wrong')
      i=await g.evaluate("__t.run.c.i"); await wide('case')
      if n==13: await shot('case5')
      await g.locator('.line button').nth(i).click(); await g.click('#nc')
    await g.click('[data-x]'); print('clue level',await g.evaluate("[__t.S.clue,__t.S.solved]"))
    await g.click('#tabs [data-go=word]'); await shot('words'); await g.click('[data-words]')
    for n in range(5): w=await g.evaluate("__t.run.w"); n<2 and await shot(f'wg{n}'); await g.locator(f'.opt[data-k="{w}"]').click(); await g.click('#go')
    await close(); await g.click('[data-build]')
    for n in range(6):
      pt=await g.evaluate("__t.run.part"); await g.locator(f'.opt[data-k="{pt}"]').click(); n==0 and await shot('build'); await g.click('#go')
    await close(); await g.click('#tabs [data-go=make]'); await g.click('[data-make]'); await shot('mk_hero')
    for v in ['robot','snow','bridge:half','cat:cape']: await g.locator(f'[data-v="{v}"]').click()
    await g.fill('#b-name','Zip <b>'); await g.click('#fin'); print('needs text:',await g.inner_text('#say')); await g.fill('#b-t1','Zip put one block on the ice.'); await shot('mk_write'); await g.click('[data-x]'); await g.click('[data-make]'); print('draft kept:',await g.input_value('#b-t1')); await g.fill('#b-t2','Then the cat flew in with a rope.'); await g.fill('#b-t3','In the end, everyone walked across.'); await g.fill('#b-title','Zip Saves the Snow'); await g.click('#fin'); await g.wait_for_timeout(300); await shot('author'); await close(); await g.locator('.cover[data-book]').click(); await shot('mybook')
    for _ in range(5): await g.click('#nx')
    await shot('books'); await g.click('#tabs [data-go=me]'); await shot('me'); await wide('me')
    await g.click('[data-adult]'); import re; a,d=map(int,re.findall(r'\d+',await g.inner_text('#gf label'))); await g.fill('#ga',str(a*d)); await g.click('#gf .big'); await shot('report'); await close()
    await g.reload(); await g.wait_for_timeout(300); print('reload',await g.evaluate("[__t.S.pts,__t.S.books.length,Object.keys(__t.S.done).length]")); await b.close()
asyncio.run(main())
