# Douglas Training – v1
Static PWA (no build step). Serve the folder over HTTPS (GitHub Pages / Netlify) and open index.html in Safari, then Share → Add to Home Screen.
- data.js: exercise content (name, dose, cues, links).
- targets.js: the numbers to hit, plus `TARGET_META` (`weekOf` Monday, `updated` day). Edit both after a weekly review. See the comment at the top of the file. Each session group maps an exercise name to `{ sets, reps or seconds or rounds or minutes, weight?, each? }`. A single `weight` is also what a fresh session prefills when there is no later log. `each: "side" | "arm" | "way"` means a logged rep count of double the per-side target is the total for both arms (or both ways), so 16 hits "8 per arm" instead of beating it. Leave an exercise out and its card shows the dose with no hit marker. The phone prints `weekOf` on Train and Progress. An older Monday shows as a warning.
- app.js: schedule, logging, history, the Progress tab (rule streak, this week's plan, lift chart, recent personal bests), target and PB celebrations, share text, backup. Data is in localStorage (key dt.sessions.v1). Logs are not rewritten when targets change. A same-day draft refills only the dashed suggestion boxes when `TARGET_META.updated` changes; numbers already typed stay. A doubled rep count on a single-arm or alternating move is the total for both arms, same as the hit markers.
- sw.js: offline cache. The app shell is served from the cache first. Bump the CACHE name when you change files, including `targets.js`. A `?v=` query does not bypass the cache. After a new cache is installed, the open app shows a Reload bar.

## Sunday review → the phone

Do this the same day as the review, before the next session. Notes and the dashboard do not update the app.

1. Trainer: write the new targets against the exercise names already in the app. Say when the order changes, or when the work is no longer sets × reps × kg (a steady SkiErg piece, a timed cable pull).
2. Editor, in one pull request: edit the numbers in `targets.js`; set `weekOf` to that week's Monday and `updated` to the edit day; edit any `data.js` dose that still quotes the old weight or reps; edit `SPEC` in `app.js` only when the logging shape changes; bump `CACHE` in `sw.js`.
3. Douglas approves the pull request before it is merged. Merging publishes GitHub Pages. He then fully quits the home-screen app, opens it, and taps Reload if the bar is up. The screen should say "Targets for the week of …" with this Monday's date. If it still names an older week, quit and open it once more while online.

Local test: python3 -m http.server 8765 → http://localhost:8765/
