"""Usage: python tests/portfolio/browser.py http://localhost:8000/ /tmp/portfolio-captures"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

base, output=sys.argv[1:]; out=Path(output);out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for w,h in [(1440,900),(820,1180),(390,844)]:
        ctx=browser.new_context(viewport={'width':w,'height':h},has_touch=w<500,reduced_motion='reduce',service_workers='block'); page=ctx.new_page(); errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 and r.url.startswith(base) else None)
        page.route('**/favicon.ico',lambda r:r.fulfill(status=204))
        for lang in ['de','en']:
            for path in ['index','technology','about']:
                page.goto(f'{base.rstrip("/")}/{path}.html?lang={lang}');expect(page.locator('.hero h1')).to_be_visible();expect(page.locator('html')).to_have_attribute('lang',lang)
                page.keyboard.press('Tab');expect(page.locator('.skip')).to_be_focused();page.keyboard.press('Enter');expect(page.locator('#main')).to_be_focused()
                if w<621:
                    page.locator('.menu').click();expect(page.locator('#site-nav')).to_be_visible();page.keyboard.press('Escape');expect(page.locator('.menu')).to_be_focused()
                page.evaluate('scrollTo(0,0)');page.screenshot(path=out/f'{path}-{lang}-{w}-first.png')
                for img in page.locator('img').all():
                    img.scroll_into_view_if_needed();img.evaluate('i=>i.decode()');assert img.evaluate('i=>i.naturalWidth>0')
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1');page.screenshot(path=out/f'{path}-{lang}-{w}.png',full_page=True)
                if path=='index':
                    page.locator('.hero .cta').click();expect(page.locator('#applications')).to_be_in_viewport();expect(page.locator('#applications .action')).to_have_attribute('href',f'{base.rstrip("/")}/mobility.html?lang={lang}#journey');expect(page.locator('#plant .action')).to_have_attribute('href',f'{base.rstrip("/")}/engineering.html?lang={lang}');page.locator('.language').click();expect(page.locator('html')).to_have_attribute('lang','en' if lang=='de' else 'de')
            assert not errors,errors
        ctx.close()
    browser.close()
