# Plays bamboo-beats from start to finish, on the screen drum and then with a pretend real drum fed into the microphone.
# Needs: pip install playwright && playwright install chromium. Start 'npm run dev' first, then: python tools/e2e/bamboo_beats.py d   (d = desktop, m = phone)
import asyncio,os,re,sys
from playwright.async_api import async_playwright
U=os.environ.get('BASE','http://localhost:8080')+'/bamboo-beats/'
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'shots'); os.makedirs(OUT,exist_ok=True)
MODE=sys.argv[1] if len(sys.argv)>1 else 'd'; shots=set()
# a pretend steel drum: slightly out of tune, loud octave overtone, long ring, background noise
FAKE="""navigator.mediaDevices.getUserMedia=async()=>{const c=window.__fc=new AudioContext(),d=window.__fd=c.createMediaStreamDestination(),b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=(Math.random()-.5)*.006;const s=c.createBufferSource();s.buffer=b;s.loop=true;s.connect(d);s.start();return d.stream};
window.real=(n,v=.16)=>{const S={a:-5,b:-3,1:0,2:2,3:4,5:7,6:9,8:12},c=__fc,t=c.currentTime,f=513.7*.985*2**(S[n]/12);for(const[m,g,l]of[[1,1,1.8],[2.004,.5,1.1],[3.02,.12,.4]]){const o=c.createOscillator(),k=c.createGain();o.frequency.value=f*m;k.gain.setValueAtTime(0,t);k.gain.linearRampToValueAtTime(v*g,t+.004);k.gain.exponentialRampToValueAtTime(.0002,t+l);o.connect(k).connect(__fd);o.start();o.stop(t+l)}}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); c=await b.new_context(bypass_csp=True,viewport={'width':1100,'height':760} if MODE=='d' else {'width':375,'height':667},reduced_motion='no-preference' if MODE=='d' else 'reduce'); await c.add_init_script(FAKE)
    g=await c.new_page(); g.on('pageerror',lambda e:print('ERR',e)); await g.goto(U)
    async def shot(k):
      if k in shots: return
      shots.add(k); await g.wait_for_timeout(120); await g.screenshot(path=f'{OUT}/bb_{k}_{MODE}.png')
    async def solve(label,real=False):
      async def play(n):
        if real: await g.evaluate(f"real('{n}')"); await g.wait_for_timeout(330)
        else:
          q=await g.locator(f'#play .tg[data-n="{n}"] circle.rg').bounding_box(); await g.mouse.click(q['x']+q['width']/2,q['y']+q['height']/2)
      while True:
        r=await g.evaluate("(()=>{const r=__t.run;if(!r)return null;const t=r.tasks[r.i];return {i:r.i,k:t.k,notes:t.notes&&t.notes.map(x=>x.n),list:t.list,n:t.n,bpm:t.bpm,pat:t.pat,a:t.a,b:t.b,hi:t.hi,id:t.id,opts:t.opts&&t.opts.map(o=>o.id),sl:t.id&&Content.song(t.id),echo:t.echo,whole:t.whole}})()")
        if not r: return
        k=r['k']; await shot(k+('_whole' if r['whole'] else '')+('_echo' if r['echo'] else '')); o=await g.evaluate("(()=>{const m=document.querySelector('#play main');return [m.scrollHeight-m.clientHeight,m.scrollWidth-m.clientWidth]})()")
        if (o[0]>2 or o[1]>2) and k not in shots: shots.add(k); print('  scrolls',k,o,label)
        if real: await g.wait_for_timeout(700)      # the game ignores its own speaker for half a second
        if k=='find':
          for i,n in enumerate(r['list']):
            await g.wait_for_function("(n)=>document.querySelector('#msg').textContent.includes('Play '+Music.say(n))",arg=n,timeout=9000); await play(n); await g.wait_for_timeout(250 if real else 700)
            if real and 'That was' in await g.inner_text('#msg'): print('  misheard',n,await g.inner_text('#msg')); await g.wait_for_timeout(400); await play(n)
            if real: await g.wait_for_timeout(450)
        elif k=='seq':
          await g.wait_for_function("document.querySelector('#play .nr:first-child .cur')&&!/Listen/.test(document.querySelector('#msg').textContent)",timeout=60000)
          for n in r['notes']:
            await play(n); await g.wait_for_timeout(300 if not real else 70)
            if real and re.search('That was|A bit',await g.inner_text('#msg')) and not await g.locator('.nxt').count(): print('  misheard',n,await g.inner_text('#msg')); await play(n)
        elif k=='free':
          for _ in range(r['n']): await play('3'); await g.wait_for_timeout(120)
        elif k=='beat':
          await g.wait_for_function("document.querySelector('.pill .now')",timeout=15000)
          for i in range(r['n']): await play('1'); await g.wait_for_timeout(60000/r['bpm']-(38 if not real else 335))
        elif k=='rhythm':
          await g.wait_for_function("/Your turn/.test(document.querySelector('#msg').textContent)",timeout=20000); await g.wait_for_timeout(150)
          for x in r['pat']: await play('1'); await g.wait_for_timeout(x*420-(30 if not real else 330))
        elif k=='hilo':
          await g.wait_for_function("/Which note/.test(document.querySelector('#msg').textContent)",timeout=9000); O='ab123568'; w=0 if (O.index(r['a'])>O.index(r['b']))==r['hi'] else 1; await g.locator('.two button').nth(w).click()
        elif k=='guess': await g.locator('.two button').nth(r['opts'].index(r['id'])).click()
        elif k=='along':
          await g.wait_for_function("/Go!/.test(document.querySelector('#msg').textContent)",timeout=15000); u=60000/(r['sl']['bpm']*.68); t=await g.evaluate("performance.now()")+u; 
          for l in r['sl']['lines']:
            for x in l:
              d=t-await g.evaluate("performance.now()"); await g.wait_for_timeout(max(0,d-12)); await play(x['n']); t+=x['b']*u
        try: await g.locator('.nxt').wait_for(timeout=9000)
        except Exception:
          if await g.evaluate("__t.run&&__t.run.i")==r['i']: print('NOT SOLVED',label,r['k'],r.get('notes'),await g.inner_text('#msg')); await g.screenshot(path=OUT+'/bb_fail.png'); await g.evaluate("document.querySelector('[data-x]').click()"); return
          continue
        if real and k in('seq','find','beat','along','rhythm'): res.append((label,k,await g.inner_text('#msg')))
        await g.evaluate("document.querySelector('.nxt')&&document.querySelector('.nxt').click()"); await g.wait_for_timeout(30)
    async def close(): await g.locator('#dlg [data-shut2]').click(timeout=5000); await g.wait_for_timeout(80)
    res=[]; await shot('hello'); await g.fill('#hname','Leo'); await g.uncheck('#hv'); await g.click('#hf .big'); await g.wait_for_timeout(200); await shot('home')
    ids=await g.evaluate("__t.FLAT.map(s=>s.id)"); only=os.environ.get('STOPS'); ids=ids if not only else only.split(',')
    await g.evaluate("window.__fast=1")
    for id in ids: await g.evaluate(f"__t.stop('{id}')"); await solve(id); await (shot('award') if id=='0-0' else g.wait_for_timeout(1)); await close()
    print('path',await g.evaluate("[Object.keys(__t.S.done).length,Object.keys(__t.S.stk).length,__t.S.pts,JSON.stringify(__t.S.song)]"))
    for k in ['echo','find','hilo','rhythm','guess','read']: await g.evaluate(f"__t.game('{k}')"); await solve(k); await close()
    await g.evaluate("__t.daily()"); await solve('daily'); await close()
    # real drum
    await g.click('#tabs [data-go=drum]'); await g.click('[data-mic]'); await shot('ask'); await g.click('#my'); await g.wait_for_timeout(600)
    for n in 'ab123568':
      await g.wait_for_function("(n)=>document.querySelector('.show .glow')?.dataset.n===n",arg=n,timeout=5000); await g.wait_for_timeout(500); await g.evaluate(f"real('{n}')"); await g.wait_for_timeout(500)
      if n=='1': await shot('teach')
    await g.wait_for_timeout(600); print('learned pitches',await g.evaluate("Object.entries(__t.S.tune||{}).map(([k,v])=>k+':'+(v/(513.7*.985*2**(Music.SEMI[k]/12))).toFixed(3)).join(' ')"),'real mode',await g.evaluate("__t.S.set.real"))
    for id in ['0-3','2-0','2-1','2-2','5-0','1-0','1-3','4-2']: await g.evaluate(f"__t.stop('{id}')"); await solve('real '+id,True); await close()
    print('real drum results:'); [print('  ',x) for x in res]
    for t in ['path','songs','games','drum','me']: await g.click(f'#tabs [data-go={t}]'); await shot('t_'+t); o=await g.evaluate("[...document.querySelectorAll('#view *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1&&!e.closest('svg')).length"); o and print('overflow',t,o)
    await g.click('#tabs [data-go=songs]'); await g.locator('[data-song=mary]').click(); await shot('menu'); await b.close()
asyncio.run(main())
