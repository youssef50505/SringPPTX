/**
 * Spring Presentation Deck Engine
 * Unit 13: Advanced Software Development - NTG ATS
 * Presenters: Belal Soliman & Youssef Hassan
 */

class PresentationDeck {
  constructor() {
    this.currentSlide = 0;
    this.totalSlides = 5;
    this.isDeepDiveOpen = false;
    this.isNotesOpen = false;

    // Deep-Dive titles per slide
    this.deepDiveTitles = [
      'Curriculum Scope & Learning Outcomes',
      'J2EE vs. Spring Classic vs. Spring Boot',
      'The 7-Step Spring Bean Lifecycle & Scopes',
      'Unit Testing with DI & Mockito',
      'Unit 13 Master Summary & Spring Tools 4'
    ];

    // Cache DOM Elements
    this.slides = document.querySelectorAll('.slide');
    this.deepDivePanels = document.querySelectorAll('.deep-dive-panel');
    this.speakerNotes = document.querySelectorAll('.speaker-slide-notes');
    this.btnPrev = document.getElementById('btnPrev');
    this.btnNext = document.getElementById('btnNext');
    this.deepDiveOverlay = document.getElementById('deepDiveOverlay');
    this.deepDiveModalTitle = document.getElementById('deepDiveModalTitle');
    this.notesDrawer = document.getElementById('notesDrawer');
    this.progressBar = document.getElementById('progressBar');

    this.init();
  }

  init() {
    this.bindEvents();
    this.bindFrameTabs();
    this.goToSlide(0);
  }

  bindEvents() {
    // Navigation Buttons
    if (this.btnPrev) this.btnPrev.addEventListener('click', () => this.prev());
    if (this.btnNext) this.btnNext.addEventListener('click', () => this.next());

    // Hero Slide Buttons
    const btnHeroStart = document.getElementById('btnHeroStart');
    if (btnHeroStart) btnHeroStart.addEventListener('click', () => this.next());

    const btnHeroDeepDive = document.getElementById('btnHeroDeepDive');
    if (btnHeroDeepDive) btnHeroDeepDive.addEventListener('click', () => this.openDeepDive());

    // Deep Dive Triggers across slides
    document.querySelectorAll('.trigger-deep-dive').forEach(btn => {
      btn.addEventListener('click', () => this.openDeepDive());
    });

    // Close Deep Dive
    const btnCloseDeepDive = document.getElementById('btnCloseDeepDive');
    if (btnCloseDeepDive) btnCloseDeepDive.addEventListener('click', () => this.closeDeepDive());

    if (this.deepDiveOverlay) {
      this.deepDiveOverlay.addEventListener('click', (e) => {
        if (e.target === this.deepDiveOverlay) this.closeDeepDive();
      });
    }

    // Notes Toggle
    const btnToggleNotes = document.getElementById('btnToggleNotes');
    if (btnToggleNotes) btnToggleNotes.addEventListener('click', () => this.toggleNotes());

    const btnCloseNotes = document.getElementById('btnCloseNotes');
    if (btnCloseNotes) btnCloseNotes.addEventListener('click', () => this.toggleNotes(false));

    // Fullscreen Toggle
    const btnFullscreen = document.getElementById('btnFullscreen');
    if (btnFullscreen) btnFullscreen.addEventListener('click', () => this.toggleFullscreen());

    // Keyboard Shortcuts
    window.addEventListener('keydown', (e) => this.handleKeydown(e));
  }

  /** Bind Diagram/Code tab switching within each slide's diagram-frame */
  bindFrameTabs() {
    document.querySelectorAll('.diagram-frame').forEach(frame => {
      const tabs = frame.querySelectorAll('.frame-tab');
      const panels = frame.querySelectorAll('.frame-panel');

      tabs.forEach(tab => {
        tab.addEventListener('click', () => {
          const target = tab.dataset.target;

          // Update tab active state within this frame
          tabs.forEach(t => t.classList.remove('active'));
          tab.classList.add('active');

          // Update panel visibility within this frame
          panels.forEach(p => {
            p.classList.toggle('active', p.dataset.panel === target);
          });
        });
      });
    });
  }

