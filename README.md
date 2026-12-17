# marl.io — Aedrean Marl Nudalo

A responsive personal portfolio for a 4th-year Computer Science student interested in web development, AI, and computer vision.

## Live site

[Open the portfolio](https://marldrean11-sketch.github.io/my-portfolio/)

## Featured work

- **BILMAGIC Pack & Ship** — browser-based warehouse fulfillment game. [Play](https://bilmagic-pack-and-ship.vercel.app/)
- **CAPHY** — offline-first laptop security system using motion detection and YOLOv8 person checks. [Source](https://github.com/marldrean11-sketch/caphy)
- **Refon** — secondhand phone marketplace with verification, moderation, inquiries, saved listings, reports, and account security. [Live site](https://refon-lake.vercel.app/) · [Source](https://github.com/marldrean11-sketch/refon)

## Image sources

- Profile avatar: your public GitHub profile image.
- BILMAGIC: `warehouse.webp` from the live game’s `bilmagic-media` folder.
- CAPHY: official shield-and-eye icon from [`caphy`](https://github.com/marldrean11-sketch/caphy); the repository did not provide a product-interface screenshot for this portfolio.
- Refon: `docs/screenshots/home-desktop.png` from [`refon`](https://github.com/marldrean11-sketch/refon).

## Built with

- HTML5 with semantic landmarks and accessible navigation
- CSS with a responsive layout, light/dark color themes, and an interactive jade-and-amber constellation canvas that adapts its palette, reacts subtly to pointer movement, and can be paused; it also respects reduced-motion preferences
- Vanilla JavaScript for the canvas animation, accessible motion controls, theme persistence, and current-year footer

## Run locally

From the repository root, start a simple static server:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open <http://127.0.0.1:8000/>.

## Run the content checks

Requires Node.js; no package installation is needed:

```sh
node --test test/portfolio-content.test.js
```

## Contact

- Email: [marldrean11@gmail.com](mailto:marldrean11@gmail.com)
- GitHub: [marldrean11-sketch](https://github.com/marldrean11-sketch)

The site is intentionally static; GitHub Pages serves the files from the `main` branch.
