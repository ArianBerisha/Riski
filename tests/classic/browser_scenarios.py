"""Run against a local checkout served on port 8783; no production traffic."""
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    for width in (1440,390):
        ctx = browser.new_context(viewport={'width':width,'height':920}, service_workers='block')
        ctx.add_init_script("localStorage.setItem('r8a', '[]')")
        p = ctx.new_page(); errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto('http://127.0.0.1:8783/classic.html?lang=en')
        p.locator('#add').click(); p.get_by_role('button',name='Walking · Great Britain 2023').click()
        expect(p.locator('#activities output')).to_contain_text('GB-DfT-2023-walk-death-v1')
        p.get_by_label('Reference population (scenario)').select_option('ENG-0709-walk-F70plus-h')
        expect(p.locator('#activities output')).to_contain_text('Exposure quantity missing')
        p.get_by_label('Exposure · person-hours').fill('2'); expect(p.locator('#value')).not_to_have_text('—')
        if not p.locator('[data-v=trajectory]').is_visible(): p.locator('#menu').click()
        p.locator('[data-v=trajectory]').click(); expect(p.locator('#trajectory svg')).to_be_visible()
        limit=p.get_by_role('button',name='Favorable · lower limit'); limit.click(); expect(limit).to_have_attribute('aria-pressed','false')
        expect(p.locator('#trajectory output')).to_contain_text('µMort')
        assert not errors,errors
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
        ctx.close()
    browser.close()
