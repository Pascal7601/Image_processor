# Architecture and shared contracts

The project design document is the source of scope. This starter uses browser ES modules, HTML Canvas and pure JavaScript functions. No runtime dependencies, backend or database. Do not use CSS filters or ready-made image-processing calls for assessed algorithms.

## Buffer and transform API

`ImageBuffer = {width: positive integer, height: positive integer, data: Uint8ClampedArray}`. Data length is `width * height * 4`; offset is `4 * (y * width + x)`. Validate once before processing. Every transform accepts `(image, options = {})` and returns an independent buffer of the same dimensions; preserve source and alpha. Round with `clampByte`, use replicated borders with `sampleClamped`. Reject invalid parameters. Numeric options must be finite and in the specified ranges.

| Export | Module | Options |
|---|---|---|
| `grayscale`, `threshold` | `operations/grayscale-threshold.js` | threshold `{ threshold: 128 }` (integer 0–255) |
| `brightness`, `contrast` | `operations/brightness-contrast.js` | `{ amount: 0 }` (-100–100), `{ factor: 1 }` (0–3) |
| `convolve` | `core/convolution.js` | `{ kernel, divisor }` (flat nine finite weights, nonzero finite divisor) |
| `gaussianBlur` | `operations/filters.js` | fixed Gaussian kernel /16 |
| `sharpen` | `operations/sharpen.js` | fixed sharpening kernel /1 |
| `sobel` | `operations/sobel.js` | no options |
| `histogram`, `equalize` | `operations/histogram.js` | histogram returns Uint32Array(256); equalize returns grayscale ImageBuffer |

Point operations can be re-exported from `operations/point.js` after integration by M1; avoid concurrent edits to this barrel. M6 owns `filters.js`; M7 owns `sharpen.js`. Kernel indexing uses the as-written cross-correlation convention. Sobel retains signed gradients until magnitude calculation. Grayscale uses rounded 0.299R+0.587G+0.114B. Histograms use that same luma convention, count all pixels including transparent ones (document limitation). Equalisation uses CDF-min mapping; a uniform image is unchanged after conversion to grayscale.

## Integration contracts (agree at kickoff)

- `state.js` (M3): `createState()` exposes `load(image)`, `getOriginal()`, `getWorking()`, `apply(operation, options)`, `reset()`. Getters return independent copies (or null before load); transforms commit only after successful validation and matching dimensions. Apply must not alter the original even on failure.
- `canvas.js` (M3): `decodeImage(file)` asynchronously returns a validated buffer; `renderImage(canvas, image)` sets intrinsic size and draws via ImageData; `exportPNG(canvas)` returns a PNG Blob asynchronously. Cap the decoded image to 2048 on the longest side by rejecting larger images with a clear error; document this starter design decision. Reject unsupported MIME/undecodable data and release any object URLs.
- `ui.js` (M2): `bindUI({onLoad,onSample,onReset,onExport,onApply})` wires controls; `onApply(operationId, options)` sends operation IDs matching named exports except `histogram` (analysis only). `setStatus(message)` and `setReady(boolean)` expose status and control state. Controls stay disabled until implemented/appropriate. M1 owns `app.js` orchestration; M2/M3 agree any changes before editing shared files.
- M9 owns histogram rendering module `src/histogram-view.js`; M10 owns `src/pixel-inspector.js`. Canvas click mapping uses actual backing width and height divided by rendered content dimensions (account for border); clamp or reject outside content. M10 coordinates sample assets with M3.

## Quality gates

Each operation has pure tests in its own test file. Use known tiny fixtures, boundary conditions, source immutability, alpha preservation, dimensions, invalid parameters. No screenshot substitutes for numerical tests. Run `npm run check` and `npm test`. Browser integration checks are manual until automated browser tests are introduced. Capture actual results and limitations in the final report, not planned results presented as facts.
