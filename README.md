# Number Nebula

A space-arcade math game for kids with three modes, picked from the start screen.

- **Rock Rain:** number rocks fall down four lanes; tap the lane (or press 1 to 4) to blast the rock that answers the problem at the top.
- **Orbit Sweep:** space junk with number tags drifts around the cockpit window; tap the piece that answers the problem (sometimes a missing-number one) before the junk closes in.
- **Shipyard:** build ships one part at a time. Hull jobs are area and perimeter puzzles (count plates, measure shapes, drag out a rectangle on a grid); engine jobs ask for parts that add up to an exact target, from whole numbers up to fractions and decimals. Eight levels from kindergarten to 6th grade.

Rock Rain and Orbit Sweep share twenty sectors, from kindergarten addition through 6th-grade fractions, decimals, ratios and negatives, with a short level check to pick a starting sector. After a miss, the next problem is an easier one of the same kind; a player is never sent back a sector.

All three modes earn **bolts**, which buy ship shapes, paint, decals and gear for Pip the robot pilot in the hangar. Purchases change looks only, never the puzzles. Progress is saved in the browser's local storage, so it stays on that device.

Built for touch on iPad, also works with mouse and keyboard.

It's a single static page (`index.html`) with no build step and no dependencies. The only external request is the Fredoka font from Google Fonts; it falls back to system fonts offline.

## Run locally

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

Opening `index.html` directly from disk also works.

## Hosting

**GitHub Pages:** served from the `main` branch, repo root. Pushing a new `index.html` to `main` updates the live site.

**Docker / Unraid:** the `Dockerfile` serves the page with `nginx:alpine`.

```sh
docker build -t number-nebula .
docker run -d --name number-nebula -p 8080:80 --restart unless-stopped number-nebula
```

On Unraid, the simplest route is to build the image from this repo on the server (via the terminal, or Compose Manager pointing at a checkout), then run it with a host port mapped to container port 80. Updates are a `git pull` plus rebuild. If you'd rather use the Unraid Docker UI's "Add Container" form, push the image to a registry (for example GHCR) first and point the form at that image.

## Tests

```sh
sh tests/run.sh
```

Needs Node and Python 3, no packages. Covers the answer guard, the Shipyard puzzle generators, random play through every sector and level, and level-check placement.

## Updating

The game is developed elsewhere and copied in as a snapshot. To update, replace `index.html` and push.
