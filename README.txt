AETHRAVEX

RUN: open index.html, or serve the folder (python3 -m http.server).
GITHUB PAGES: upload these files to the repository root, then Settings > Pages > Deploy from a branch.
LINKS: #p/<ID> or ?id=<ID> opens a profile; #s/<words> runs a search.

TESTING REPORT (headless Chromium, file://, 29 Dec 2026)
Passed: 300 initial profiles; 1,500 after four scrolls with 90 cards kept in the DOM;
exact search for 1, 10, 100, 1000, 123456789 and 100/500/1,000-digit IDs;
name, username, biography phrase, post phrase and no-match searches;
same name after reload for a 1,000-digit ID; audio time and video position advance;
no page errors; no sideways overflow at 360px (after a fix).
Not tested: GitHub Pages itself, real Android or low-memory devices, Windows, tablets,
Firefox, Safari, visualizer output by eye or ear, ?id= links, missing-media messages.

KNOWN LIMITATIONS
- Word search covers IDs 1-5000 plus recently opened profiles, not the whole universe.
  Exact IDs and full usernames resolve at any length. Results are capped at 30 each.
- Portraits, covers and images are generated canvas art, not photographs.
- Video posts are silent canvas animations, not video files.
- Audio is short synthesized music (real WAV, analysed with Web Audio), not speech.
- Biographies and posts come from templates, so wording repeats across the universe.
  Names repeat too; the ID and username are unique.
- Statistics are simulated. Category filters apply to the feed.
- Offscreen cards are removed, but small empty containers accumulate, and very long
  sessions will slowly use more memory. Very long IDs are limited by browser memory and URLs.
- Scroll position is kept when going back within a visit, not after a refresh.
