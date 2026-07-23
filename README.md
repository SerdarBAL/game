# The Poet & The Reader — Serdar & Yağmur

A romantic pixel-art browser adventure telling Serdar & Yağmur's love story, built with vanilla JS and HTML5 Canvas. No build step, no dependencies — just open `index.html`.

![Gameplay screenshot](assets/screenshots/gameplay.png)

## Play

Open `index.html` in a browser, or serve the folder locally:

```bash
python -m http.server 8000
# then visit http://localhost:8000
```

**Controls:** Arrow keys to move, Space to jump/fly, E to interact.

Optionally paste a [Gemini API key](https://aistudio.google.com/apikey) on the start screen for AI-generated dialogue/poems — the game works fine without one (uses built-in fallback text).

## Project structure

```
index.html              Entry point / DOM overlays (dialogue, poems, start & end screens)
style.css                Styling for overlays and UI
js/
  main.js                Game loop, scene manager, input handling
  audio.js                Background music loader/controls
  sprites.js               Programmatic pixel-art sprite renderer (canvas, no image assets)
  particles.js             Particle effects
  gemini.js                Optional Gemini API integration for generated text
  scenes/                 Individual story scenes (Scene1, Scene2, Scene2_5 ... Scene3)
assets/
  audio/                  Background music
  screenshots/            README screenshots
```

## Tech

Pure HTML5 Canvas + JavaScript — all sprites are drawn programmatically, no external art assets required.
