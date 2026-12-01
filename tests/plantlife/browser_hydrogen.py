"""Public default acceptance, from repository root with Playwright/Chromium installed."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright, expect


def verify(browser,url,mobile):
    ctx=browser.new_context(viewport={'width':390 if mobile else 1440,'height':940},is_mobile=mobile,has_touch=mobile,reduced_motion='reduce',service_workers='block');page=ctx.new_page();errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)));page.on('requestfailed',lambda r: errors.append(r.url));page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None);page.on('response',lambda r:errors.append(f'{r.status} {r.url}') if r.status>=400 else None)
    page.route('**/favicon.ico',lambda r:r.fulfill(status=204));page.goto(url)
    reg=page.get_by_label('Object register');expect(reg.locator('option')).to_have_count(35);expect(page.locator('input[type=file]')).to_have_count(0)
    canvas=page.locator('.rb-stage canvas[tabindex]');expect(canvas).to_be_visible();assert canvas.evaluate("c=>!!c.getContext('webgl')&&!c.getContext('webgl').isContextLost()")
    btn=lambda n:page.get_by_role('button',name=n,exact=True)
    btn('Walls: solid').click();btn('Walls: frame').click();expect(btn('Walls: off')).to_be_visible();reg.select_option('EN0401');expect(page.locator('#rb-detail figure')).to_contain_text('400 W')
    btn('P&ID / PFD').click();sheets=page.get_by_label('Drawing',exact=True)
    for n,count in enumerate((4,14,8,2,5,6),1):
        sheets.select_option(str(n));expect(page.locator('[data-id]')).to_have_count(count)
    sheets.select_option('1');tag=page.locator('[data-id="EN0601"]');tag.focus();page.keyboard.press('Enter');expect(reg).to_have_value('EN0601');btn('3D').click();expect(reg).to_have_value('EN0601')
    raw=page.evaluate("async()=>await (await fetch('data/plantlife/lab-public.json')).json()")
    for row in raw['geometry']:
        asset=row[0]
        if asset in ('room','zone-control','zone-store'):continue
        reg.select_option(asset);page.wait_for_timeout(100);reg.select_option('SS07');canvas.scroll_into_view_if_needed();rect=canvas.bounding_box();picked=False
        for y in (.50,.55,.44,.60,.40):
            for x in (.50,.40,.60,.32,.68):
                point=(rect['x']+rect['width']*x,rect['y']+rect['height']*y)
                if mobile:page.touchscreen.tap(*point)
                else:page.mouse.move(*point);page.mouse.click(*point)
                if reg.input_value()==asset:picked=True;break
            if picked:break
        assert picked,'GPU pick failed: '+asset
    btn('Top view').click();page.wait_for_timeout(100);before=canvas.screenshot();rect=canvas.bounding_box();x=rect['x']+rect['width']/2;y=rect['y']+rect['height']/2
    if mobile:
        session=ctx.new_cdp_session(page)
        def touch(kind,spread):
            pts=[] if not spread else [{'x':x-spread,'y':y,'id':1},{'x':x+spread,'y':y,'id':2}];session.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':pts})
        touch('touchStart',22);touch('touchMove',48);touch('touchEnd',0)
    else:
        page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+55,y+20,steps=6);page.mouse.up();page.mouse.wheel(0,-100)
    page.wait_for_timeout(120);assert canvas.screenshot()!=before,'Camera gesture did not change rendered pixels'
    page.get_by_label('Process / utility path').select_option('Strom');btn('Fit').click();page.wait_for_timeout(120)
    overlay=page.locator('.lab-flow-overlay');pixels="c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let h=0;for(let i=3;i<d.length;i+=4)h=(31*h+d[i])|0;return h}"
    frozen=overlay.evaluate(pixels);assert frozen!=0;page.wait_for_timeout(140);assert frozen==overlay.evaluate(pixels)
    page.emulate_media(reduced_motion='no-preference');btn('Flow animation').click();page.wait_for_function("(old)=>("+pixels+")(document.querySelector('.lab-flow-overlay'))!==old",arg=frozen)
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1');assert not errors,errors;ctx.close()


def main():
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory='.'));thread=Thread(target=server.serve_forever,daemon=True);thread.start()
    try:
        with sync_playwright() as pw:
            browser=pw.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
            for mobile in (False,True):verify(browser,f'http://127.0.0.1:{server.server_port}/engineering.html?lang=en',mobile)
            browser.close()
    finally:server.shutdown();server.server_close();thread.join()

if __name__=='__main__':main()
