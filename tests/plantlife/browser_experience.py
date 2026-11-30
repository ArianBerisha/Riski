"""Rendered product journey against a local checkout only."""
import argparse
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--base', default='http://127.0.0.1:8783/')
    parser.add_argument('--screenshots', type=Path)
    args = parser.parse_args()
    base = args.base.rstrip('/') + '/'
    if urlparse(base).hostname not in ('localhost','127.0.0.1'):
        parser.error('Use a local development server.')
    if args.screenshots:
        args.screenshots.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for width in (1440,820,390):
            ctx = browser.new_context(viewport={'width':width,'height':960}, reduced_motion='reduce', service_workers='block')
            page = ctx.new_page(); errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('console', lambda m: errors.append(m.text) if m.type=='error' else None)
            # No external addresses or tile traffic; this journey tests the synthetic provider.
            page.route('https://tile.openstreetmap.org/**',lambda route: route.fulfill(status=204))
            page.route('**/favicon.ico',lambda route: route.fulfill(status=204))
            def capture(name):
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'), name
                if args.screenshots:
                    page.screenshot(path=args.screenshots/f'{name}-{width}.png')
            page.goto(base+'?lang=en'); expect(page.locator('h1 a')).to_have_text('Classic Mobility'); capture('home')
            page.locator('h1 a').click(); expect(page.locator('#activities .activity').first).to_be_visible()
            page.goto(base+'routes.html?lang=en'); page.locator('#search select').select_option('demo'); page.locator('#search button').click()
            expect(page.locator('#summary')).to_contain_text('11 km · 12 min'); expect(page.locator('#parts li')).to_have_count(0)
            page.locator('#composition button').first.click(); expect(page.locator('#map polyline[opacity="0.18"]').first).to_be_attached(); page.locator('#composition [aria-pressed=true]').click()
            page.locator('#map polyline').first.dispatch_event('click'); expect(page.locator('#selection h3')).to_contain_text('Werkstor'); page.locator('#overview').scroll_into_view_if_needed(); capture('route')
            page.locator('#inspector summary').click(); page.locator('#parts li').last.get_by_role('button').click(); expect(page.locator('#map [data-index="2"]')).to_have_attribute('stroke-width','9')
            page.get_by_text('Compare routes',exact=True).click(); page.get_by_role('button',name='Capture current analysis as A').click()
            page.get_by_label('Destination address').fill('Dorf'); page.locator('#search button').click(); expect(page.locator('#summary')).to_contain_text('3 km'); page.get_by_role('button',name='Capture current analysis as B').click(); expect(page.locator('.pair').first).to_contain_text('B · 3 km')
            page.goto(base+'engineering.html?lang=en'); tabs=page.locator('#tabs'); expect(tabs.get_by_role('button')).to_have_count(4)
            page.locator('#settings select').first.select_option('fouled'); page.get_by_role('button',name='HX-101 · Degraded →').click(); expect(page.locator('#pid-HX-101')).to_be_visible(); expect(page.locator('#plant-HX-101')).to_have_attribute('aria-current','true')
            page.locator('#pid-P-102').focus(); page.keyboard.press('Enter'); expect(page.locator('#plant-P-102')).to_have_attribute('aria-current','true'); capture('plant')
            tabs.get_by_role('button',name='Analysis',exact=True).click(); page.get_by_text('Model and limitations',exact=True).click(); expect(page.locator('#view pre')).to_be_visible()
            tabs.get_by_role('button',name='Scenarios',exact=True).click(); plot=page.locator('#plant-outlook svg'); expect(plot).to_be_visible(); plot.click(); assert int(page.locator('#plant-outlook input[type=range]').input_value())>0; capture('chart')
            tabs.get_by_role('button',name='Overview',exact=True).click(); expect(page.locator('#plant-outlook')).to_be_hidden(); expect(page.locator('#plant-P-102')).to_have_attribute('aria-current','true'); assert not errors, errors
            ctx.close(); print(f'PASS Chromium {browser.version} at {width}px')
        browser.close()

if __name__=='__main__':
    main()
