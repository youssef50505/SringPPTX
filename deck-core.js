/**
 * Pure deck navigation helpers, shared by the page and the tests.
 */
(function (root, factory) {
  var api = factory();
  root.DeckCore = api;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function clampIndex(index, total) {
    if (!Number.isFinite(index) || total <= 0) return 0;
    var value = Math.trunc(index);
    if (value < 0) return 0;
    if (value > total - 1) return total - 1;
    return value;
  }

  function nextIndex(index, total) {
    return clampIndex(clampIndex(index, total) + 1, total);
  }

  function prevIndex(index, total) {
    return clampIndex(clampIndex(index, total) - 1, total);
  }

  function progressPercent(index, total) {
    if (!total || total <= 0) return 0;
    return Math.round(((clampIndex(index, total) + 1) / total) * 100);
  }

  function titleFor(titles, index, fallback) {
    if (!Array.isArray(titles)) return fallback;
    var title = titles[clampIndex(index, titles.length)];
    return typeof title === "string" && title ? title : fallback;
  }

  // "#slide-3" -> 2. Returns -1 for anything that is not a slide link.
  function slideFromHash(hash, total) {
    var match = /^#slide-(\d+)$/.exec(String(hash || ""));
    if (!match) return -1;
    var index = Number(match[1]) - 1;
    if (!Number.isInteger(index) || index < 0 || index >= total) return -1;
    return index;
  }

  return {
    clampIndex: clampIndex,
    nextIndex: nextIndex,
    prevIndex: prevIndex,
    progressPercent: progressPercent,
    titleFor: titleFor,
    slideFromHash: slideFromHash
  };
});
