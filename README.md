# Thomas.exe

A fictional operating system that represents me: boot it, open apps, find the secrets.

## Run it locally
No build step, no dependencies. From this folder:

```
python3 -m http.server 8000
```
Then open http://localhost:8000. (Opening index.html directly also works in most browsers.)

## Edit your content
Everything personal lives in **`data/content.js`**.
- `P("…")` = placeholder. Replace it with a normal string, e.g. `name: "Jon Jones"`.
- Photos: put them in `assets/photos/` and write the path, e.g. `photo: "assets/photos/japan.jpg"`.
- Globe: add countries to `world.visited` using the names the globe uses
  (e.g. "Netherlands", "United States of America", "United Kingdom").

## Private stuff (Classified app)
Copy `data/classified.example.js` to `data/classified.local.js` and fill it in.
That file is in `.gitignore`, so it never ends up on GitHub or the public site.
The public site only shows teasers.

## Folder map
```
index.html            the OS shell
css/os.css            desktop, windows, taskbar, boot
css/apps.css          each app's own look
js/core.js            window manager, sounds, achievements, easter eggs
js/boot.js            boot sequence, login, shutdown
js/wallpaper.js       animated wallpapers
js/icons.js           custom app icons
js/apps/*.js          one file per app
js/vendor/            local copies of d3-geo + world map (no external services)
data/content.js       ALL your content
```

## Secrets (spoilers)
Konami code, typing the owner's name on the desktop, clicking the clock 5 times,
right-click the desktop, the terminal (`help`, `sudo`, `ls -a`), poking the character,
and three password fragments that open Classified (THO + MAS + 404).
