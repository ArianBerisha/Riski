"""Run from repo root: python tests/portfolio/browser.py [BASE_URL [SCREENSHOT_DIR]]"""
import json,sys
from contextlib import contextmanager
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright,expect

@contextmanager
def serve():
    if len(sys.argv)>1:
        yield sys.argv[1].rstrip('/')+'/'
        return
    with ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler) as server:
        th=Thread(target=server.serve_forever,daemon=True);th.start()
        try:yield f'http://127.0.0.1:{server.server_port}/'
        finally:server.shutdown();th.join()

out=Path(sys.argv[2] if len(sys.argv)>2 else 'portfolio-screens');out.mkdir(parents=True,exist_ok=True)
with serve() as base,sync_playwright() as pw:
    browser=pw.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for w,h in [(1440,900),(390,844)]:
        ctx=browser.new_context(viewport={'width':w,'height':h},has_touch=w<500,service_workers='block',reduced_motion='reduce');page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.route('**/favicon.ico',lambda r:r.fulfill(status=204))
        for lang in ['de','en']:
            other='en' if lang=='de' else 'de';c=json.loads(Path(f'content/portfolio/{lang}.json').read_text());alt=json.loads(Path(f'content/portfolio/{other}.json').read_text())
            for key,path in [('home','index'),('vision','vision'),('about','about')]:
                target=f'{base}{path}.html?lang={lang}';page.goto(target);p=c['pages'][key];expect(page.locator('header .language')).to_have_text(c['ui']['language']);expect(page.locator('html')).to_have_attribute('lang',lang);expect(page).to_have_title(p['label']+' · RISKⁱ');expect(page.locator('main')).to_contain_text(p['intro'])
                nav=page.locator('#site-nav a');assert nav.all_text_contents()==[n['label'] for n in c['navigation']];assert page.locator('main h1,main h2').all_text_contents()==([p['title']] if key!='home' else [])+[s['title'] for s in p['sections']]
                for s in p['sections']:
                    section=page.locator('#'+s['id']);expect(section).to_contain_text(s['text']);
                    if s.get('action'):expect(section.get_by_role('link',name=s['action'],exact=True)).to_be_visible()
                if key=='home':
                    expect(page.locator('.fit-lab')).to_be_visible();page.locator('#mobility').scroll_into_view_if_needed();expect(page.locator('#mobility polyline')).to_have_count(3);page.locator('[data-road=rural]').click();expect(page.locator('#mobility [role=status]')).to_contain_text('Dorfplatz')
                page.evaluate('scrollTo(0,0)');assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1');page.screenshot(path=out/f'{path}-{lang}-{w}-first.png');page.screenshot(path=out/f'{path}-{lang}-{w}-full.png',full_page=True)
                if w<621:
                    page.locator('.menu').click();expect(nav.first).to_be_visible();page.keyboard.press('Escape');expect(page.locator('.menu')).to_be_focused()
                page.locator('header .language').click();expect(page.locator('#site-nav')).to_have_attribute('aria-label',alt['ui']['nav']);expect(page.locator('html')).to_have_attribute('lang',other);assert page.url.endswith(f'{path}.html?lang={other}');page.locator('header .mark').click();expect(page.locator('.portfolio-intro')).to_have_text(alt['pages']['home']['intro'])
            for name,path,ready in [('PlantLife','engineering.html','#rb-detail'),('Mobility','mobility.html','#route-search input')]:
                page.goto(base+'index.html?lang='+lang);expect(page.locator('#site-nav')).to_be_attached();
                if w<621:page.locator('.menu').click()
                page.locator('#site-nav').get_by_role('link',name=name,exact=True).click();expect(page.locator(ready).first).to_be_attached();expect(page.locator('html')).to_have_attribute('lang',lang);assert page.url.startswith(base+path+'?lang='+lang);page.screenshot(path=out/f'{name}-{lang}-{w}.png')
            page.goto(base+'technology.html?lang='+lang+'#scenarios');expect(page).to_have_url(base+'vision.html?lang='+lang+'#decide');expect(page.locator('#decide h2')).to_be_visible()
        assert not errors,errors;ctx.close()
    browser.close()
