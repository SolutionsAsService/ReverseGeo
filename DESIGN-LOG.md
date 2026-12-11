# DESIGN-LOG: ReverseGeo web app (DADA Full, lean, Adaptive)

Run: a Rails front end for the unchanged gem, with a splash graphic. Run type Full (the repo had no site).

## Traversal Plan
- Mode Adaptive: a public tool. Cost lean: three Haiku-class seats (Krug, Debord, Mace), one round. Not run: `pick_panel.py`, seed label check, ledger import (done separately if the owner asks).
- Pages: Lookup (splash + live lookup), Batch, API, About.
- Palette source: nautical chart colours. Night sea #071a2b; sovereign zone cyan #35b6c9; joint regime chart-light amber #f2b134; conflict zone danger magenta #ec3fa3; signal #f4f1e6. Min dE76 45.7 on night, contrast 4.9 to 15.6. Day-chart ink twins on #efe6c8: min dE 32.6, contrast 4.75 to 5.35. Zone kind also shown by glyph and text.
- Signature figure: the gem's own 258 polygons drawn as a world map (148,302 vertices simplified to 10,036, 127 KB inline SVG), clickable: a click calls the real lookup. Nine sample places carry answers computed with the gem at render time.

## Decision Records (condensed)
- M1 (BREAK): the hero is the working tool, not a picture: map, coordinates and the answer on the first screen. Rejected: a static picture with a link; a 3D globe (weight, no data gain).
- M2 (KEEP): gem untouched; Rails wraps it in `GeoLookup` with a mutex (polygons loaded once at boot).
- M3: no static Shadw/Vercel files. A Rails app needs a server; a Dockerfile is provided instead. Deviation from the usual static rule, stated here.

## Panel R1 (lean)
| Critic | Verdict |
| Debord | OBJECT: F1 "any point on Earth" overclaims; F2 "one answer" hides first-match; F3 2014 date only on About; F4 sea and land share a colour; F5 drawing honestly labelled |
| Krug | OBJECT: F1 click marker magenta like conflict; F2 no tap cue on phone; F3 batch Zone column clipped; F4 'none' greyed; F5 tiles look like buttons |
| Mace | PASS (non-blocking: keyboard route unnamed; live pin colour; map accessible name unverified) |

#### Resolutions, round R1
| Debord: "Any point on Earth" overclaim | ADAPT: headline now "Coordinates in. Country code out." |
| Debord: date and sea zones only on About | ADAPT: scope line beside the answer |
| Debord: first-match hidden | DEFERRED: stated on About and API pages; not on the answer surface |
| Debord: sea and land one colour | DEFERRED: the data has no land/sea split to draw |
| Krug: marker magenta | ADAPT: live and selected pins are a signal-white ring |
| Krug: no tap cue | ADAPT: one line under the headline |
| Krug: batch Zone clipped | ADAPT: cells wrap on phones |
| Krug: 'none' greyed | ADAPT: lighter, dashed underline |
| Krug: tiles look like buttons | OVERRULE (premise refuted: the tiles are links to Batch, API and About) |
| Mace: keyboard route unnamed | ADAPT: key line names the coordinate fields |
| Mace: map accessible name | OVERRULE (premise refuted: the map has role=img and an aria-label) |

## Measurements
- After the fixes: 1280x800 map bottom 538, readout bottom 532, tiles bottom 667. 375x812 map bottom 368, readout bottom 772. No sideways scroll; no console errors.
- Mobile floor probe on all four pages at 360 and 390: all rows 0.
- `bin/rails test`: 6 runs, 14 assertions, 0 failures. Production boot loads the polygons and answers.

## Open
- No static host files; one panel round; fixes after R1 measured, not re-judged; keyboard and screen reader untested; polygons from 2014.

## Round 2: make it better (owner: "it looks ok do it better")
- Map: zoom (buttons, wheel, pinch), drag pan, keyboard (arrows, + and -, Enter on a crosshair). A click on the world view was coarse (about 0.36 degrees a pixel); zoomed in it resolves a coastline.
- Answer: permalink (`/?lat=&lng=`), Copy JSON, Copy link, six recent lookups in localStorage.
- API: CORS open, one-day cache on GET, preflight for the batch call.
- Deploy: root `Dockerfile` (qualified base image, non-root, `EXPOSE 3000`, health check), `.dockerignore`, no required secret.
- Measured: 1280x800 map bottom 538; 375x812 map bottom 368, answer bottom 728; mobile floor probe 0 on all four pages at 360 and 390; 7 Rails tests pass; production boot answers and uses about 100 MB.
- NOT verified: the Docker image was never built (no Docker daemon in this environment), and a Shadw deploy was not run. Not re-judged by the panel.

## Round 3: lighter

Owner feedback: the app read as heavy ("fat"). Changes, all CSS and layout, no behaviour or API change:
- Dark navy blocks replaced by a paper page with hairline rules; one ink, one teal. Amber and magenta now mark only the joint-regime and conflict zones.
- Map zones are pale tints on a pale water field; pins are small ink dots.
- The answer is one strip (code, name, copy links) between the search bar and the map, instead of a boxed side panel. The search is one row.
- Header is a line, not a bar. Topic tiles are three text links. Headline weight 500.
- Measured: first screen at 1280x800 shows search, answer and the map (map bottom 745); at 375x812 map bottom 530 and answer bottom 345; no sideways scroll; no tap target under 44 px on the four pages at 360 and 390 apart from the inline footer link; no text under 12 px; 7 tests pass; permalink, zoom, click and chip lookups still work. Not re-judged by a panel.

## Round 4: the map is the page

Round 3 was still read as bloated: search bar, answer strip, map, nine pills, legend, scope note and three tiles were stacked. Now:
- The map fills the page under a slim header; one small panel floats bottom-left over the empty South Pacific (search, answer, place picker, copy links, one-line caveat). On phones the panel sits under the map.
- Removed: sample pins and pills (now one "Try a place" menu), the recent list, the legend row and the topic tiles (the header already links them).
- Measured: 1280x800 shows header, whole map and panel with no scroll to the answer; 375 wide no sideways scroll; no tap target under 44 px and no text under 12 px at 360 and 390 on all four pages; permalink, menu, map click, form and keyboard lookups work; 7 tests pass. Not re-judged by a panel.
