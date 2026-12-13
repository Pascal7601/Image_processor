# WB-08: Sobel edge detection

## Method
1. Convert each pixel to luma: round(0.299R + 0.587G + 0.114B).
2. Apply both 3x3 kernels, replicating border pixels. No divisor, since each kernel sums to zero.
3. Magnitude = hypot(Gx, Gy), rounded and clamped to 0-255, written to R, G and B. Alpha is unchanged.

    Gx = [-1 0 1; -2 0 2; -1 0 1]    Gy = [-1 -2 -1; 0 0 0; 1 2 1]

## Signed gradient calculation
For the rows [30 0 0; 0 0 0; 0 0 0], at the centre Gx = -30 and Gy = -30.
Magnitude = sqrt(900 + 900) = 42.43, stored as 42. Clipping negative gradients to
zero before combining them would wrongly give 0.

## Geometric shapes
A 0 to 10 step gives magnitude 40 on the two pixels either side of the boundary and
0 elsewhere, for vertical and horizontal steps and for either contrast direction.

## Noise sensitivity
A single pixel of 130 on a flat field of 100 gives:

    42 60 42
    60  0 60
    42 60 42

A noise spike therefore appears as a ring of false edges. Blurring first reduces
this, at the cost of softer edges.

## Verification and limitations
- Numerical tests: `tests/sobel.test.js`.
- Browser check: pending, because `src/app.js` does not yet connect operations to the UI (WB-01).
- Output is unthresholded, and large gradients saturate at 255.
