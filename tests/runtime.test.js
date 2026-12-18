import test from "node:test";
import assert from "node:assert/strict";
import { parseWcc } from "../src/parser.js";
import { WccRuntime } from "../src/runtime.js";

test("WccRuntime executes hello command with defaults and interpolation", async () => {
  const cmd = parseWcc(`
name: hello
args: target:string=world, times:number=1
format: text
---
echo Hello, {{target}}! (x{{times}})
`);
  const registry = new Map([["hello", cmd]]);
  const runtime = new WccRuntime(registry);

  const out = await runtime.execute("hello alice 3");
  assert.equal(out[0].text, "Hello, alice! (x3)");
});

test("WccRuntime executes JavaScript via js command", async () => {
  const runtime = new WccRuntime(new Map());
  const out = await runtime.execute("js 1 + 2 * 3");
  assert.equal(out[0].type, "stdout");
  assert.equal(out[0].text, "7");
});
