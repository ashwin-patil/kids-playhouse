# Remakes the README pictures (docs/), the share image and the home screen icon (site/brand/).
# Needs: pip install playwright pillow && playwright install chromium. Start 'npm run dev' first, then: python scripts/pictures.py
import asyncio, os
from PIL import Image
from playwright.async_api import async_playwright
B = os.environ.get('BASE', 'http://localhost:8080'); R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = lambda *a: os.path.join(R, *a)
GAMES = ['chess-friends', 'chess-quest', 'bamboo-beats', 'story-safari']

def small(path, size=None):
    im = Image.open(path).convert('RGB'); im = im.resize(size, Image.LANCZOS) if size else im
    im.quantize(256, dither=Image.Dither.NONE).save(path)

def card(w, h, title):
    pics = ''.join(f'<img src="{B}/{g}/icons/icon-512.png">' for g in GAMES)
    return f'''<link rel="stylesheet" href="{B}/fonts/fonts.css"><style>*{{box-sizing:border-box}}body{{margin:0;width:{w}px;height:{h}px;overflow:hidden;background:linear-gradient(#A9E1F2 0 74%,#8CCB5E 74%);font-family:Fredoka;color:#33201A;display:flex;align-items:center;justify-content:center;gap:{w*.045}px}}
    .l{{width:{title*3.3}px}}h1{{font-weight:700;font-size:{title}px;line-height:.95;margin:0}}p{{font:400 {title*.3}px/1.3 Andika;margin:{title*.18}px 0 {title*.28}px}}.g{{display:flex;gap:{title*.16}px}}.g img{{width:{title*1.02}px;border-radius:{title*.24}px;border:{title*.04}px solid #33201A}}</style>
    <img class="l" src="{B}/brand/logo.svg"><div><h1>Kids PlayHouse</h1><p>Small learning games for curious kids</p><div class="g">{pics}</div></div>'''

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        async def page(w, h, s=1):
            c = await b.new_context(bypass_csp=True, viewport={'width': w, 'height': h}, device_scale_factor=s, reduced_motion='reduce'); g = await c.new_page(); g.set_default_timeout(6000); await g.goto(B); return g
        for path, w, h, s, t in [('docs/banner.png', 1280, 400, 1.5, 96), ('site/brand/social.png', 1200, 630, 1, 92)]:
            g = await page(w, h, s); await g.set_content(card(w, h, t)); await g.evaluate("document.fonts.ready.then(()=>1)"); await g.wait_for_timeout(500); await g.screenshot(path=D(path)); small(D(path))
        g = await page(180, 180); await g.set_content(f'<style>body{{margin:0}}img{{display:block;width:180px}}</style><img src="{B}/brand/icon.svg">'); await g.wait_for_timeout(300); await g.screenshot(path=D('site/brand/apple-touch-icon.png'))
        g = await page(1180, 780, 1.5); await g.wait_for_timeout(300); await g.screenshot(path=D('docs/home.png'), full_page=False); small(D('docs/home.png'), (1180, 780))
        for id, tab in [('chess-friends', 'map'), ('chess-quest', 'quest'), ('bamboo-beats', 'drum'), ('story-safari', None)]:
            g = await page(1180, 780, 1.5); await g.goto(f'{B}/{id}/'); await g.wait_for_timeout(400)
            if await g.locator('#hname').count(): await g.fill('#hname', 'Max')
            await g.click('#hf .big'); await g.wait_for_timeout(400)
            if tab: await g.click(f'#tabs [data-go={tab}]')
            else:
                await g.locator('.cover[data-story=lantern]').click(); await g.click('#nx'); await g.click('#nx'); await g.locator('.gem').first.click()
            await g.wait_for_timeout(500); await g.screenshot(path=D('docs', id + '.png')); small(D('docs', id + '.png'), (1180, 780))
        await b.close()
asyncio.run(main())
