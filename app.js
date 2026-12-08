/**
 * Spring Presentation Deck Engine
 * Unit 13: Advanced Software Development - NTG ATS
 * Presenters: Belal Soliman & Youssef Hassan
 */
(function () {
  "use strict";

  var Core = window.DeckCore;

  function PresentationDeck() {
    this.currentSlide = 0;
    this.isDeepDiveOpen = false;
    this.isNotesOpen = false;
    this.lastFocused = null;

    this.deepDiveTitles = [
      "Curriculum Scope & Learning Outcomes",
      "J2EE vs. Spring Classic vs. Spring Boot",
      "The 7-Step Spring Bean Lifecycle & Scopes",
      "Unit Testing with DI & Mockito",
      "Unit 13 Master Summary & Spring Tools 4"
    ];

    this.slides = Array.prototype.slice.call(document.querySelectorAll(".slide"));
    this.totalSlides = this.slides.length;
    this.deepDivePanels = Array.prototype.slice.call(document.querySelectorAll(".deep-dive-panel"));
    this.speakerNotes = Array.prototype.slice.call(document.querySelectorAll(".speaker-slide-notes"));
    this.btnPrev = document.getElementById("btnPrev");
    this.btnNext = document.getElementById("btnNext");
    this.deepDiveOverlay = document.getElementById("deepDiveOverlay");
    this.deepDiveModalTitle = document.getElementById("deepDiveModalTitle");
    this.notesDrawer = document.getElementById("notesDrawer");
    this.progressBar = document.getElementById("progressBar");
    this.announcer = document.getElementById("slideAnnouncer");

    this.init();
  }

  PresentationDeck.prototype.init = function () {
    this.bindEvents();
    this.bindFrameTabs();
    var fromHash = Core.slideFromHash(window.location.hash, this.totalSlides);
    this.goToSlide(fromHash >= 0 ? fromHash : 0, { silent: true });
  };

  PresentationDeck.prototype.bindEvents = function () {
    var self = this;

    if (this.btnPrev) this.btnPrev.addEventListener("click", function () { self.prev(); });
    if (this.btnNext) this.btnNext.addEventListener("click", function () { self.next(); });

    var btnHeroStart = document.getElementById("btnHeroStart");
    if (btnHeroStart) btnHeroStart.addEventListener("click", function () { self.next(); });

    var btnHeroDeepDive = document.getElementById("btnHeroDeepDive");
    if (btnHeroDeepDive) btnHeroDeepDive.addEventListener("click", function () { self.openDeepDive(); });

    Array.prototype.forEach.call(document.querySelectorAll(".trigger-deep-dive"), function (btn) {
      btn.addEventListener("click", function () { self.openDeepDive(); });
    });

    var btnCloseDeepDive = document.getElementById("btnCloseDeepDive");
    if (btnCloseDeepDive) btnCloseDeepDive.addEventListener("click", function () { self.closeDeepDive(); });

    if (this.deepDiveOverlay) {
      this.deepDiveOverlay.addEventListener("click", function (event) {
        if (event.target === self.deepDiveOverlay) self.closeDeepDive();
      });
    }

    var btnCloseNotes = document.getElementById("btnCloseNotes");
    if (btnCloseNotes) btnCloseNotes.addEventListener("click", function () { self.toggleNotes(false); });

    window.addEventListener("keydown", function (event) { self.handleKeydown(event); });
    window.addEventListener("hashchange", function () {
      var index = Core.slideFromHash(window.location.hash, self.totalSlides);
      if (index >= 0) self.goToSlide(index, { silent: true });
    });
  };

  /** Tab switching inside each diagram frame. */
  PresentationDeck.prototype.bindFrameTabs = function () {
    Array.prototype.forEach.call(document.querySelectorAll(".diagram-frame"), function (frame) {
      var tabs = Array.prototype.slice.call(frame.querySelectorAll(".frame-tab"));
      var panels = Array.prototype.slice.call(frame.querySelectorAll(".frame-panel"));

      function select(tab) {
        var target = tab.dataset.target;
        tabs.forEach(function (item) {
          var on = item === tab;
          item.classList.toggle("active", on);
          item.setAttribute("aria-selected", String(on));
          item.tabIndex = on ? 0 : -1;
        });
        panels.forEach(function (panel) {
          var on = panel.dataset.panel === target;
          panel.classList.toggle("active", on);
          panel.hidden = !on;
        });
      }

      tabs.forEach(function (tab, index) {
        tab.addEventListener("click", function () { select(tab); });
        tab.addEventListener("keydown", function (event) {
          var step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
          if (!step) return;
          event.preventDefault();
          var next = tabs[(index + step + tabs.length) % tabs.length];
          select(next);
          next.focus();
        });
      });
    });
  };

  /** True when the keystroke belongs to a control the user is operating. */
  function isInteractiveTarget(target) {
    if (!target || !target.tagName) return false;
    var tag = target.tagName.toLowerCase();
    return (
      tag === "button" ||
      tag === "a" ||
      tag === "input" ||
      tag === "textarea" ||
      tag === "select" ||
      target.isContentEditable === true
    );
  }

  PresentationDeck.prototype.handleKeydown = function (event) {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;

    // The dialog owns the keyboard while it is open.
    if (this.isDeepDiveOpen) {
      if (event.key === "Escape") {
        event.preventDefault();
        this.closeDeepDive();
      } else if (event.key === "Tab") {
        this.trapFocus(event);
      }
      return;
    }

    // Letter shortcuts stay available wherever focus is.
    if (event.key === "d" || event.key === "D" || event.code === "KeyD") {
      event.preventDefault();
      this.openDeepDive();
      return;
    }
    if (event.key === "n" || event.key === "N" || event.code === "KeyN") {
      this.toggleNotes();
      return;
    }
    if (event.key === "f" || event.key === "F" || event.code === "KeyF") {
      this.toggleFullscreen();
      return;
    }

    // Space and Enter belong to a focused button; letting both the keydown
    // handler and the button's own click fire skipped two slides at once.
    if (isInteractiveTarget(event.target)) return;

    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
      case " ":
      case "PageDown":
      case "Enter":
        event.preventDefault();
        this.next();
        break;

      case "ArrowLeft":
      case "ArrowUp":
      case "PageUp":
      case "Backspace":
        event.preventDefault();
        this.prev();
        break;

      case "Escape":
        if (this.isNotesOpen) this.toggleNotes(false);
        break;
    }

  };

  PresentationDeck.prototype.trapFocus = function (event) {
    if (!this.deepDiveOverlay) return;
    var focusable = this.deepDiveOverlay.querySelectorAll(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  PresentationDeck.prototype.goToSlide = function (index, options) {
    var opts = options || {};
    var target = Core.clampIndex(index, this.totalSlides);
    if (target === this.currentSlide && !opts.force) {
      // Still sync the chrome the first time around.
    }
    this.currentSlide = target;

    this.slides.forEach(function (slide, idx) {
      slide.classList.toggle("active", idx === target);
      slide.classList.toggle("prev", idx < target);
      slide.setAttribute("aria-hidden", String(idx !== target));
    });

    this.deepDivePanels.forEach(function (panel, idx) {
      panel.classList.toggle("active", idx === target);
    });

    this.speakerNotes.forEach(function (note, idx) {
      note.classList.toggle("active", idx === target);
    });

    // aria-disabled instead of disabled: a disabled button loses focus, which
    // dropped keyboard users out of the deck at the first and last slide.
    if (this.btnPrev) this.btnPrev.setAttribute("aria-disabled", String(target === 0));
    if (this.btnNext) this.btnNext.setAttribute("aria-disabled", String(target === this.totalSlides - 1));

    this.updateProgressBar();
    this.updateDeepDiveTitle();

    if (!opts.silent && this.announcer) {
      this.announcer.textContent = "السلايد " + (target + 1) + " من " + this.totalSlides;
    }
    if (!opts.silent) {
      var hash = "#slide-" + (target + 1);
      if (window.location.hash !== hash) {
        window.history.replaceState(null, "", hash);
      }
    }
  };

  PresentationDeck.prototype.updateProgressBar = function () {
    if (!this.progressBar) return;
    this.progressBar.style.width = Core.progressPercent(this.currentSlide, this.totalSlides) + "%";
  };

  PresentationDeck.prototype.updateDeepDiveTitle = function () {
    if (!this.deepDiveModalTitle) return;
    this.deepDiveModalTitle.textContent = Core.titleFor(this.deepDiveTitles, this.currentSlide, "Deep Dive");
  };

  PresentationDeck.prototype.next = function () {
    this.goToSlide(Core.nextIndex(this.currentSlide, this.totalSlides));
  };

  PresentationDeck.prototype.prev = function () {
    this.goToSlide(Core.prevIndex(this.currentSlide, this.totalSlides));
  };

  PresentationDeck.prototype.openDeepDive = function () {
    if (!this.deepDiveOverlay) return;
    this.lastFocused = document.activeElement;
    this.updateDeepDiveTitle();
    this.deepDiveOverlay.classList.add("open");
    this.isDeepDiveOpen = true;

    // Wait one frame: the overlay only becomes focusable once the open class
    // has been applied and the element is no longer display:none.
    window.requestAnimationFrame(function () {
      var close = document.getElementById("btnCloseDeepDive");
      if (close && close.offsetParent !== null) {
        close.focus();
      } else {
        this.deepDiveOverlay.focus();
      }
    }.bind(this));
  };

  PresentationDeck.prototype.closeDeepDive = function () {
    if (!this.deepDiveOverlay) return;
    this.deepDiveOverlay.classList.remove("open");
    this.isDeepDiveOpen = false;
    if (this.lastFocused && typeof this.lastFocused.focus === "function") {
      this.lastFocused.focus();
    }
    this.lastFocused = null;
  };

  PresentationDeck.prototype.toggleNotes = function (forceState) {
    if (!this.notesDrawer) return;
    this.isNotesOpen = forceState !== undefined ? forceState : !this.isNotesOpen;
    this.notesDrawer.classList.toggle("open", this.isNotesOpen);
    this.notesDrawer.setAttribute("aria-hidden", String(!this.isNotesOpen));
    // The drawer is parked off-screen rather than display:none, so without inert its
    // close button stays in the tab order while nobody can see it.
    if (this.isNotesOpen) {
      this.notesDrawer.removeAttribute("inert");
    } else {
      this.notesDrawer.setAttribute("inert", "");
    }
  };

  PresentationDeck.prototype.toggleFullscreen = function () {
    if (!document.fullscreenElement) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(function () {});
      }
    } else if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  };

  document.addEventListener("DOMContentLoaded", function () {
    window.presentationDeck = new PresentationDeck();
  });
})();
