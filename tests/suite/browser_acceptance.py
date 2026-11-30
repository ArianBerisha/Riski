"""Real Chromium acceptance. Run from an isolated Python environment with Playwright."""
import json
import platform
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[2]


class ProjectFiles(SimpleHTTPRequestHandler):
    def do_GET(self):
        prefix = "/Riski/"
        if not urlsplit(self.path).path.startswith(prefix):
            self.send_error(404)
            return
        self.path = self.path[len(prefix) - 1:]
        super().do_GET()


def exercise(page, tmp):
    output = page.locator("section[aria-live]")
    inputs = page.locator("form")
    cards = output.locator(".datum")

    def add(mode, distance):
        inputs.locator("select").first.select_option(mode)
        inputs.get_by_role("spinbutton").fill(distance)
        inputs.get_by_role("button").click()

    expect(page.get_by_role("heading", name="Mobility Risk · Preview")).to_be_visible()
    expect(output).to_contain_text("Noch keine Aktivitäten")
    add("car", "")
    expect(page.locator("ol li")).to_have_count(0)
    add("car", "0")
    expect(cards.last.locator("p").first).to_have_text("0 µMort")
    page.get_by_role("button", name="Entfernen").click()
    add("car", "20")
    expect(cards.last.locator("p").first).to_have_text("0,04 µMort")
    add("bicycle", "20")
    expect(cards.last.locator("p").first).to_have_text("Nur berechenbarer Anteil: 0,04 µMort")
    expect(cards.last).to_contain_text("Fahrrad: keine belastbare Rate")
    page.get_by_role("button", name="Tag speichern").click()
    expect(page.locator("details")).to_have_count(1)
    page.reload()
    expect(page.locator("ol li")).to_have_count(2)
    expect(cards.last).to_contain_text("Nur berechenbarer Anteil: 0,04 µMort")
    page.locator("details summary").click()
    expect(page.locator("details .datum").last).to_contain_text("Fahrrad: keine belastbare Rate")

    for language, toggle in [("en", "English"), ("de", "Deutsch")]:
        page.get_by_role("button", name=toggle, exact=True).click()
        expect(page.locator("html")).to_have_attribute("lang", language)
        export = page.get_by_role("button", name="Export JSON" if language == "en" else "JSON exportieren")
        expect(export).to_be_visible()
        page.locator("details summary").click()
        with page.expect_download() as download:
            export.click()
        file = Path(tmp) / (language + ".json")
        assert download.value.suggested_filename == "riski-mobility-day.json"
        download.value.save_as(file)
        data = json.loads(file.read_bytes())
        assert len(data["history"]) == 1
        assert data["history"][0]["activities"] == data["activities"]
        assert data["history"][0]["result"] == data["result"]
        car, bike = data["activities"]
        assert (car["mode"], bike["mode"], car["n"], bike["n"]) == ("car", "bicycle", 20, 20)
        assert data["result"]["endpoints"]["death"]["coveredValue"] == 3.999999920178965e-8
        for i, key in enumerate(("crash", "minor", "serious", "death")):
            r = data["result"]["endpoints"][key]
            assert r["status"] == "partial" and "totalValue" not in r
            assert [x["id"] for x in r["covered"]] == [car["id"]]
            reason = "noRate" if key == "death" else "noEndpoint"
            assert r["excluded"] == [{"id": bike["id"], "reason": reason}]
            # Compare the real file to the actual DOM in both places, at UI precision.
            number = page.evaluate("([lang,n]) => new Intl.NumberFormat(lang,{maximumSignificantDigits:6}).format(n)",
                                   [language, r["coveredValue"] * (1e6 if key == "death" else 100)])
            text = ("Covered activities only: " if language == "en" else "Nur berechenbarer Anteil: ") + number
            text += " µMort" if key == "death" else " %"
            for group in (cards, page.locator("details .datum")):
                expect(group.nth(i).locator("p").first).to_have_text(text)
                expect(group.nth(i).locator("p").first).to_be_visible()
    # Bicycle alone: no zero number and no covered subtotal.
    page.get_by_role("button", name="Entfernen").first.click()
    expect(cards.last.locator("p").first).to_have_text("Nicht bestimmbar")


def main():
    with sync_playwright() as pw, TemporaryDirectory() as tmp:
        browser = pw.chromium.launch()
        server = ThreadingHTTPServer(("127.0.0.1", 0), partial(ProjectFiles, directory=str(ROOT)))
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            context = browser.new_context(accept_downloads=True)
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            response = page.goto(f"http://127.0.0.1:{server.server_port}/Riski/suite.html#mobility")
            assert response and response.ok
            exercise(page, tmp)
            assert not errors, errors
            print(f"PASS Chromium {browser.version} | Python {platform.python_version()} | {platform.system()}")
        finally:
            browser.close()
            server.shutdown()
            thread.join()
            server.server_close()


if __name__ == "__main__":
    main()
