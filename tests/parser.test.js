import test from "node:test";
import assert from "node:assert/strict";
import { parseWcc } from "../src/parser.js";

test("parseWcc parses header, typed args, and steps", () => {
  const src = `
# comment
name: hello
summary: Greet someone
args: target:string=world, times:number=1
format: text
---
echo Hello, {{target}}! (x{{times}})
emit webconsole:hello {{target}}
`;
  const parsed = parseWcc(src);
  assert.equal(parsed.name, "hello");
  assert.equal(parsed.args.length, 2);
  assert.equal(parsed.args[1].type, "number");
  assert.equal(parsed.args[1].defaultValue, 1);
  assert.equal(parsed.steps.length, 2);
});
