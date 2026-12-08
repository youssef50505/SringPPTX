"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const Core = require("../deck-core.js");
const ROOT = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const css = fs.readFileSync(path.join(ROOT, "styles.css"), "utf8");

test("clampIndex keeps the index inside the deck", () => {
  assert.strictEqual(Core.clampIndex(-3, 5), 0);
  assert.strictEqual(Core.clampIndex(0, 5), 0);
  assert.strictEqual(Core.clampIndex(4, 5), 4);
  assert.strictEqual(Core.clampIndex(9, 5), 4);
  assert.strictEqual(Core.clampIndex(NaN, 5), 0);
  assert.strictEqual(Core.clampIndex(2, 0), 0);
});

test("next and prev stop at the ends instead of wrapping", () => {
  assert.strictEqual(Core.nextIndex(0, 5), 1);
  assert.strictEqual(Core.nextIndex(4, 5), 4);
  assert.strictEqual(Core.prevIndex(4, 5), 3);
  assert.strictEqual(Core.prevIndex(0, 5), 0);
});

test("progress starts above zero and ends at 100", () => {
  assert.strictEqual(Core.progressPercent(0, 5), 20);
  assert.strictEqual(Core.progressPercent(4, 5), 100);
  assert.strictEqual(Core.progressPercent(0, 0), 0);
});

test("deep-dive titles follow the slide and fall back safely", () => {
  const titles = ["a", "b", "c"];
  assert.strictEqual(Core.titleFor(titles, 1, "x"), "b");
  assert.strictEqual(Core.titleFor(titles, 99, "x"), "c");
  assert.strictEqual(Core.titleFor(null, 0, "x"), "x");
  assert.strictEqual(Core.titleFor(["", "b"], 0, "x"), "x");
});

test("only real slide links are accepted from the URL hash", () => {
  assert.strictEqual(Core.slideFromHash("#slide-1", 5), 0);
  assert.strictEqual(Core.slideFromHash("#slide-5", 5), 4);
  assert.strictEqual(Core.slideFromHash("#slide-6", 5), -1);
  assert.strictEqual(Core.slideFromHash("#slide-0", 5), -1);
  assert.strictEqual(Core.slideFromHash("#other", 5), -1);
  assert.strictEqual(Core.slideFromHash("", 5), -1);
});

test("the page has no emoji in its interface", () => {
  const emoji = html.match(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}]/gu) || [];
  assert.deepStrictEqual(emoji, []);
});

test("the deck is a single document with one h1 and a declared language", () => {
  assert.match(html, /<html lang="en"/);
  const h1s = html.match(/<h1[\s>]/g) || [];
  assert.strictEqual(h1s.length, 1);
});

test("every image carries an alt attribute", () => {
  const images = html.match(/<img\b[^>]*>/g) || [];
  assert.ok(images.length > 0);
  images.forEach((tag) => assert.match(tag, /\balt="/, `missing alt: ${tag}`));
});

test("tab controls expose their state to assistive technology", () => {
  const tabs = html.match(/<button class="frame-tab[^"]*"[^>]*>/g) || [];
  assert.ok(tabs.length >= 6);
  tabs.forEach((tag) => {
    assert.match(tag, /role="tab"/);
    assert.match(tag, /aria-selected="(true|false)"/);
  });
  assert.match(html, /role="tablist"/);
  assert.match(html, /role="tabpanel"/);
});

test("the deep dive is a labelled modal dialog", () => {
  assert.match(html, /id="deepDiveOverlay"[^>]*role="dialog"/);
  assert.match(html, /aria-modal="true"/);
  assert.match(html, /aria-labelledby="deepDiveModalTitle"/);
});

test("icon-only buttons are named", () => {
  const empty = html.match(/<button[^>]*>\s*<\/button>/g) || [];
  assert.deepStrictEqual(empty, [], "a button has no accessible name");
  assert.match(html, /id="btnCloseDeepDive"[^>]*aria-label="/);
});

test("the closed notes drawer is out of the tab order and hidden from assistive technology", () => {
  const drawer = html.match(/<aside class="notes-drawer"[^>]*>/);
  assert.ok(drawer, "expected the notes drawer markup");
  const tag = drawer[0];
  assert.match(tag, /aria-hidden="true"/, "a closed drawer must be hidden from assistive technology: " + tag);
  assert.match(tag, /\binert\b/, "a closed drawer must be inert, or its close button stays tabbable while it is off-screen: " + tag);

  const engine = fs.readFileSync(path.join(ROOT, "app.js"), "utf8");
  const toggle = engine.match(/prototype\.toggleNotes = function[\s\S]*?\n  \};/);
  assert.ok(toggle, "expected the notes toggle in app.js");
  assert.match(toggle[0], /inert/, "toggling the drawer must add and remove inert, not only the open class");
});

test("the page loads no third-party script or stylesheet", () => {
  assert.doesNotMatch(html, /<script[^>]+src="https?:\/\//);
  assert.doesNotMatch(html, /<link[^>]+href="https?:\/\//);
});

test("the announcer is visually hidden", () => {
  assert.match(html, /id="slideAnnouncer"/);
  assert.match(css, /\.sr-only\s*\{/);
});

test("the deck core loads before the engine", () => {
  const coreAt = html.indexOf('src="deck-core.js"');
  const appAt = html.indexOf('src="app.js"');
  assert.ok(coreAt > 0 && appAt > coreAt);
});
