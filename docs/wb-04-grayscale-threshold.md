# WB-04: grayscale and thresholding

## Method
- Grayscale: Y = round(0.299R + 0.587G + 0.114B), written to R, G and B.
- Threshold: output 255 if Y >= T, otherwise 0. T is an integer from 0 to 255 (default 128).
- Alpha is unchanged and the input buffer is not modified.

## Hand calculation
RGB(100, 150, 200): 0.299 x 100 + 0.587 x 150 + 0.114 x 200
= 29.9 + 88.05 + 22.8 = 140.75, which rounds to 141.

## Threshold boundary
| T | 141 >= T | Output |
|---|---|---|
| 141 | yes | white (255) |
| 142 | no | black (0) |

## Verification and limitations
- Numerical tests: `tests/grayscale-threshold.test.js`.
- Before/after screenshots: pending, because `src/app.js` does not yet connect operations to the UI (WB-01).
- A single global threshold can lose detail in unevenly lit images.
