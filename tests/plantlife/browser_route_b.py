"""Local-only Chromium/WebGL acceptance of the retained B.1 project, screenshots and old-SVG comparison."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright,expect

p=argparse.ArgumentParser();p.add_argument('--screenshots',type=Path);args=p.parse_args()
if args.screenshots: args.screenshots.mkdir(parents=True,exist_ok=True)
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=Path.cwd()));Thread(target=srv.serve_forever,daemon=True).start()
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for width in (1440,390):
            ctx=browser.new_context(viewport={'width':width,'height':950},service_workers='block',reduced_motion='reduce');page=ctx.new_page();errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None);page.route('**/favicon.ico',lambda r:r.fulfill(status=204))
            page.goto(f'http://127.0.0.1:{srv.server_port}/engineering.html?lang=en&revision=B1');tabs=page.locator('#tabs');expect(tabs.get_by_role('button')).to_have_count(7)
            canvas=page.locator('.rb-stage canvas');expect(canvas).to_be_visible();expect(page.locator('.rb-fallback')).to_be_hidden();canvas.scroll_into_view_if_needed()
            def capture(name):
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
                if args.screenshots: page.screenshot(path=args.screenshots/f'{name}-{width}.png',full_page=True)
            capture('webgl-full')
            # Aim the mouse at the projected HX assembly; allow for local occlusion. A real hit must produce a tooltip and panel.
            page.get_by_label('Camera preset').select_option('hx');page.wait_for_timeout(120)
            box=canvas.bounding_box();picked=None
            for fy in (.50,.55,.45,.60,.40,.65,.35,.7,.3):
                for fx in (.50,.55,.45,.60,.40,.65,.35,.7,.3):
                    x=box['x']+box['width']*fx;y=box['y']+box['height']*fy
                    page.mouse.move(x,y);page.wait_for_timeout(35);tip=page.locator('.rb-hit')
                    if tip.is_visible():
                        picked=tip.inner_text().split(' · ')[0];page.mouse.click(x,y);break
                if picked:break
            assert picked,'WebGL picking returned no engineering tag';expect(page.locator('#rb-detail h3').first).to_contain_text(picked)
            page.get_by_role('button',name='Focus selection',exact=True).click();canvas.focus();page.keyboard.press('ArrowLeft');page.keyboard.press('+');page.keyboard.press('Shift+ArrowUp');capture('webgl-focus')
            page.get_by_role('button',name='P&ID',exact=True).click();expect(page.locator(f'[data-id="{picked}"]')).to_have_attribute('aria-pressed','true');page.locator('[data-id="L-109"]').focus();page.keyboard.press('Enter');expect(page.locator('#rb-detail')).to_contain_text('DN 100')
            page.get_by_role('button',name='3D plant',exact=True).click();expect(page.get_by_label('Object register')).to_have_value('L-109');page.get_by_label('Intervention',exact=True).select_option('resize');expect(page.locator('#rb-detail')).to_contain_text('DN 125');expect(page.locator('.rb-change')).to_contain_text('Enlarge L-109');capture('webgl-resize')
            page.get_by_role('button',name='Select connections').click();expect(page.locator('#rb-detail h3')).to_have_count(3);page.get_by_label('Operating case').select_option('transfer');page.get_by_role('button',name='P&ID',exact=True).click();expect(page.locator('[data-id="P-101A"]')).to_have_attribute('data-state','failed');expect(page.locator('[data-id="L-104B"]')).to_have_attribute('data-state','flow');capture('pid-transfer')
            page.get_by_label('Operating case').select_option('normal');tabs.get_by_role('button',name='Optimization studio',exact=True).click();table=page.locator('#view table');expect(table).not_to_contain_text('Pareto');page.get_by_label('Proof (fixture)').select_option('fixture-pass');page.get_by_label('Reserve proven (fixture)').select_option('true');expect(table).to_contain_text('Pareto');capture('comparison')
            tabs.get_by_role('button',name='Engineering documents',exact=True).click();expect(page.locator('#view > details')).to_have_count(14)
            if args.screenshots:
                page.evaluate('''async()=>{const base='./src/plantlife/route-b/';const {solve}=await import(base+'solver.mjs');const {drawing,emptyCamera}=await import(base+'drawing.mjs');const f=drawing({view:'plant',r:solve({}),selected:new Set(),cam:emptyCamera(),choose:()=>{},t:(a,b)=>b,labels:false});f.id='previous-plant';document.querySelector('#view').replaceChildren(f)}''');page.locator('#previous-plant').screenshot(path=args.screenshots/f'previous-svg-{width}.png')
            assert not errors,errors;ctx.close();print(f'PASS Chromium {browser.version} at {width}px')
        browser.close()
finally:
    srv.shutdown();srv.server_close()
