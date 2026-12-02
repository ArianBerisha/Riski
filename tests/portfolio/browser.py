"""Run from repo root: python tests/portfolio/browser.py [BASE_URL [OUTPUT_DIR]]. Requires Playwright Chromium."""
import json,sys,tempfile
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
out=Path(sys.argv[2] if len(sys.argv)>2 else tempfile.mkdtemp(prefix='riski-browser-'));out.mkdir(parents=True,exist_ok=True);print(out)
lab='plantlife.html'
with serve() as base,sync_playwright() as pw:
    browser=pw.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for w,h in [(1440,900),(390,844)]:
        ctx=browser.new_context(viewport={'width':w,'height':h},has_touch=w<500,service_workers='block',reduced_motion='reduce');page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None);page.on('response',lambda r:errors.append(f'{r.status}: {r.url}') if r.status>=400 and r.url.startswith(base) else None);page.route('**/favicon.ico',lambda r:r.fulfill(status=204))
        for lang in ['de','en']:
            c=json.loads(Path(f'content/portfolio/{lang}.json').read_text());other='en' if lang=='de' else 'de'
            for path,key in [('index.html','home'),(lab,None),('mobility.html',None)]:
                page.goto(base+path+'?lang='+lang);logo=page.locator('header a[aria-label="RISKⁱ"]');expect(logo).to_be_visible();expect(logo).to_have_text('RISKi');expect(logo.locator('sup')).to_have_text('i');expect(logo.locator('img,svg,picture')).to_have_count(0);expect(logo).to_have_attribute('href',base+'index.html?lang='+lang);assert logo.locator('sup').evaluate("s=>getComputedStyle(s).verticalAlign==='super'");expect(page.locator('html')).to_have_attribute('lang',lang)
                nav=page.locator('header nav a');assert nav.all_text_contents()==[n['label'] for n in c['navigation']];assert all('engineering.html' not in a.get_attribute('href') for a in nav.all());assert not page.locator('link[rel=icon][href$="riski-logo.jpeg"]').count()
                if key:
                    p=c['pages'][key];expect(page.locator('main')).to_contain_text(p['intro']);expect(page).to_have_title(p['label']+' · RISKⁱ');assert page.locator('main h1,main h2').all_text_contents()==[s['title'] for s in p['sections']]
                    if w<621:page.locator('.menu').click();expect(nav.first).to_be_visible();page.keyboard.press('Escape')
                    expect(page.locator('.lab-background')).to_be_visible();expect(page.locator('#applications .cta')).to_have_attribute('href',base+lab+'?lang='+lang);page.locator('.lab-controls button').click();expect(page.locator('.fit-lab')).to_be_visible();page.locator('#mobility').scroll_into_view_if_needed();expect(page.locator('#mobility polyline')).to_have_count(3)
                elif path==lab:expect(page.locator('#rb-detail')).to_be_attached();expect(page.locator('.rb-stage canvas')).to_be_visible()
                else:
                    for workspace in ['today','journey','trajectory']:
                        page.locator(f'#tabs a[href="#{workspace}"]').click();expect(page.locator('#'+workspace)).to_be_visible()
                page.evaluate('scrollTo(0,0)');assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1');page.screenshot(path=out/f'{path}-{lang}-{w}.png',full_page=True);page.locator(f'header a[hreflang={other}]').click();expect(page.locator('html')).to_have_attribute('lang',other)
            for alias in ['about','vision','technology']:
                page.goto(base+alias+'.html?lang='+lang);expect(page).to_have_url(base+'index.html?lang='+lang+'#applications')
            page.goto(base+'engineering.html?lang='+lang+'&project=demo#pid');expect(page).to_have_url(base+lab+'?lang='+lang+'&project=demo#pid');assert not errors,errors
        ctx.close()
    browser.close()
