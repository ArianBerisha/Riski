"""Use a fresh Playwright Chromium context against a local checkout, never production."""
import argparse
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--base", default="http://127.0.0.1:8783/")
    parser.add_argument("--screenshots", type=Path)
    args = parser.parse_args()
    base = args.base.rstrip("/") + "/"
    if urlparse(base).hostname not in ("localhost", "127.0.0.1"):
        parser.error("Use a local development server.")
    if args.screenshots:
        args.screenshots.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        try:
            for width in (1440, 820):
                context = browser.new_context(viewport={"width":width,"height":960}, reduced_motion="reduce")
                page = context.new_page()
                errors = []
                page.on("pageerror", lambda exc: errors.append(str(exc)))
                page.goto(base)
                page.get_by_role("link", name="Classic Mobility", exact=True).click()
                expect(page.locator("#activities .activity").first).to_be_visible()
                page.goto(base+"routes.html?lang=en")
                expect(page.locator("#map")).to_be_visible()
                page.goto(base+"engineering.html?lang=en")
                tabs=page.locator("#tabs")
                expect(tabs.get_by_role("button")).to_have_count(4)
                page.locator("#settings select").first.select_option("fouled")
                page.get_by_role("button", name="HX-101 · Degraded →").click()
                expect(page.locator("#pid-HX-101")).to_be_visible()
                expect(page.locator("#plant-HX-101")).to_have_attribute("aria-current","true")
                page.locator("#pid-P-102").focus()
                page.keyboard.press("Enter")
                expect(page.locator("#plant-P-102")).to_have_attribute("aria-current","true")
                if args.screenshots:
                    page.screenshot(path=args.screenshots/f"plant-{width}.png")
                tabs.get_by_role("button", name="Analysis", exact=True).click()
                page.get_by_text("Model and limitations", exact=True).click()
                expect(page.locator("#view pre")).to_be_visible()
                tabs.get_by_role("button", name="Scenarios", exact=True).click()
                expect(page.locator("#plant-outlook svg")).to_be_visible()
                tabs.get_by_role("button", name="Overview", exact=True).click()
                expect(page.locator("#plant-outlook")).to_be_hidden()
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), "page overflow"
                assert not errors, errors
                context.close()
                print(f"PASS Chromium {browser.version} at {width}px")
        finally:
            browser.close()


if __name__ == "__main__":
    main()
