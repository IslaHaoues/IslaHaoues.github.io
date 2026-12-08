# Isla Haoues · Growth portfolio

**Live site: [islahaoues.github.io](https://islahaoues.github.io)**

My portfolio, built as a small pixel-art computer. A short intro shows me at my desk with my cat Axel: one click powers on the computer, it boots, and the camera zooms into the screen. From there, every project, job and certificate opens in its own window.

## What's inside

- **Projects:** a three-part experimentation series (a funnel teardown, a live A/B test and an analysis of a 290,584-user test), plus data and machine learning projects.
- **Work experience, education and certifications**, each with its own window.
- **CV** you can read in the browser or download as a PDF.
- A few hidden extras, listed in `special-commands.txt` on the desktop.

## How it's built

Plain HTML, CSS and JavaScript with no framework. The room, the characters and every icon are pixel art drawn in code on a canvas, and each object gets a thin outline at draw time. Built with Claude Code and hosted on GitHub Pages.

| File | What it does |
| --- | --- |
| `index.html` | The page: welcome note, desktop, taskbar, intro container |
| `js/intro.js` | The intro room, Isla and Axel, and the zoom into the monitor |
| `js/app.js` | Window manager: icons, draggable windows, taskbar, start menu, links like `#parlivo` |
| `js/content.js` | Everything the site says |
| `js/pixel.js` | Desktop icons and the hills wallpaper |
| `js/easter.js` | The hidden extras |
| `js/audio.js` | Soft clicks, cat sounds, the hard drive at power-on and a quiet lo-fi loop (toggles in the taskbar) |
| `js/analytics.js` | Google Analytics 4 with consent mode: cookieless until a visitor allows it |
| `css/style.css` | Layout, windows and the phone layout |

Sounds: Kenney "Interface Sounds" (CC0) and tracks from Pixabay (Pixabay Content License).

Fonts: Pixelify Sans and DM Sans (Google Fonts); numbers use a DM Sans subset in `assets/fonts` (SIL Open Font License).
