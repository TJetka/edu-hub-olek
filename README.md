# Liczę i czytam

[Open the hub](https://tjetka.github.io/edu-hub-olek/) and choose Milo for
[maths](src/activities/mathematics/README.md) or the book for
[reading](src/activities/reading/README.md). In **Dla rodzica** choose a shortcut
such as **Dodawanie** to open or resume eight questions. Restore each menu by
choosing the first option. Settings and maths history stay in this browser.

The [divisibility planet](https://tjetka.github.io/edu-hub-olek/licze/#podzielnosc)
uses packs of 10, 5 and 2. Two bonus games have separate local saves and parent
shortcuts. Neither affects test scores.

- [Puchar Galaktyki](https://tjetka.github.io/edu-hub-olek/licze/#puchar) lets the
  child use arithmetic to score a goal, build a bridge, fly a rocket, wire a
  robot and defend a city. Play in any order or replay a favourite.
- In [Kosmiczne naleśniki](https://tjetka.github.io/edu-hub-olek/licze/#nalesniki)
  the child counts pancakes onto a plate for one hungry alien at a time.

Reading is a self-paced preview. Read together until the Polish recordings
and syllables have been reviewed. No reading scores or history are collected.
Reading clips are local. Maths narration uses the browser's Polish voice, which
may use a network service online. The standalone maths download requires a local
voice and keeps its own progress.

## Run locally

Use Node 22+ and npm. No app dependencies are required.

```sh
npm ci --offline
npm run check
npm run dev
```

Open http://127.0.0.1:8000/edu-hub-olek/ and restart after changes.
Set `PORT` to change the port. The build assembles only public assets in
`docs/`. Edit the chooser in `src/home/`, shared navigation and shortcuts in
`src/shared/`, and exercises under `src/activities/`.

`npm run check` builds the preview, validates all numbered sets and audio hashes,
and runs the Node suites. For the optional browser checks use a local Playwright
installation with Chromium and run `npm run test:browser`. To use another
local browser, set `BROWSER_CHANNEL=chrome` or point `CHROMIUM_BIN` at the
Chromium executable. Browser tests use an isolated
profile and serve only the local build. The optional reading voice tools have
[separate Python tests](src/activities/reading/tools/audio/README.md).

## Publish

Commit and push source to `main`. From a clean checkout run
`npm run publish:pages`. It validates the build and pushes just the generated
files to `gh-pages` with a normal fast-forward. Pages serves that branch at
`/(root)`. Check the chooser, both activities and a spoken word after deployment.
Never publish private audio labs or remove the preview notice without review.

The first eight commits preserve the first-reading history. Git object IDs
changed during import from SHA-1 to the new SHA-256 repository. The original
tip was `9e22fc894e194a22f946ce8e458d25dc8084e50f`.
