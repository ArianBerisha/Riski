"""Local-only rendered journey. Run from repo root: python tests/plantlife/browser_route_b.py --screenshots /tmp/route-b"""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect

parser=argparse.ArgumentParser();parser.add_argument('--screenshots',type=Path);args=parser.parse_args()
if args.screenshots: args.screenshots.mkdir(parents=True,exist_ok=True)
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=Path.cwd()));Thread(target=server.serve_forever,daemon=True).start()
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch()
        for width in (1440,390):
            ctx=browser.new_context(viewport={'width':width,'height':950},service_workers='block',reduced_motion='reduce');page=ctx.new_page();errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)));page.on('console',lambda m: errors.append(m.text) if m.type=='error' else None);page.route('**/favicon.ico',lambda route:route.fulfill(status=204))
            page.goto(f'http://127.0.0.1:{server.server_port}/engineering.html?lang=en');tabs=page.locator('#tabs');expect(tabs.get_by_role('button')).to_have_count(7)
            tabs.get_by_role('button',name='Plant',exact=True).click();page.get_by_label('Object register').select_option('L-109');expect(page.locator('#rb-detail')).to_contain_text('DN 100');expect(page.locator('[data-id="L-109"]')).to_have_attribute('aria-pressed','true')
            def capture(name):
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
                if args.screenshots: page.screenshot(path=args.screenshots/f'{name}-{width}.png',full_page=True)
            capture('twin');page.get_by_role('button',name='P&ID',exact=True).click();expect(page.locator('[data-id="L-109"]')).to_have_attribute('aria-pressed','true')
            page.locator('[data-id="HX-101"]').focus();page.keyboard.press('Enter');expect(page.locator('#rb-detail')).to_contain_text('UA');page.get_by_role('button',name='Plant view',exact=True).click();expect(page.locator('[data-id="HX-101"]')).to_have_attribute('aria-pressed','true')
            page.get_by_label('Operating case').select_option('transfer');expect(page.locator('[data-id="P-101A"]')).to_have_attribute('data-state','failed');expect(page.locator('[data-id="L-104B"]')).to_have_attribute('data-state','flow');page.get_by_role('button',name='P&ID',exact=True).click();capture('pid')
            page.get_by_label('Operating case').select_option('normal');page.get_by_label('Intervention',exact=True).select_option('resize');page.get_by_label('Object register').select_option('L-109');expect(page.locator('#rb-detail')).to_contain_text('DN 125')
            tabs.get_by_role('button',name='Optimization studio',exact=True).click();table=page.locator('#view table');expect(table).not_to_contain_text('Pareto');page.get_by_label('Proof (fixture)').select_option('fixture-pass');page.get_by_label('Reserve proven (fixture)').select_option('true');expect(table).to_contain_text('Pareto');capture('comparison')
            tabs.get_by_role('button',name='Engineering documents',exact=True).click();expect(page.locator('#view > details')).to_have_count(14);assert not errors,errors;ctx.close();print(f'PASS Chromium {browser.version} at {width}px')
        browser.close()
finally:
    server.shutdown();server.server_close()
