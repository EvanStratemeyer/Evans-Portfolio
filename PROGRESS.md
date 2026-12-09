# Overnight progress: portfolio revamp

> Working notes for the overnight session. **Delete this file before merging to `main`.** The repo is public and GitHub Pages would serve it.

## Goal
Finish the portfolio overnight without touching `main` or the live site:
- remaining project pages
- the "More about me" page
- Additional Projects
- go-kart CADD photos
- site sweep (links, images, alt text, captions, mobile)
- testing at 4 widths in light and dark

Evan reviews the preview and this branch in the morning.

## Branch
`overnight-drafts`, created from `main` at `3f03887`.
- `e65f6e5` was pushed to `origin/overnight-drafts` earlier in the night, when the first instructions allowed pushing this branch.
- **Later instruction: don't push or merge anything else.** Every commit after `e65f6e5` is local only.

## Where things live
- **Master draft** (source of truth): `~/Desktop/portfolio-site-draft/index.html` + `img/`. It matches the preview https://claude.ai/artifact/Qkq9UViubfqfqxVLTrm63N.
- **Production `index.html`** (this repo) is generated:
  `python3 tools/build_prod.py ~/Desktop/portfolio-site-draft/index.html index.html` (default `--hold about-me,co2-car`)
- **Morning report:** `~/Desktop/portfolio-site-draft/overnight-report.md`. It was also sent to Evan.

## Checklist
- [x] DBF, tap holder, Rubik's cube and CO₂ car pages built in the master draft
- [x] More about me restored (Vermont roots, Teaching & Mentoring); "Read more about me" wired in the preview
- [x] Additional Projects finished (balloon photos, CO₂ link, ME360 hidden via `ME360_LIVE=false`)
- [x] Go-kart CADD photos (steering wheel trio, seat test-fit, rolling chassis)
- [x] Image sweep: every site image is under 500 KB (`gk-finished.jpg` recompressed)
- [x] `tools/build_prod.py` written; production build verified
- [x] 88-check responsive and dark-mode test on the preview and the production build: 0 issues
- [x] Preview artifact republished
- [x] Branch commit `e65f6e5` (pushed earlier)
- [x] Morning report written and sent
- [x] PROGRESS.md created (this file)
- [x] Site test script committed as `tools/check_site.js` (run on the branch build: 88 checks, 0 issues). Usage is in its header.
- [x] Dark-mode review by eye. Fixed: the 4-up Rubik's render row is now 2×2 on phones (`.frow.quad`), and the DBF KPI label is shortened to "Carrier + drone" so it no longer wraps to 3 lines. White-background CAD renders in dark mode were left as-is, to match the existing go-kart and dealer renders.
- [x] Videos over 500 KB looked at; **left unchanged** (see Decisions)
- [x] Final pass: the morning report now covers the local-only commits and the video decision. Branch `index.html` still equals a fresh build of the master draft (`cmp`). All 81 assets referenced by the production build exist. Preview republished (version `1796715898-43d8`).

## Done
See the checked items. Branch `index.html` = a fresh build of the master draft, verified with `cmp`.

## In progress
Nothing half-done. **All checklist items are complete.** What remains is Evan's review, then the release steps in section 5 of the morning report.

## Dec 9 follow-up
- **Interests moved below Experience** (homepage), at Evan's request. The block is unchanged and now sits under the Experience timeline.
- The preview had newer edits (version `1796750605-feee`) than the local master draft: resume links, nav offset, the FPV micro-drone story, Additional "Where it started", Rubik's images, the CO₂ flow-sim image, and go-kart seat sketches and text. The master draft was synced to it first, then the move was applied on top. The 15 images it uses were copied into `img/` and `assets/images/site/`.
- `build_prod.py` now accepts a draft whose resume links are already set.
- Preview republished (version `1796857205-52d6`). Branch build: 88 checks, 0 issues.

## Decisions
- **Branch:** reused `overnight-drafts` instead of creating a new `overnight-*` branch. It already holds tonight's work, the original task named it, and it fits the naming pattern.
- **Master draft stays outside the repo** (Desktop + artifact). In the public repo, the draft-only text would be visible on GitHub.
- **Held from production by default:** `about-me` and `co2-car` (mostly drafts and placeholders). DBF, tap holder, Rubik's and Additional are included. Evan decides in the morning.
- **Production drops a section whose only text is a draft**, so no heading appears with images and no text. No section on today's live pages is affected (checked).
- **Images:** 16 images differed from the repo only in their C2PA content-credential header (the pixels are identical). The repo's versions were kept.
- **Videos kept as they are.** They're already H.264 at about 1 Mbps (`fpv-gyro` 540×960, 12 s, 1.7 MB; the dealer clips 960×600, 5 s, 0.5–0.65 MB). macOS `avconvert` presets halve the resolution (to 320×568 and 480×300), which looks soft on retina screens for only about 0.6 MB saved. No other H.264 encoder is on this Mac. If Evan wants them smaller: re-export from the phone or Photos at 720p.
- **Removed the claim "3D printed in one piece"** from the CO₂ car text; no source confirms it.

## Gotchas
- `* text=auto` in `.gitattributes`; JPEGs are still detected as binary. No issue seen.
- No Homebrew ffmpeg on this Mac. Playwright ships a minimal ffmpeg at `~/Library/Caches/ms-playwright/ffmpeg-1013/ffmpeg-mac`, which may only encode VP8/WebM.
- Don't run a disk-wide `find /`: it set off a macOS permission pop-up earlier.
- Playwright: there's no global install. Use `playwright-core` from a scratch folder with the cached Chromium at `~/Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`.

- The Playwright Chromium ("Chrome for Testing") **can't play H.264**, so `check_site.js` only checks images, not videos. The videos played fine on the live site before; frames were checked with a small Swift/AVFoundation script (`vframe.swift` in the session scratchpad).

## Resuming after a pause
1. Run `git branch --show-current`. It must say `overnight-drafts`.
2. Read this file, then run `git log --oneline -10`.
3. Pick up from the first unchecked item.
