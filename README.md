<div align="center">

# Spring Framework &amp; Spring Boot · Unit 13 Deck

**A five-slide web presentation on the Spring Framework and Spring Boot, built as a small web app instead of a PowerPoint file.**

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
![HTML](https://img.shields.io/badge/HTML5-e34f26)
![CSS](https://img.shields.io/badge/CSS3-1572b6)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-f7df1e)

<img src="docs/screenshots/cover.png" alt="Cover slide: SPRING Framework and Spring Boot, NTG Applied Technology Schools, Unit 13" width="860">

</div>

## What is this?

A slide deck for **Unit 13: Advanced Software Development** at NTG Applied Technology Schools, presented in class. It runs in the browser: one 16:9 stage, five slides, arrow keys to move, a progress bar across the top, and a deep-dive panel plus speaker notes attached to every slide.

The topic is the Spring ecosystem: why it exists, how the container works, and what dependency injection and aspect-oriented programming actually do to your code.

## Slides

| # | Slide | What it covers |
|---|-------|----------------|
| 1 | Cover | Title, school and unit, presenters |
| 2 | Overview & evolution | From J2EE and classic Spring to Spring Boot, and what each one fixed |
| 3 | Inversion of Control & the container | Beans, the application context, scopes, the bean lifecycle |
| 4 | Dependency Injection & AOP | Constructor/setter/field injection, cross-cutting concerns, proxies |
| 5 | Closing | Summary and the tools a Spring developer uses day to day |

Each slide has two extra layers you can open without leaving it:

- **Deep dive** button: a modal with the material that did not fit on the slide (the 7-step bean lifecycle, unit testing with JUnit and Mockito, the Spring Tools 4 suite, and so on).
- **Notes** button: a drawer with the speaker notes for that slide.

## What you can learn from it

- **The Spring concepts themselves.** The deck is written as a study reference, not only as something to read out loud. The deep-dive panels carry the parts a lecture usually skips: why a bean has seven lifecycle steps, what a proxy does to a method call, and how a test wires a class with mocks instead of a container.
- **How to build a presentation as a web page.** A deck is a list of slides plus one index. `app.js` holds a single `PresentationDeck` class that owns the current slide, moves the progress bar, opens the overlays and binds the keyboard. That is the same shape as any small UI with state.
- **Diagrams as SVG, not screenshots.** The five diagrams under `assets/diagrams/` are hand-written SVG, so they stay sharp at any projector resolution and their text stays selectable.

## Tech

- HTML5 and CSS3 (custom properties, grid, 3D transforms for the slide transition), no framework and no build step
- Vanilla JavaScript, one class, no dependencies
- SVG diagrams, plus PNG/JPEG logos and photos under `assets/images/`

## Run it

```bash
git clone https://github.com/youssef50505/SringPPTX.git
cd SringPPTX
```

Then open `index.html` in a browser. A local server is not required, but it is nicer for reloads:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Keys: `←` / `→` or `Space` to change slides, `D` for the deep dive, `N` for the notes.

## Project layout

```
index.html                 five slides, one section each
styles.css                 stage, slide layout, overlays, transitions
app.js                     the deck engine (navigation, progress, overlays)
assets/diagrams/           five SVG diagrams
assets/images/             logos and photos used on the slides
extracted_media/lesson1/   images pulled from the original lesson material
docs/screenshots/          the screenshot above
```

## Editing the content

The slides are plain HTML inside `index.html`. Add a `<section class="slide" id="slideN">`, then update `totalSlides` and the `deepDiveTitles` array at the top of `app.js`. Nothing else needs to change.

## Author

Youssef Hassan

## License

MIT. See [LICENSE](LICENSE).
