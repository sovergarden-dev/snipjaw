"""Replay only ordinary table controls in desktop Chrome, served from the selected game directory."""
import argparse
import functools
import http.server
import json
from pathlib import Path
import threading
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class QuietServer(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def capture(page, path):
    for quality in (92, 85, 76, 68, 60, 52):
        data = page.screenshot(type="jpeg", quality=quality, path=str(path))
        if len(data) <= 262144:
            print(path.name, len(data), "bytes, quality", quality)
            return
    raise ValueError("JPEG too large")


def replay(browser, origin, shot, output, mouse=False):
    ctx = browser.new_context(viewport={"width": 1280, "height": 800}, device_scale_factor=1)
    faults = []
    def intercept(route):
        if urlsplit(route.request.url).netloc == urlsplit(origin).netloc:
            route.continue_()
        else:
            faults.append(route.request.url)
            route.abort()
    ctx.route("**/*", intercept)
    page = ctx.new_page()
    page.on("pageerror", lambda error: faults.append(str(error)))
    page.on("console", lambda msg: faults.append(msg.text) if msg.type == "error" else None)
    page.goto(origin + "/?seed=" + str(shot["seed"]))
    stage = page.locator("#stage")
    page.wait_for_selector('[data-phase="title"]')
    def activate(id):
        button = page.locator("#" + id)
        if mouse:
            button.click()
        else:
            button.focus()
            page.keyboard.press("Enter")
    for action in shot["inputs"]:
        if isinstance(action, str):
            activate(action)
            continue
        head, body, cut = action
        if mouse:
            page.locator(".pickHead").nth(head).click()
            page.locator(".pickBody").nth(body).click()
        else:
            for key in ("h", str(head+1), "b", str(body+1)):
                page.keyboard.press(key)
        if (page.locator("#cut").get_attribute("aria-pressed") == "true") != bool(cut):
            if mouse:
                activate("cut")
            else:
                page.keyboard.press("s")
        before = stage.get_attribute("data-turn")
        activate("primary")
        page.wait_for_function("turn => { const s=document.querySelector('#stage').dataset; return s.turn!==turn || ['win','draw','loss'].includes(s.phase) }", arg=before)
    page.wait_for_selector(shot["wait"])
    for selector, expected in shot.get("expect", {}).items():
        node = page.locator(selector)
        if expected is None:
            assert node.is_hidden(), selector
        else:
            assert node.is_visible(), selector
            assert " ".join(node.inner_text().split()) == expected, (selector, node.inner_text(), expected)
    page.mouse.move(5, 5)
    page.wait_for_timeout(950)
    if output:
        capture(page, output / shot["name"])
    print("Verified", shot["name"], stage.get_attribute("data-phase"), page.locator("#hp").inner_text(), page.locator("#bossHP").inner_text())
    ctx.close()
    if faults:
        raise RuntimeError(faults)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--game", type=Path, default=ROOT / "game")
    parser.add_argument("--shots", type=Path, default=ROOT / "shots.json")
    parser.add_argument("--capture", type=Path)
    parser.add_argument("--mouse", action="store_true")
    args = parser.parse_args()
    if args.capture:
        args.capture.mkdir(parents=True, exist_ok=True)
    handler = functools.partial(QuietServer, directory=str(args.game.resolve()))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel="chrome", args=["--enable-unsafe-swiftshader"])
            for shot in json.loads(args.shots.read_text(encoding="utf-8")):
                replay(browser, "http://127.0.0.1:" + str(server.server_port), shot, args.capture, args.mouse)
            browser.close()
    finally:
        server.shutdown()
        server.server_close()


if __name__ == "__main__":
    main()
