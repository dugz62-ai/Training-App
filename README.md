# Douglas Training – v1
Static PWA (no build step). Serve the folder over HTTPS (GitHub Pages / Netlify) and open index.html in Safari, then Share → Add to Home Screen.
- data.js: exercise content (name, dose, cues, links).
- targets.js: the numbers to hit. Edit this after a weekly review. See the comment at the top of the file. Each session group maps an exercise name to `{ sets, reps or seconds or rounds or minutes, weight?, each? }`. A single `weight` is also what a fresh session prefills when there is no later log. `each: "side" | "arm" | "way"` means a logged rep count of double the per-side target is the total for both arms (or both ways), so 16 hits "8 per arm" instead of beating it. Leave an exercise out and its card shows the dose with no hit marker.
- app.js: schedule, logging, history, the Progress tab (rule streak, this week's plan, lift chart, recent personal bests), target and PB celebrations, share text, backup. Data is in localStorage (key dt.sessions.v1). Logs are not rewritten when targets change. A doubled rep count on a single-arm or alternating move is the total for both arms, same as the hit markers.
- sw.js: offline cache. Bump the CACHE name when you change files. `targets.js` is part of the cache.
Local test: python3 -m http.server 8765 → http://localhost:8765/
