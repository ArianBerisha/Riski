"""Run against a local checkout: python tests/portfolio/browser.py BASE_URL SCREENSHOT_DIR."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
base,out=sys.argv[1:];base=base.rstrip('/')+'/';out=Path(out);out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for w,h in [(1440,900),(820,1180),(390,844)]:
        ctx=browser.new_context(viewport={'width':w,'height':h},has_touch=w<500,reduced_motion='reduce',service_workers='block');page=ctx.new_page();errors=[];requests=[]
        page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:requests.append(r.url));page.route('**/favicon.ico',lambda r:r.fulfill(status=204));page.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 and r.url.startswith(base) else None)
        for lang in ['de','en']:
            for path in ['index','technology','about']:
                requests.clear();page.goto(f'{base}{path}.html?lang={lang}');expect(page.locator('.hero h1')).to_be_visible();expect(page.locator('html')).to_have_attribute('lang',lang)
                page.keyboard.press('Tab');expect(page.locator('.skip')).to_be_focused();page.keyboard.press('Enter');expect(page.locator('#main')).to_be_focused()
                if w<621:
                    page.locator('.menu').click();expect(page.locator('#site-nav')).to_be_visible();page.keyboard.press('Escape');expect(page.locator('.menu')).to_be_focused()
                if path=='index':
                    assert page.locator('main h1, main h2').all_text_contents()==['PlantLife Intelligence','Mobility Intelligence','RISKⁱ Intelligence'];canvas=page.locator('#applications canvas');expect(page.locator('.fit-lab')).to_be_visible();assert canvas.evaluate("c=>!!c.getContext('webgl') && !c.getContext('webgl').isContextLost()")
                    canvas.focus();page.keyboard.press('ArrowRight');page.locator('.fit-lab').click();expect(page.locator('#applications .cta')).to_have_attribute('href',base+'engineering.html?lang='+lang);expect(page.locator('#mobility .action')).to_have_attribute('href',base+'mobility.html?lang='+lang+'#journey')
                page.evaluate('scrollTo(0,0)');page.screenshot(path=out/f'{path}-{lang}-{w}-first.png')
                for img in page.locator('img').all():
                    img.scroll_into_view_if_needed();img.evaluate('i=>i.decode()');assert img.evaluate('i=>i.naturalWidth>0')
                if path=='index':
                    page.locator('#mobility').scroll_into_view_if_needed();expect(page.locator('#mobility polyline')).to_have_count(3);page.locator('[data-road=rural]').click();expect(page.locator('#mobility [role=status]')).to_contain_text('Dorfplatz');assert not any('router.project-osrm.org' in u or 'tile.openstreetmap.org' in u for u in requests)
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1');page.screenshot(path=out/f'{path}-{lang}-{w}.png',full_page=True)
                if path=='index':page.locator('.language').click();expect(page.locator('html')).to_have_attribute('lang','en' if lang=='de' else 'de')
            assert not errors,errors
        ctx.close()
    browser.close()
