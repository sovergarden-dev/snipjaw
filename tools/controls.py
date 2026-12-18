"""Check the two opening alternatives and input boundaries against a served game."""
import sys
from playwright.sync_api import sync_playwright


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome", args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width":1280, "height":800}, reduced_motion="reduce")
    page.goto(sys.argv[1] + "/?seed=1")
    page.wait_for_selector("[data-phase=title]")
    def text(id):
        return page.locator("#" + id).inner_text()
    def keys(*sequence):
        for key in sequence:
            page.keyboard.press(key)
    def button(id):
        page.locator("#" + id).click()
    def wait_turn(turn):
        page.wait_for_selector(f"[data-turn='{turn}'][data-phase=play]")
    assert (text("deal"), text("take")) == ("1 → 7", "6 → 2")
    button("rulesButton")
    assert "Even odds" in text("ruleOdds")
    keys("Escape")
    page.locator(".pickWhole").first.click()
    assert (text("deal"), text("take")) == ("0 → 5", "6 → 0")
    button("primary")
    page.locator("#primary").dblclick(delay=1)
    wait_turn(2)
    assert (text("hp"), text("bossHP")) == ("16 HP", "9 HP")
    assert page.locator("#cut").is_disabled()
    button("rulesButton")
    button("title")
    keys("h", "4", "b", "2", "s")
    assert (text("deal"), text("take")) == ("1", "0")
    button("primary")
    button("primary")
    wait_turn(2)
    assert (text("hp"), text("bossHP")) == ("16 HP", "13 HP")
    keys("1","s")
    assert text("deal").endswith("→ 9")
    button("primary")
    wait_turn(3)
    assert (text("hp"), text("bossHP")) == ("16 HP", "4 HP")
    button("rulesButton")
    button("fresh")
    assert page.locator("#odds").is_hidden()
    keys("s","Escape")
    assert page.locator("#cut").get_attribute("aria-pressed") == "false"
    page.set_viewport_size({"width":880,"height":600})
    page.locator(".pickWhole").nth(3).click()
    assert "4" in text("stitch")
    keys("Tab")
    assert page.locator("button:focus").count() == 1
    page.set_viewport_size({"width":1280,"height":800})
    button("rulesButton")
    button("title")
    keys("s")
    assert (text("deal"),text("take")) == ("1","6")
    keys("s")
    assert (text("deal"),text("take")) == ("1 → 7","6 → 2")
    button("primary")
    assert (text("deal"),text("take")) == ("1 → 7","6 → 2")
    button("primary")
    wait_turn(2)
    assert (text("hp"),text("bossHP")) == ("14 HP","7 HP")
    assert page.locator("#cut").is_disabled()
    print("Chrome: defensive CUT, saved CUT vs 9, repeated click, Title, New Run, Escape, focus, resize and reduced motion passed.")
    browser.close()
