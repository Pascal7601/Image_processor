# Wiring the inspector into the app (for M1, `src/app.js`)

```js
import { attachPixelInspector } from './pixel-inspector.js';

const $ = (id) => document.getElementById(id);
const inspectors = [
  attachPixelInspector($('original'), $('original-pixel'), () => state.getOriginal()),
  attachPixelInspector($('processed'), $('processed-pixel'), () => state.getWorking()),
];
// After apply or reset:
inspectors.forEach((i) => i.refresh());
// After loading a new image:
inspectors.forEach((i) => i.clear());
```

The getters return copies (up to 16 MB at 2048×2048) on each click or refresh.
That follows the state contract; measure it during the release run.
