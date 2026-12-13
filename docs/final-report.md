# Image Processing Workbench: final report (draft, target 5–8 pages)

Text in [brackets] must be written by the team.

## 1. Introduction and objectives
Computer Graphics Practical Assessment, Question 08: a browser workbench that implements
image operations directly on pixel buffers. [Objectives in the team's words.]

## 2. Architecture
Browser ES modules and HTML Canvas, no runtime dependencies or backend. Images are RGBA buffers;
transforms return new buffers and preserve alpha. See `architecture.md`.

## 3. Member sections
[Each member: algorithm, design choices, tests, screenshot, difficulties.]

- WB-01 to WB-09: [name, contribution]

### WB-10: inspector, fixtures and verification
The inspector removes border and padding from the canvas's on-screen box, then scales the click
by intrinsic size over displayed size. Values come from the image buffer, avoiding canvas alpha
premultiplication. Three deterministic demo images cover noise, low contrast and edges.
Verification results are in `integration-checklist.md`.

## 4. Results
[Before/after screenshots and histograms, after integration.]

## 5. Timing
[Time each operation on a 2048×2048 image; record device and browser.]

## 6. Limitations
- Heavily downscaled images cannot be inspected to the exact source pixel by clicking.
- Histograms count transparent pixels (by design, once implemented).
- [Add limitations found in the release run.]

## 7. Actual contributions
[Confirm against Git history and pull requests. Include how AI tools were used, per course rules.]

## 8. Clean-machine demo and rehearsal
[Date, machine, outcome, who demonstrated what.]
