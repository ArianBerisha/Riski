"""Run from repo root with Playwright/Chromium installed. Uses no private plant data."""
import json
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright, expect


def field(value, unit=None):
    return dict(value=value, unit=unit, status='missing' if value is None else 'synthetic', source='F:1', visibility='uncertain', limitations='Browser fixture only')


def fixture():
    assets = []
    for tag in ('A', 'B'):
        geom = {k: field(None, u) for k, u in [('position', 'm'), ('dimensions', 'm'), ('rotation', 'deg')]}
        display = {} if tag == 'A' else dict(position=field([0,0,0], 'scene'), rotation=field([0,0,0], 'deg'), dimensions=field([3,3,3], 'scene'), geometryStatus=field('conceptual'))
        assets.append(dict(id=tag, visibility='uncertain', fields={'Bezeichnung':field(tag),'Subsystem':field('example')}, engineering=geom, display=display))
    return {'format':'plantlife-review/1','visibility':'uncertain','documents':{'F':{'filename':'fixture','sha256':'0'*64,'visibility':'uncertain'}},'assets':assets,'connections':[{'id':'edge','visibility':'uncertain','relation':field(['A','B','example'])}],'sheets':[{'page':1,'title':'Example','code':'F','revision':'test','date':'test','visibility':'uncertain','anchors':[{'id':k,'point':field([x,.5])} for k,x in [('A',.25),('B',.75)]],'unmapped':['U']}],'pageImages':{'1':'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aDRkAAAAASUVORK5CYII='},'scenarios':[]}


def main():
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory='.'))
    thread=Thread(target=server.serve_forever,daemon=True);thread.start()
    try:
        with sync_playwright() as pw:
            browser=pw.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
            for width in [1440,390]:
                ctx=browser.new_context(viewport={'width':width,'height':940},service_workers='block');page=ctx.new_page();errors=[]
                page.on('pageerror',lambda e: errors.append(str(e)));page.on('requestfailed',lambda r: errors.append(r.url));page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
                page.route('**/favicon.ico',lambda r:r.fulfill(status=204));page.goto(f'http://127.0.0.1:{server.server_port}/engineering.html?lang=en&baseline=1');page.get_by_label('Local plant project').set_input_files({'name':'test.json','mimeType':'application/json','buffer':json.dumps(fixture()).encode()})
                reg=page.get_by_label('Object register');expect(reg).to_have_value('A');canvas=page.locator('canvas');expect(canvas).to_be_visible();canvas.scroll_into_view_if_needed();rect=canvas.bounding_box();page.mouse.click(rect['x']+rect['width']/2,rect['y']+rect['height']/2);expect(reg).to_have_value('B');expect(page.locator('#rb-detail h2')).to_contain_text('B')
                page.get_by_role('button',name='P&ID / PFD',exact=True).click();anchor=page.locator('[data-id="B"]');expect(anchor).to_have_attribute('aria-pressed','true');page.locator('[data-id="A"]').focus();page.keyboard.press('Enter');expect(reg).to_have_value('A');expect(page.get_by_text('Unmapped: U',exact=False)).to_be_visible();page.get_by_role('button',name='+',exact=True).click();page.get_by_role('button',name='3D',exact=True).click();expect(reg).to_have_value('A');page.get_by_label('Search',exact=True).fill('nonexistent');expect(page.locator('#rb-detail h2')).to_have_text('No selection');assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1');assert not errors,errors;ctx.close()
            browser.close()
    finally:
        server.shutdown();server.server_close();thread.join()

if __name__=='__main__':main()
