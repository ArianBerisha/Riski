"""Capture comparable real-browser screenshots, not mockups.
Usage: python tests/design/capture_identity.py BASE_CHECKOUT FEATURE_CHECKOUT NEW_OUTPUT_DIR
Requires Playwright Chromium. Both inputs must contain the actual RISKⁱ site.
"""
import argparse
import json
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect


@contextmanager
def serve(root):
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=str(root)))
    thread = Thread(target=server.serve_forever, daemon=True); thread.start()
    try:
        yield f'http://127.0.0.1:{server.server_port}/'
    finally:
        server.shutdown(); server.server_close(); thread.join()


def capture(browser, root, target, mobile):
    width, height = (390, 844) if mobile else (1440, 900)
    ctx = browser.new_context(viewport={'width': width, 'height': height}, device_scale_factor=1, is_mobile=mobile, has_touch=mobile, reduced_motion='reduce', locale='en-US', service_workers='block')
    target.mkdir(parents=True); page = ctx.new_page(); errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.route('**/favicon.ico', lambda r: r.fulfill(status=204))
    def shot(name, locator=None):
        page.evaluate('document.fonts.ready'); page.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'), 'Horizontal overflow: '+name
        assert not errors, errors
        if locator is None: page.screenshot(path=target/(name+'.png'))
        else: locator.screenshot(path=target/(name+'.png'))
    try:
        with serve(root) as base:
            page.goto(base+'index.html?lang=en'); expect(page.locator('.launcher h1')).to_be_visible(); shot('01-home')
            page.goto(base+'routes.html?lang=en'); expect(page.locator('#search button').first).to_be_visible(); shot('02-mobility')
            page.goto(base+'engineering.html?lang=en'); canvas=page.locator('.rb-stage canvas[tabindex]'); expect(canvas).to_be_visible()
            assert canvas.evaluate("c=>!!c.getContext('webgl')&&!c.getContext('webgl').isContextLost()"), 'No WebGL; do not capture fallback'
            reg=page.get_by_label('Object register'); expect(reg.locator('option[value="EN0401"]')).to_have_count(1); shot('03-initial')
            reg.select_option('EN0401'); expect(page.locator('#rb-detail h2')).to_contain_text('EN0401'); canvas.scroll_into_view_if_needed(); shot('04-selection')
            study=page.locator('[data-condition="EN0401"]'); out=study.locator('output'); baseline=out.inner_text();study.get_by_label('Load factor').select_option('1.4');expect(out).not_to_have_text(baseline);shot('05-condition',study)
            page.get_by_role('button',name='P&ID / PFD',exact=True).click();page.get_by_label('Demo sheet').select_option('02');tag=page.locator('[data-pid-asset="ES0002"]');tag.focus();page.keyboard.press('Enter');expect(reg).to_have_value('ES0002');shot('06-drawing',tag.locator('xpath=ancestor::svg[1]'))
            page.get_by_role('button',name='3D',exact=True).click();tour=page.get_by_label('Guided tour');tour.select_option('4');expect(reg).to_have_value('BE0202');shot('07-storage',canvas)
            tour.select_option('0');expect(reg).to_have_value('ES0001');shot('08-exterior',canvas)
    finally:ctx.close()


def main():
    ap=argparse.ArgumentParser(description=__doc__);ap.add_argument('before',type=Path);ap.add_argument('after',type=Path);ap.add_argument('output',type=Path);a=ap.parse_args()
    if a.before.resolve()==a.after.resolve():ap.error('Provide distinct base and feature checkouts')
    for path in (a.before,a.after):
        if not (path/'engineering.html').is_file():ap.error('Missing engineering.html in '+str(path))
    a.output.mkdir(parents=True,exist_ok=False)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        try:
            for version,root in [('before',a.before),('after',a.after)]:
                for device in ('desktop','mobile'):capture(browser,root,a.output/version/device,device=='mobile')
            (a.output/'capture.json').write_text(json.dumps({'chromium':browser.version,'desktop':[1440,900],'mobile':[390,844],'motion':'reduced','review':'pending human visual inspection'},indent=2))
        finally:browser.close()
    sections=[]
    for device in ('desktop','mobile'):
        for p in sorted((a.output/'after'/device).glob('*.png')):
            sections.append(f'<section><h2>{device} · {p.stem}</h2><div>'+''.join(f'<figure><figcaption>{v}</figcaption><a href="{v}/{device}/{p.name}"><img loading="lazy" src="{v}/{device}/{p.name}" alt="{v}, {p.stem}"></a></figure>' for v in ('before','after'))+'</div></section>')
    (a.output/'index.html').write_text('<!doctype html><meta charset=utf-8><title>RISKⁱ visual comparison</title><style>body{font:16px system-ui;background:#f7f5f0;color:#23231f;margin:24px}div{display:grid;grid-template-columns:1fr 1fr;gap:16px}figure{margin:0}img{width:100%;border:1px solid #ccc}</style><h1>RISKⁱ · before / after</h1>'+''.join(sections),encoding='utf-8')

if __name__=='__main__':main()
