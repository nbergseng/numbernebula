# Number Nebula

A space-arcade math game for kids with two modes, picked from the start screen. In **Rock Rain**, number rocks fall down four lanes; tap the lane (or press 1 to 4) to blast the rock that answers the problem at the top. In **Orbit Sweep**, space junk with number tags drifts around the cockpit window; tap the piece that answers the problem (sometimes a missing-number one) before the junk closes in. Both share twenty sectors, from kindergarten addition through 6th-grade fractions, decimals, ratios and negatives, with a short level check to pick a starting sector. Built for touch on iPad, also works with mouse and keyboard.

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

## Updating

The game is developed elsewhere and copied in as a snapshot. To update, replace `index.html` and push.
