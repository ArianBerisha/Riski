"""Run against a locally staged site: python urban_browser.py BASE_URL SCREENSHOT_DIR."""
import json
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright, expect

base = sys.argv[1].rstrip('/')
out = Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    for width, height, lang in [(1440, 900, 'en'), (390, 844, 'de')]:
        ctx = browser.new_context(viewport={'width': width, 'height': height}, service_workers='block', reduced_motion='reduce', has_touch=width < 500)
        page = ctx.new_page(); errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(f'{base}/mobility.html?lang={lang}#today')
        expect(page.locator('#activities input[type=number]').first).to_be_visible()
        page.screenshot(path=out / f'workspace-{lang}-{width}.png')
        urban = page.locator('#perspectives a').nth(1)
        urban.focus(); page.keyboard.press('Enter')
        expect(page.locator('#perspectives a[aria-current=true]')).to_have_count(1)
        expect(page.locator('#urban')).to_be_visible()
        page.locator('#urban-controls button').click()
        segment = page.locator('#urban-controls select').nth(2)
        try:
            expect(segment).to_be_visible(timeout=50000)
        except AssertionError:
            page.screenshot(path=out / f'urban-load-failure-{lang}-{width}.png')
            raise
        city = page.locator('#urban-controls select').first.input_value()
        segment.focus(); page.keyboard.press('ArrowDown'); page.keyboard.press('Enter')
        selected = segment.input_value()
        expect(page.locator('#urban-result svg path.chosen')).to_have_count(1)
        page.locator('#layer-points').uncheck(); expect(page.locator('#urban-result svg circle')).to_have_count(0)
        page.locator('#layer-points').check(); page.locator('#urban-focus').click()
        expect(page.locator('#urban-focus')).to_be_focused()
        for task in ['network', 'risk', 'infrastructure']:
            page.locator(f'#tabs a[href="#{task}"]').click()
            expect(page.locator(f'#tabs a[href="#{task}"]')).to_have_attribute('aria-current','page')
            assert segment.input_value() == selected and page.locator('#urban-controls select').first.input_value() == city
            if task == 'risk':
                expect(page.locator('#urban-result')).to_contain_text('not estimable' if lang == 'en' else 'Nicht bestimmbar')
            if task == 'infrastructure':
                page.locator('#assume-speed').fill('-10')
                with page.expect_download() as download:
                    page.locator('.report-actions button').first.click()
                record=json.loads(Path(download.value.path()).read_text())
                assert record['segment']==selected and record['rate_per_million_distance'] is None
                assert record['scenarios']['speed']['assumed_change_percent']==-10
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
            page.screenshot(path=out / f'urban-{task}-{lang}-{width}.png', full_page=True)
        page.locator('#perspectives a').first.click(); expect(page.locator('#today')).to_be_visible()
        assert not errors, errors
        ctx.close()
    browser.close()
