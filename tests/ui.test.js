import test from "node:test";
import assert from "node:assert/strict";

import { bindUI, setReady, setInfo } from "../src/ui.js";

// ========================================
// Simulated DOM
// ========================================

function setup(t, handlers, config) {
  const nodes = new Map();

  function element(tag = "div") {
    const listeners = new Map();

    return {
      tag,
      children: [],
      disabled: false,
      hidden: false,
      textContent: "",
      value: "",
      options: [],

      classList: {
        toggle() {},
      },

      setAttribute() {},

      append(...children) {
        this.children.push(...children);
      },

      replaceChildren() {
        this.children = [];
      },

      querySelectorAll(tag) {
        return this.children.flatMap((child) => [
          ...(child.tag === tag ? [child] : []),
          ...child.querySelectorAll(tag),
        ]);
      },

      addEventListener(type, fn) {
        listeners.set(type, fn);
      },

      fire(type, event = {}) {
        return listeners.get(type)?.(event);
      },

      set id(value) {
        nodes.set(value, this);
      },
    };
  }

  const ids = [
    "image-input",
    "sample",
    "reset",
    "export",
    "operation",
    "apply",
    "parameters",
    "kernel-view",
    "info",
    "status",
  ];

  for (const id of ids) {
    nodes.set(id, element());
  }

  const $ = (id) => nodes.get(id);

  $("operation").options = ["", "brightness", "threshold", "sharpen"].map(
    (value) => ({ value }),
  );

  const previous = globalThis.document;

  globalThis.document = {
    getElementById: $,
    createElement: element,
  };

  t.after(() => {
    if (previous === undefined) {
      delete globalThis.document;
    } else {
      globalThis.document = previous;
    }
  });

  bindUI(handlers, config);

  return $;
}

// ========================================
// Control availability
// ========================================

test("only connected controls and supported operations are enabled", (t) => {
  const $ = setup(
    t,
    {
      onLoad() {},
      onApply() {},
    },
    {
      availableOperations: ["brightness"],
    },
  );

  assert.equal($("image-input").disabled, false);

  assert.equal($("sample").disabled, true);

  assert.equal($("operation").disabled, true);

  setReady(true);

  assert.equal($("operation").disabled, false);

  assert.equal($("reset").disabled, true);

  const sharpenOption = $("operation").options.find(
    (option) => option.value === "sharpen",
  );

  assert.equal(sharpenOption.disabled, true);

  $("operation").value = "sharpen";

  $("operation").fire("change");

  assert.equal($("apply").disabled, true);
});

// ========================================
// Parameter validation
// ========================================

test("apply sends the agreed options object and rejects invalid values", async (t) => {
  const calls = [];

  const $ = setup(t, {
    onApply: (...args) => calls.push(args),
  });

  setReady(true);

  $("operation").value = "brightness";

  $("operation").fire("change");

  $("param-amount").value = "30";

  await $("apply").fire("click");

  assert.deepEqual(calls, [["brightness", { amount: 30 }]]);

  // Invalid brightness.
  $("param-amount").value = "101";

  await $("apply").fire("click");

  assert.equal(calls.length, 1);

  assert.match($("status").textContent, /Error:/);

  // Invalid fractional threshold.
  $("operation").value = "threshold";

  $("operation").fire("change");

  $("param-threshold").value = "1.5";

  await $("apply").fire("click");

  assert.equal(calls.length, 1);

  assert.match($("status").textContent, /whole number/);
});

// ========================================
// Concurrent action protection
// ========================================

test("pending load locks all controls and ignores overlapping actions", async (t) => {
  let finish;
  let samples = 0;

  const $ = setup(t, {
    onLoad: () =>
      new Promise((resolve) => {
        finish = resolve;
      }),

    onSample: () => {
      samples++;
    },

    onReset() {},
    onExport() {},
    onApply() {},
  });

  setReady(true);

  $("image-input").files = [{ name: "photo.png" }];

  const pending = $("image-input").fire("change");

  const controls = [
    "image-input",
    "sample",
    "reset",
    "export",
    "operation",
    "apply",
  ];

  for (const id of controls) {
    assert.equal($(id).disabled, true);
  }

  await $("sample").fire("click");

  assert.equal(samples, 0);

  finish();

  await pending;

  assert.equal($("image-input").disabled, false);

  assert.equal($("sample").disabled, false);

  assert.equal($("status").textContent, "Image loaded.");
});

// ========================================
// Error handling
// ========================================

test("failed reset preserves timing and unlocks controls", async (t) => {
  const $ = setup(t, {
    onReset() {
      throw new Error("Reset failed");
    },
  });

  setReady(true);

  setInfo({
    width: 2,
    height: 1,
    elapsedMs: 12,
  });

  await $("reset").fire("click");

  assert.match($("info").textContent, /12\.0 ms/);

  assert.equal($("status").textContent, "Error: Reset failed");

  assert.equal($("reset").disabled, false);
});

// ========================================
// Successful reset
// ========================================

test("successful reset clears the timing indicator", async (t) => {
  const $ = setup(t, {
    onReset() {},
  });

  setReady(true);

  setInfo({
    elapsedMs: 12,
  });

  await $("reset").fire("click");

  assert.match($("info").textContent, /Time: —/);

  assert.equal($("status").textContent, "Image reset.");
});
