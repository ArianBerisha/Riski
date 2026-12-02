"""python tests/design/wordmark_parity.py http://localhost:8000/ /tmp/riski-wordmarks"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
base=sys.argv[1].rstrip('/')+'/';out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
measure='''w=>{const origin=w.getBoundingClientRect();return [w,w.querySelector('sup'),w.querySelector('i')].map(e=>{const c=getComputedStyle(e),r=e.getBoundingClientRect();return [e.tagName,e.textContent,...['fontFamily','fontSize','fontWeight','fontStyle','lineHeight','letterSpacing','verticalAlign','color','backgroundColor','position','borderRadius'].map(k=>c[k]),r.width,r.height,r.x-origin.x,r.y-origin.y]})}'''
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for w,h in [(1440,900),(390,844)]:
        page=browser.new_page(viewport={'width':w,'height':h},device_scale_factor=1,service_workers='block');reference=None
        for path in ['plantlife','index','mobility']:
            page.goto(base+path+'.html?lang=en');word=page.locator('header a.brand > span.wordmark');expect(word).to_be_visible();page.evaluate('document.fonts.ready');expect(word.locator('sup')).to_have_text('i');expect(word.locator('img,svg')).to_have_count(0);actual=word.evaluate(measure);word.screenshot(path=out/f'{path}-{w}.png');
            if reference is None:reference=actual
            else:assert actual==reference,(path,w,reference,actual)
        page.close()
    browser.close()
