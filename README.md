# Spring Framework & Spring Boot · Unit 13 Deck

[![CI](https://github.com/youssef50505/SringPPTX/actions/workflows/ci.yml/badge.svg)](https://github.com/youssef50505/SringPPTX/actions/workflows/ci.yml)

A five-slide web presentation on the Spring Framework and Spring Boot, built as a small web app instead of a PowerPoint file. Unit 13 at NTG Applied Technology Schools.

![Cover slide](docs/screenshots/cover.png)

## What is this?

One 16:9 stage, five slides, arrow keys to move, a progress bar across the top, and a deep-dive panel plus speaker notes attached to every slide.

| # | Slide | What it covers |
|---|-------|----------------|
| 1 | Cover | Title, school and unit, presenters |
| 2 | Overview & evolution | From J2EE and classic Spring to Spring Boot |
| 3 | Inversion of Control & the container | Beans, the application context, scopes, lifecycle |
| 4 | Dependency Injection & AOP | Constructor/setter/field injection, cross-cutting concerns |
| 5 | Closing | Summary and the tools a Spring developer uses |

## Controls

| Key | Action |
|-----|--------|
| `→` `↓` `Space` `Enter` `PageDown` | Next slide |
| `←` `↑` `PageUp` `Backspace` | Previous slide |
| `D` | Deep dive panel for the current slide |
| `N` | Speaker notes drawer |
| `F` | Fullscreen |
| `Esc` | Close the open panel |

Every slide also has a URL (`#slide-1` … `#slide-5`), so a link can point at one slide.

## Run it

```bash
npm install
npm run serve      # builds dist/ and serves it on http://localhost:8080
```

Or open `index.html` directly; there is no build step needed for development.

## Production build

```bash
npm ci
npm run build          # writes dist/
PORT=8080 npm start    # serves dist/ with gzip, ETag and /healthz
curl -s localhost:8080/healthz
```

Current build:

| File | Source | Built | Gzipped |
|---|---|---|---|
| `assets/app.js` | 13,181 | 7,727 | 2,437 |
| `assets/style.css` | 23,080 | 16,041 | 3,928 |
| `index.html` | 41,614 | 41,587 | 9,687 |
| **Total** | **77,875** | **65,355 (−16%)** | **16,052** |

### Docker

```bash
docker build -t spring-unit13-deck .
docker run --rm -p 8080:8080 spring-unit13-deck
```

Multi-stage (`node:22-alpine` builds, `nginx:1.27-alpine` serves) with a `HEALTHCHECK` on `/healthz`.

### Configuration

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `8080` | Listening port |
| `HOST` | `0.0.0.0` | Bind address |

Copy `.env.example` to `.env`. It lists names only.

## Tests

```bash
npm test    # 15 tests
```

`deck-core.js` holds the navigation maths (clamping, next/previous at the ends, progress, deep-dive titles, `#slide-n` parsing) and is tested directly. The rest of the suite checks the page contract: no emoji anywhere in the interface, exactly one `h1`, every image has `alt`, every tab exposes `role="tab"` and `aria-selected`, the deep dive is a labelled modal dialog, the closed notes drawer is inert and hidden from assistive technology, no icon-only button is nameless, and the page loads no third-party script or stylesheet.

## Structure

```
.
├── index.html        # all five slides, the deep-dive panels and the notes
├── styles.css        # presentation styling and the 16:9 stage
├── deck-core.js      # pure navigation helpers (shared with the tests)
├── app.js            # deck engine: slides, tabs, dialog, keyboard
├── build.mjs         # production build (esbuild)
├── server.mjs        # static server with /healthz
├── tests/deck.test.js
└── .github/workflows/ci.yml
```

## Author

Youssef Hassan.

## License

MIT — see [LICENSE](LICENSE).
