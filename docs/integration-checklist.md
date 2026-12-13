# WB-10 integration checklist

Run: 12 December 2026, headless Chromium 158.0.8127.107, Linux, Node 22.23.5, Python 3.12.3.
Base: `main` at aa63aa2. Automated (AI-assisted) run; team members still need to repeat it on real devices.

Status: PASS, FAIL, BLOCKED (feature not on `main`).

## Application on main

| Check | Status | Actual outcome |
|---|---|---|
| Upload PNG/JPEG | BLOCKED | File input is disabled |
| Sample, reset, export | BLOCKED | Buttons are disabled |
| Grayscale, threshold (WB-04) | BLOCKED | Placeholder module |
| Brightness, contrast (WB-05) | BLOCKED | Placeholder module |
| Gaussian blur (WB-06) | BLOCKED | Placeholder module |
| Sharpen, Sobel (WB-07, WB-08) | BLOCKED | Placeholder modules |
| Histograms, equalisation (WB-09) | BLOCKED | Placeholder module |
| Invalid input messages | BLOCKED | No upload handling |
| Inspector on both app canvases | BLOCKED | `app.js` is a stub |

## Pixel inspector (test page `tests/manual/pixel-inspector.html`, `edges.png`)

| Check | Status | Actual outcome |
|---|---|---|
| Four points at 320×200 display, 1280px and 390px viewports | PASS | Exact coordinates, including (0,0) and (319,199) |
| Same points scaled to 166×104 (200px viewport) | PASS with limit | Within 1 source pixel; one screen pixel covers about 1.9 source pixels |
| Border and outside clicks | PASS (unit test) | Ignored |
| RGBA values, refresh after buffer change, clear on unload | PASS (unit test) | As expected |

Evidence: `docs/evidence/`. Touch devices, browser zoom, Firefox and Safari were not tested.

## Trials of unmerged branches (not part of main)

| Branch | Status | Actual outcome |
|---|---|---|
| `paulinekingola-ui-patch-1` `canvas.js` | PASS except size cap | PNG, JPEG, PNG export work; GIF type, corrupt PNG and no file rejected |
| same, 3000×10 image | FAIL | Resized to 2048×7; the contract says reject |
| same, `state.js` | FAIL | Contains canvas functions; no `createState()` |
| `wb-03-image-state` | FAIL | Deletes `src/canvas.js` and adds a file named like a commit message |
| `feature/wb-05-brightness-and-contrast` | FAIL | Exports `adjustBrightness`/`adjustContrast` with a number argument; contract is `brightness(image, { amount })`. Sample values were correct |
| `feature/wb-06-convolution-blur` | FAIL | Exports `applyKernel3x3` with a 2D kernel; contract is `convolve(image, { kernel, divisor })`. `gaussianBlur` ran and kept alpha |

`npm run check` and `npm test` passed on the WB-05, WB-06 and WB-03 (`wb-03-image-state`) branches,
so CI would not catch these mismatches.

## Release run (repeat when everything is merged)

- [ ] Upload PNG and JPEG; reject GIF, corrupt file, image over 2048px
- [ ] Each transform on each demo image; original unchanged
- [ ] Both histograms update; reset restores; export reopens as the same image
- [ ] Inspector on both canvases, including after apply and reset
- [ ] Clean-machine demo: clone, `npm ci`, `npm run check`, `npm test`, `npm start`
