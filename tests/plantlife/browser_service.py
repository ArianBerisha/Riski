"""Local Chromium acceptance. --before is a checkout of the base revision, never a deployment."""
import argparse
from contextlib import contextmanager, ExitStack
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright,expect

@contextmanager
def serve(root):
    s=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=root))
    thread=Thread(target=s.serve_forever,daemon=True);thread.start()
    try:yield f'http://127.0.0.1:{s.server_port}/'
    finally:s.shutdown();s.server_close();thread.join()

args=argparse.ArgumentParser()
args.add_argument('--before',type=Path)
args.add_argument('--screenshots',type=Path,required=True)
opt=args.parse_args();opt.screenshots.mkdir(parents=True,exist_ok=True)
with ExitStack() as stack,sync_playwright() as pw:
    base=stack.enter_context(serve(Path.cwd()))
    before=stack.enter_context(serve(opt.before)) if opt.before else None
    browser=pw.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for width in (1440,390):
        ctx=browser.new_context(viewport={'width':width,'height':940},service_workers='block',reduced_motion='reduce')
        p=ctx.new_page();errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        p.route('**/favicon.ico',lambda r:r.fulfill(status=204))
        def capture(name):
            assert p.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),name
            p.screenshot(path=opt.screenshots/f'{name}-{width}.png',full_page=True)
        if before:
            p.goto(before+'index.html?lang=en');capture('before-launcher')
            p.goto(before+'engineering.html?lang=en');expect(p.locator('.rb-stage canvas')).to_be_visible()
            p.get_by_label('Object register').select_option('P-101A');capture('before-pump')
        p.goto(base+'index.html?lang=en');expect(p.locator('#modules a')).to_have_count(3);capture('after-launcher')
        p.get_by_role('link',name='PlantLife Intelligence',exact=True).click()
        expect(p.locator('#tabs button')).to_have_count(6);expect(p.locator('#view table')).to_have_count(0)
        canvas=p.locator('.rb-stage canvas');expect(canvas).to_be_visible();expect(p.locator('.rb-fallback')).to_be_hidden()
        capture('after-plant');canvas.scroll_into_view_if_needed();box=canvas.bounding_box()
        p.mouse.move(box['x']+box['width']*.45,box['y']+box['height']*.5);p.mouse.down()
        p.mouse.move(box['x']+box['width']*.55,box['y']+box['height']*.55,steps=6);p.mouse.up();p.mouse.wheel(0,-100)
        p.locator('.svc-tools > summary').click();p.get_by_label('Camera preset').select_option('pumps');p.locator('.svc-tools > summary').click();canvas.scroll_into_view_if_needed();p.wait_for_timeout(100)
        target=canvas.evaluate("""async el=>{
          const base='./src/plantlife/route-b/',{fit,initial,frame,project}=await import(base+'orbit.mjs'),{model3D}=await import(base+'spatial.mjs'),{solve}=await import(base+'solver.mjs');
          const m=model3D(solve({})),a=el.clientWidth/el.clientHeight,f=frame(fit(m.bounds,['P-101A','P-101B','SH-101','DH-101'],a,initial()),a),bb=m.bounds.get('P-101A');
          const p=project(bb.min.map((x,i)=>(x+bb.max[i])/2),f),r=el.getBoundingClientRect();return [r.left+(p[0]+1)*r.width/2,r.top+(1-p[1])*r.height/2];
        }""")
        hit=False
        for dy in (0,-3,3,-7,7,-12,12):
            for dx in (0,4,-4,9,-9,16,-16):
                p.mouse.move(target[0]+dx,target[1]+dy);p.wait_for_timeout(40)
                tip=p.locator('.rb-hit')
                if tip.is_visible() and tip.inner_text().startswith('P-101A ·'):
                    p.mouse.click(target[0]+dx,target[1]+dy);hit=True;break
            if hit:break
        assert hit,'no genuine GPU pick on duty pump'
        panel=p.locator('#rb-detail');expect(panel).to_contain_text('72 months');expect(panel).to_contain_text('2026-07-01')
        slider=panel.get_by_label('Inspect model month');slider.focus();p.keyboard.press('End');expect(panel.locator('output').first).to_contain_text('projection')
        capture('after-pump');panel.get_by_label('Intervention').select_option('overhaul');expect(panel).to_contain_text('94 months')
        p.get_by_role('button',name='P&ID',exact=True).click();hx=p.locator('[data-id="HX-101"]');hx.focus();p.keyboard.press('Enter')
        expect(panel).to_contain_text('63 months');expect(panel).to_contain_text('2027-01-01')
        panel.get_by_label('Intervention').select_option('clean');expect(panel).to_contain_text('41 months → 60 months')
        p.get_by_role('button',name='3D',exact=True).click();expect(p.get_by_label('Object register')).to_have_value('HX-101');capture('after-cleaning')
        panel.get_by_role('button',name='Technical data →').click();p.get_by_role('searchbox').fill('L-109')
        expect(p.locator('.svc-register table tr')).to_have_count(2)
        assert not errors,errors;ctx.close()
    browser.close()