  handleKeydown(e) {
    if (['input', 'textarea'].includes(document.activeElement.tagName.toLowerCase())) return;

    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowDown':
      case ' ':
      case 'PageDown':
      case 'Enter':
        if (!this.isDeepDiveOpen) {
          e.preventDefault();
          this.next();
        }
        break;

      case 'ArrowLeft':
      case 'ArrowUp':
      case 'PageUp':
      case 'Backspace':
        if (!this.isDeepDiveOpen) {
          e.preventDefault();
          this.prev();
        }
        break;

      case 'd':
      case 'D':
      case 'KeyD':
      case 'ي':
        e.preventDefault();
        if (this.isDeepDiveOpen) {
          this.closeDeepDive();
        } else {
          this.openDeepDive();
        }
        break;

      case 'Escape':
        if (this.isDeepDiveOpen) {
          this.closeDeepDive();
        } else if (this.isNotesOpen) {
          this.toggleNotes(false);
        }
        break;

      case 'n':
      case 'N':
      case 'KeyN':
      case 'ى':
        this.toggleNotes();
        break;

      case 'f':
      case 'F':
      case 'KeyF':
      case 'ب':
        this.toggleFullscreen();
        break;
    }
  }

  goToSlide(index) {
    if (index < 0 || index >= this.totalSlides) return;

    this.currentSlide = index;

    // Update Slide active states
    this.slides.forEach((slide, idx) => {
      slide.classList.remove('active', 'prev');
      if (idx === index) {
        slide.classList.add('active');
      } else if (idx < index) {
        slide.classList.add('prev');
      }
    });

    // Update Deep Dive active panel
    this.deepDivePanels.forEach((panel, idx) => {
      panel.classList.toggle('active', idx === index);
    });

    // Update Speaker Notes active panel
    this.speakerNotes.forEach((note, idx) => {
      note.classList.toggle('active', idx === index);
    });

    // Update Navigation Arrow states
    if (this.btnPrev) this.btnPrev.disabled = index === 0;
    if (this.btnNext) this.btnNext.disabled = index === this.totalSlides - 1;

    // Update Progress Bar
    this.updateProgressBar();

    // Update Deep-Dive modal title for the current slide
    this.updateDeepDiveTitle();
  }

  updateProgressBar() {
    if (!this.progressBar) return;
    const progress = ((this.currentSlide + 1) / this.totalSlides) * 100;
    this.progressBar.style.width = progress + '%';
  }

  updateDeepDiveTitle() {
    if (!this.deepDiveModalTitle) return;
    this.deepDiveModalTitle.textContent = this.deepDiveTitles[this.currentSlide] || 'Deep Dive';
  }

  next() {
    if (this.currentSlide < this.totalSlides - 1) {
      this.goToSlide(this.currentSlide + 1);
    }
  }

  prev() {
    if (this.currentSlide > 0) {
      this.goToSlide(this.currentSlide - 1);
    }
  }

  openDeepDive() {
    if (!this.deepDiveOverlay) return;
    this.updateDeepDiveTitle();
    this.deepDiveOverlay.classList.add('open');
    this.isDeepDiveOpen = true;
  }

  closeDeepDive() {
    if (!this.deepDiveOverlay) return;
    this.deepDiveOverlay.classList.remove('open');
    this.isDeepDiveOpen = false;
  }

  toggleNotes(forceState) {
    if (!this.notesDrawer) return;
    this.isNotesOpen = forceState !== undefined ? forceState : !this.isNotesOpen;
    this.notesDrawer.classList.toggle('open', this.isNotesOpen);
  }

  toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      if (document.exitFullscreen) document.exitFullscreen();
    }
  }
}

// Global initialization
document.addEventListener('DOMContentLoaded', () => {
  window.presentationDeck = new PresentationDeck();
});
