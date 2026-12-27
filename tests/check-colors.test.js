"use strict";
const test = require("node:test");
const assert = require("node:assert");
const { spawnSync } = require("node:child_process");
const path = require("node:path");

const check = (...colours) => {
  const { status, stdout } = spawnSync(process.execPath, [path.join(__dirname, "../skills/frontend/scripts/check-colors.js"), ...colours], { encoding: "utf8" });
  return { status, stdout };
};

test("accepts colours that everybody can tell apart", () => {
  assert.deepEqual(check("#ffffff", "#0a7d5c", "#c2410c", "#4456c7"), { status: 0, stdout: "clean\n" });
});

test("names a pair that red-green blind people confuse, and a mark that is too pale", () => {
  const { status, stdout } = check("#fff", "#c0392b", "#6b7a2a", "#f0e442");
  assert.equal(status, 1);
  assert.match(stdout, /#c0392b and #6b7a2a \(neighbours\) look alike: .*green-blind/);
  assert.match(stdout, /#f0e442 is too pale on #fff: 1\.3, needs 3/);
});

test("refuses what is not a hex colour", () => {
  assert.equal(check("white", "#000").status, 2);
});
