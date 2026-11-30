"""Real Chromium acceptance on a fresh isolated registry, never a user's active lab."""
import argparse,socket,sys,tempfile,threading,time
from pathlib import Path
import uvicorn
from playwright.sync_api import sync_playwright,expect
sys.path.insert(0,str(Path(__file__).resolve().parents[2]))
from industrial.service import create_app

p=argparse.ArgumentParser()
p.add_argument('--screenshots',type=Path)
args=p.parse_args()
if args.screenshots:args.screenshots.mkdir(parents=True,exist_ok=True)
with tempfile.TemporaryDirectory() as tmp,socket.socket(socket.AF_INET,socket.SOCK_STREAM) as sock:
    sock.bind(('127.0.0.1',8765))  # fail if a live user's service already owns this port
    server=uvicorn.Server(uvicorn.Config(create_app(Path(tmp)/'browser.sqlite3'),access_log=False))
    thread=threading.Thread(target=server.run,kwargs={'sockets':[sock]},daemon=True);thread.start()
    try:
        for i in range(100):
            if server.started:break
            time.sleep(.05)
        assert server.started
        with sync_playwright() as pw:
            browser=pw.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
            ctx=browser.new_context(viewport={'width':1440,'height':950},service_workers='block',reduced_motion='reduce')
            page=ctx.new_page();errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.goto('http://127.0.0.1:8765/industrial.html?lang=en')
            expect(page.locator('#ii-status')).to_have_text('Local lab connected');nav=page.locator('#ii-nav')
            nav.get_by_role('button',name='Model development').click();page.get_by_role('button',name='Generate solver dataset').click()
            page.get_by_label('Model',exact=True).select_option('hx');page.get_by_role('button',name='Start training').click()
            expect(page.locator('#ii-status')).to_contain_text('validated')
            nav.get_by_role('button',name='Model registry').click();page.get_by_role('button',name='Register',exact=True).click();page.get_by_role('button',name='Activate',exact=True).click()
            expect(page.locator('#ii-status')).to_contain_text('hx-v1')
            if args.screenshots:page.screenshot(path=args.screenshots/'industrial-registry.png')
            page.goto('http://127.0.0.1:8765/engineering.html?lang=en')
            page.get_by_label('Operating case').select_option('fouled');page.get_by_label('Object register').select_option('HX-101')
            expect(page.locator('#rb-detail .ii-finding')).to_have_attribute('data-finding','deviation')
            expect(page.locator('.ii-twin-badge')).to_contain_text('HX-101')
            if args.screenshots:page.screenshot(path=args.screenshots/'industrial-hx.png')
            page.locator('#rb-detail').get_by_role('link',name='Open Industrial Intelligence').click()
            page.locator('#ii-nav').get_by_role('button',name='Engineering assistant').click()
            page.get_by_label('Question about source, deviation or limits').fill('source?')
            page.get_by_role('button',name='Explain evidence').click();expect(page.locator('#lab output')).to_contain_text('hx-v1')
            page.set_viewport_size({'width':390,'height':850});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
            assert not errors,errors;ctx.close();browser.close()
    finally:
        server.should_exit=True;thread.join(timeout=10)
