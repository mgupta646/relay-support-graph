import test from "node:test";
import assert from "node:assert/strict";
import { run } from "./engine";
for (const [ticket, route] of [
  ["refund", "review"],
  ["how to export csv", "draft"],
  ["reset password and delete data", "review"],
  ["something broke", "clarify"],
  ["password", "clarify"],
  ["I forgot my password", "draft"],
  ["erase personal data", "review"],
]) {
  test(ticket, async () => {
    const r = await run(ticket);
    assert.equal(r.route, route);
    assert.ok(r.draft);
  });
}
