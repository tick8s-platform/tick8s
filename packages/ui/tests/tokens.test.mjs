import assert from "node:assert/strict";
import test from "node:test";
import {
  chamferedClipPath,
  formatTabularPrice,
  tick8sTokens,
} from "../dist/index.js";

test("design tokens preserve the cyber-hyperlocal contract", () => {
  assert.equal(tick8sTokens.background, "#090D16");
  assert.equal(tick8sTokens.accent, "#00FFA3");
  assert.match(chamferedClipPath, /polygon/);
  assert.equal(formatTabularPrice(2499), "₹2,499");
});
