# Chandrima Das · Portfolio

## Folder structure

```
index.html              ← the built site (this is what gets deployed)
build.py                ← merges the files in src/ into index.html
src/
  layout.html           ← page skeleton: <head>, fonts, light/dark start-up, include order
  sections/
    home.html           ← intro: name, summary, links and the "Currently" card
    projects.html       ← the five project cards and the waveform under them (/projects)
    experience.html     ← experience and education, each as a row of dated cards (/experience, /education)
    skills.html         ← skills, one row per group (/skills)
    contact.html        ← contact card and footer (/contact)
  partials/
    header.html         ← top bar: section links, light/dark switch, phone menu
css/styles.css          ← all styling, including dark mode
js/main.js              ← all behaviour (loading screen, project drum, menu, theme switch)
vercel.json             ← sends clean paths like /projects to index.html
serve.py                ← local preview server that does the same
assets/images/          ← project screenshots
assets/favicon.svg      ← browser tab icon
```

The project section stays in place while you scroll and the five project cards
turn on a 3D drum, on phones and laptops alike.

The previous design is kept on the `old-site` branch.

## Making a change

1. Edit the file you need, for example `src/sections/projects.html`.
2. Run `python build.py` from this folder. It rebuilds `index.html`.
3. Commit and push. Vercel redeploys automatically.

Changes to `css/styles.css`, `js/main.js` or `assets/` don't need a rebuild,
because `index.html` links to them directly.

## Previewing locally

Run `python serve.py` in this folder and open http://localhost:8000.
(`python -m http.server` won't work for paths like /projects.)
