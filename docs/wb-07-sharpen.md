# WB-07: Image sharpening

## Method

Sharpening enhances edges and fine details using
a 3x3 convolution kernel.

Kernel:

     0 -1  0
    -1  5 -1
     0 -1  0

Divisor: 1

The implementation reuses the shared convolution
engine and applies nearest-border replication.

## Worked example

For a centre pixel of 100 surrounded by direct
neighbours of intensity 80:

Output = (5 x 100) - (4 x 80)
= 500 - 320
= 180

The resulting intensity is rounded and clamped
to the range 0-255.

## Limitations

- Sharpening may amplify image noise.
- Strong edges may develop visible halos.
- Clipping may cause loss of intensity detail.
- Alpha channels are preserved.

## Verification

Automated tests: tests/sharpen.test.js

Browser evidence: to be recorded during integration
using the noise.png sample image.
