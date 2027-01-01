# Tipping Point

A browser game about food webs, disturbance and recovery for high school biology. Play Pine Flatwoods, Tallgrass Prairie, Coastal Dunes, Rainforest and Lava Field in order. A star unlocks the next site. Teacher practice opens any habitat without recording progress.

[Design and release roadmap](DESIGN.md) · [0.6.6 teacher audit](AUDIT.md)

## Run and distribute

Use Node.js 22 or newer. No package installation is needed.

- Run `npm start` and open http://localhost:5173 for development.
- Run `npm test` for the rules and regression suite. The historical turn-based tests are included.
- Run `npm run balance` for reproducible succession trials. Each row counts zero through three stars, followed by median milestone years among runs reaching that milestone.
- Run `npm run build` and share the single HTML file in `dist/`. Artwork is embedded. Students can play offline. Browser storage is local and can vary across files, devices and school policies.

The active game lives in `race.html` and `art/`. The original prototype in `tests/turn-based/` is retained for historical tests. Release candidates should be tried with a class before replacing the last classroom-tested download.
