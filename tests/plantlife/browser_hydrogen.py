"""Public default acceptance, from repository root with Playwright/Chromium installed."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright, expect


def main():
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory='.'))
    thread = Thread(target=server.serve_forever, daemon=True); thread.start()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
            for width in (1440,390):
                ctx = browser.new_context(viewport={'width': width, 'height': 940}, service_workers='block')
                page = ctx.new_page(); errors = []
                page.on('pageerror', lambda e: errors.append(str(e)))
                page.on('requestfailed', lambda r: errors.append(r.url))
                page.on('response', lambda r: errors.append(f'{r.status} {r.url}') if r.status >= 400 else None)
                page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
                page.route('**/favicon.ico',lambda r:r.fulfill(status=204))
                page.goto(f'http://127.0.0.1:{server.server_port}/engineering.html?lang=en')
                reg = page.get_by_label('Object register'); expect(reg.locator('option')).to_have_count(35)
                expect(page.locator('input[type=file]')).to_have_count(0)
                canvas = page.locator('canvas'); expect(canvas).to_be_visible()
                assert canvas.evaluate("c => !!c.getContext('webgl') && !c.getContext('webgl').isContextLost()")
                reg.select_option('EN0401'); expect(page.locator('#rb-detail')).to_contain_text('400 W')
                page.get_by_role('button',name='P&ID / PFD',exact=True).click()
                sheets = page.get_by_label('Drawing',exact=True)
                for n,count in enumerate((4,14,8,2,5,6),1):
                    sheets.select_option(str(n)); expect(page.locator('[data-id]')).to_have_count(count)
                sheets.select_option('1'); tag=page.locator('[data-id="EN0601"]'); tag.focus(); page.keyboard.press('Enter'); expect(reg).to_have_value('EN0601')
                page.get_by_role('button',name='3D',exact=True).click(); expect(reg).to_have_value('EN0601')
                page.get_by_role('button',name='Top view',exact=True).click(); canvas.focus(); page.keyboard.press('Home'); page.keyboard.press('ArrowLeft')
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'); assert not errors,errors
                ctx.close()
            browser.close()
    finally:
        server.shutdown(); server.server_close(); thread.join()

if __name__ == '__main__': main()
