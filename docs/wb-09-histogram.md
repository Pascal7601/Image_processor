# WB-09: Histogram analysis and equalisation

## Histogram calculation

The histogram contains 256 bins representing
luminance intensities from 0 to 255.

Luminance is calculated using:

Y = round(0.299R + 0.587G + 0.114B)

All pixels are counted, including transparent pixels.

The sum of histogram frequencies equals the
total image pixel count.

## Histogram equalisation

The cumulative distribution function (CDF)
is calculated from the histogram.

Each intensity is remapped using:

output = round(
255 \* (CDF - CDFmin) / (N - CDFmin)
)

N represents the total number of pixels.

Uniform images are handled separately to avoid
division by zero.

## Worked example

Input intensities:

50, 50, 100, 150

Equalised output:

0, 0, 128, 255

## Visualisation

Original and processed histograms are rendered
using HTML Canvas.

Both histograms share the same vertical scale.

Histograms update after image loading,
transformation and reset.

## Complexity

Histogram calculation: O(N) time.

Equalisation: O(N + 256) time.

Histogram and lookup table storage: O(256).

The returned image requires O(N) additional storage.

## Limitations

- Equalisation produces grayscale output.
- Transparent pixels contribute to histogram counts.
- Equalisation may amplify noise.
- The resulting histogram may not be uniform.
- Canvas export can introduce rounding differences
  for partially transparent pixels.

## Verification

Automated tests:

- tests/histogram.test.js
- tests/histogram-view.test.js

Browser evidence will be collected using
assets/low-contrast.png during integration testing.
