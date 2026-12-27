# Tablet touch, the rough way children do it: a thumb that rests on the edge and slides, a finger lift that is never reported, a move animation that never ends.
# Needs: pip install playwright && playwright install chromium. Start 'npm run dev' first, then: python tools/e2e/touch.py
import asyncio,os,sys
from playwright.async_api import async_playwright
B=os.environ.get('BASE','http://localhost:8080')
OPEN="""k=>{const r=()=>window.__t.run,cur=()=>r()&&r().tasks[r().i].k;document.querySelectorAll('dialog[open]').forEach(d=>d.close());
 for(let n=0;n<40;n++){if(r())document.querySelector('[data-x]').click();__t.lesson(k==='trace'?'3-0':'3-2');for(let j=0;j<12&&r();j++){if(cur()===k)return true;const x=document.querySelector('.nxt');if(x)x.click();else break}}return false}"""
TRAIL="""()=>{const S=document.querySelector('.over.live'),b=S.getBoundingClientRect(),v=S.viewBox.baseVal.width;return [...S.querySelectorAll('.ink')].map(p=>{const L=p.getTotalLength(),o=[];for(let i=0;i<=24;i++){const q=p.getPointAtLength(L*i/24);o.push([b.left+q.x/v*b.width,b.top+q.y/v*b.height])}return o})}"""
MID="s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"
fails=0
def check(name,ok):
  global fails; fails+=not ok; print('ok  ' if ok else 'FAIL',name)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    async def page(game):
      c=await b.new_context(viewport={'width':1280,'height':800},has_touch=True,is_mobile=True,bypass_csp=True); g=await c.new_page(); d=await c.new_cdp_session(g); g.on('pageerror',lambda e:check(f'{game}: {e}',False))
      async def T(kind,*pts): await d.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[{'id':i,'x':x,'y':y} for i,x,y in pts]})
      await g.goto(f'{B}/{game}/'); await g.locator('#hf .big').click(); await g.wait_for_timeout(200); return g,T
    async def thumb(T,x=60,y=500):                       # rests on the left edge, then slides a little: the browser starts to scroll
      await T('touchStart',(0,x,y))
      for i in range(1,9): await T('touchMove',(0,x,y-i*12))
      return (0,x,y-96)
    async def walk(g,T,th=None):                         # follow the hints with taps until the stars are gone
      for _ in range(14):
        if await g.locator('.nxt').count(): return True
        await g.evaluate("document.querySelector('[data-hint]')?.click()"); z=await g.evaluate("document.querySelector('.sqs .tip')?.dataset.i")
        if z is None: break
        x,y=await g.evaluate(MID,f'.sqs [data-i="{z}"]'); f=(1,x,y); await T('touchStart',*([th] if th else []),f); await T('touchEnd',f) if th else await T('touchEnd'); await g.wait_for_timeout(330)
      return bool(await g.locator('.nxt').count())
    async def trace(g,T,th=None):
      for s in await g.evaluate(TRAIL):
        k=[th] if th else []; await T('touchStart',*k,(1,*s[0]))
        for q in s[1:]: await T('touchMove',*k,(1,*q))
        await T('touchEnd',(1,*s[-1])) if th else await T('touchEnd')
      return bool(await g.locator('.nxt').count())
    CF='chess-friends'
    g,T=await page(CF); assert await g.evaluate(OPEN,'trace'); check('trace with one finger',await trace(g,T))
    g,T=await page(CF); assert await g.evaluate(OPEN,'walk'); check('star hunt with one finger',await walk(g,T))
    g,T=await page(CF); assert await g.evaluate(OPEN,'trace'); check('trace while a thumb slides on the edge',await trace(g,T,await thumb(T)))
    g,T=await page(CF); assert await g.evaluate(OPEN,'walk'); check('star hunt while a thumb slides on the edge',await walk(g,T,await thumb(T)))
    g,T=await page(CF); assert await g.evaluate(OPEN,'walk')
    x,y=await g.evaluate(MID,'.sqs [data-i="0"], .sqs button:last-of-type')
    await g.evaluate("()=>{const h=window.__h=e=>e.stopImmediatePropagation();for(const t of ['pointerup','pointercancel','touchend','touchcancel'])window.addEventListener(t,h,true)}"); await T('touchStart',(0,x,y)); await T('touchEnd')
    await g.evaluate("()=>{for(const t of ['pointerup','pointercancel','touchend','touchcancel'])window.removeEventListener(t,__h,true)}"); check('star hunt after a finger lift was never reported',await walk(g,T))
    g,T=await page(CF); assert await g.evaluate(OPEN,'walk'); await g.evaluate("Element.prototype.animate=()=>({finished:new Promise(()=>{})})"); check('star hunt when a move animation never ends',await walk(g,T))
    g,T=await page('bamboo-beats'); hits=lambda:g.evaluate("JSON.parse(localStorage.getItem('games.bamboo-beats')||'{}').hits||window.__hits||0")
    await g.evaluate("()=>{for(const x of document.querySelectorAll('[data-go]')){x.click();const t=[...document.querySelectorAll('.tg')].find(t=>!t.closest('.show'));if(t)return}}")
    if await g.locator('.tg').count():
      await g.evaluate("()=>{window.__n=0;new MutationObserver(l=>l.forEach(m=>{if(m.target.classList.contains('on'))__n++})).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']})}")
      sel='.tg:not(.show .tg)'; x,y=await g.evaluate(MID,sel); th=await thumb(T,12,420); await T('touchStart',th,(1,x,y)); await T('touchEnd',(1,x,y)); await g.wait_for_timeout(80); check('drum while a thumb slides on the edge',await g.evaluate("__n")>0)
    else: check('found the drum',False)
    await b.close(); print('failed:',fails); sys.exit(bool(fails))
asyncio.run(main())
