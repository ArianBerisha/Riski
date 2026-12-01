"""Run from the repository root with Python Playwright and its Chromium build installed."""
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright,expect


def verify(browser,url,mobile):
    ctx=browser.new_context(viewport={'width':390 if mobile else 1440,'height':940},is_mobile=mobile,has_touch=mobile,reduced_motion='reduce',service_workers='block');page=ctx.new_page();errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)));page.on('requestfailed',lambda r: errors.append(r.url));page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None);page.on('response',lambda r:errors.append(f'{r.status} {r.url}') if r.status>=400 else None)
    page.route('**/favicon.ico',lambda r:r.fulfill(status=204));page.goto(url)
    reg=page.get_by_label('Object register');expect(reg.locator('option')).to_have_count(48);expect(page.locator('input[type=file]')).to_have_count(0)
    canvas=page.locator('.rb-stage canvas[tabindex]');expect(canvas).to_be_visible();assert canvas.evaluate("c=>!!c.getContext('webgl')&&!c.getContext('webgl').isContextLost()")
    btn=lambda n:page.get_by_role('button',name=n,exact=True)
    btn('Walls: solid').click();btn('Walls: frame').click();expect(btn('Walls: off')).to_be_visible();reg.select_option('EN0401');expect(page.locator('#rb-detail figure')).to_contain_text('400 W');graph=page.locator('[data-condition="EN0401"]');out=graph.locator('output');before=out.inner_text();graph.get_by_label('Load factor').select_option('1.4');expect(out).not_to_have_text(before)
    btn('Source sheets').click();sheets=page.get_by_label('Drawing',exact=True)
    for n,count in enumerate((4,14,8,2,5,6),1):
        sheets.select_option(str(n));expect(page.locator('[data-id]')).to_have_count(count)
    btn('P&ID / PFD').click();expect(page.get_by_text('PlantLife Demonstration P&ID – reconstructed and supplemented',exact=True)).to_be_visible();book=page.get_by_label('Demo sheet');seen=set()
    for n in range(1,7):
        book.select_option(f'{n:02d}');seen.update(page.locator('[data-link]').evaluate_all("els=>els.map(e=>e.getAttribute('data-link'))"))
    assert len(seen)==51,seen
    book.select_option('03');tag=page.locator('[data-pid-asset="EN0601"]');tag.focus();page.keyboard.press('Enter');expect(reg).to_have_value('EN0601');book.select_option('02');page.locator('[data-link="hydride-charge"]').focus();page.keyboard.press('Enter');expect(page.locator('#rb-detail')).to_contain_text('hydride-charge');page.locator('[data-pid-asset="ES0002"]').click();btn('3D').click();expect(reg).to_have_value('ES0002');btn('Overhead routes').click()
    ids=reg.locator('option').evaluate_all('os=>os.map(o=>o.value).filter(Boolean)')
    for asset in ids:
        if asset in ('room','zone-control','zone-store'):continue
        reg.select_option(asset);page.wait_for_timeout(100);reg.select_option('');canvas.scroll_into_view_if_needed();rect=canvas.bounding_box();picked=False
        for y in (.50,.55,.44,.60,.40,.65,.35):
            for x in (.50,.40,.60,.32,.68):
                point=(rect['x']+rect['width']*x,rect['y']+rect['height']*y)
                if mobile:page.touchscreen.tap(*point)
                else:page.mouse.move(*point);page.mouse.click(*point)
                if reg.input_value()==asset:picked=True;break
                if reg.input_value():reg.select_option(asset);page.wait_for_timeout(70);reg.select_option('');canvas.scroll_into_view_if_needed();rect=canvas.bounding_box()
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
    tour=page.get_by_label('Guided tour');tour.select_option('5');expect(reg).to_have_value('ES0002');tour.select_option('8');expect(reg).to_have_value('vent');tour.select_option('');btn('Overhead routes').click();page.get_by_label('Process / utility path').select_option('Wasserstoff');btn('Fit').click();page.wait_for_timeout(150);page.mouse.move(0,0)
    frozen=canvas.screenshot();page.wait_for_timeout(120);assert canvas.screenshot()==frozen
    page.emulate_media(reduced_motion='no-preference');btn('Flow animation').click();page.get_by_label('Animation speed').select_option('2');moving=canvas.screenshot();page.wait_for_timeout(250);assert canvas.screenshot()!=moving,'Shader animation did not change scene pixels'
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
