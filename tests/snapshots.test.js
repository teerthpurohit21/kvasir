"use strict";
const { test, after } = require("node:test");
const assert = require("node:assert");
const { execFileSync, spawnSync } = require("node:child_process");
const { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } =
  require("node:fs");
const { tmpdir } = require("node:os");
const path = require("node:path");

const script = path.join(__dirname, "../skills/video/scripts/snapshots.py");
const missing = ["ffmpeg", "ffprobe", "python3"].filter((name) => spawnSync(name, ["-h"]).status !== 0);
const skip = missing.length > 0 && `not installed: ${missing.join(", ")}`;
const folder = mkdtempSync(path.join(tmpdir(), "snapshots-test-"));
after(() => rmSync(folder, { recursive: true, force: true }));

const ffmpeg = (...args) => execFileSync("ffmpeg", ["-v", "error", ...args], { maxBuffer: 1e9 });
// The brightness of each frame is its number, so a tile can prove which frame it shows.
const numbered = (size, fps, length) => `color=black:s=${size}:r=${fps}:d=${length},geq=lum='20+4*N':cb=128:cr=128`;
let runs = 0;

function snapshots(video, args = [], env = {}) {
  const out = path.join(folder, `out ${(runs += 1)}`);
  const python = execFileSync("python3", ["-c", "import sys; print(sys.executable)"], { encoding: "utf8" }).trim();
  const result = spawnSync(python, [script, video, "--out", out, ...args],
    { encoding: "utf8", env: { ...process.env, ...env } });
  assert.doesNotMatch(result.stderr, /Traceback/);
  if (result.status !== 0) return { ...result, out };
  const notes = readFileSync(path.join(out, "notes.md"), "utf8");
  const sheets = notes.split("## sheet-").slice(1).map((part) => [...part.matchAll(/^- Row \d+: (.*)$/gm)].map((row) =>
    row[1].split(", ").map((time) => time.split(":").reduce((sum, value) => sum * 60 + Number(value), 0))));
  return { ...result, out, notes, sheets };
}

/** The number of the frame in every tile of a sheet, read from its pixels. */
function framesIn(out, rows, number = 1) {
  const file = path.join(out, `sheet-${number}.png`);
  const png = readFileSync(file);
  const [width, height] = [png.readUInt32BE(16), png.readUInt32BE(20)];
  const grey = ffmpeg("-i", file, "-f", "rawvideo", "-pix_fmt", "gray", "-");
  const [cellWidth, cellHeight] = [(width + 4) / rows[0].length, (height + 4) / rows.length];
  return rows.map((row, y) => row.map((_, x) => {
    const at = Math.floor((y + 0.6) * cellHeight) * width + Math.floor((x + 0.5) * cellWidth);
    return Math.round((grey[at] / 1.164 - 4) / 4);
  }));
}

test("the time of each tile is its true time in the video", { skip }, () => {
  const plain = path.join(folder, `it's a "test" clip.mp4`);
  ffmpeg("-f", "lavfi", "-i", numbered("160x120", 10, 5), "-c:v", "mpeg4", "-q:v", "2", plain);
  // This format starts at 1.4 seconds, and here it has sound.
  const offset = path.join(folder, "offset.ts");
  ffmpeg("-f", "lavfi", "-i", numbered("160x120", 10, 5), "-f", "lavfi", "-i", "sine=d=5",
    "-c:v", "mpeg4", "-q:v", "2", offset);

  for (const [video, sound, args, first, last] of [
    [plain, "no", [], 0, 49],
    [plain, "no", ["--from", "4.5"], 45, 49],
    [offset, "yes", ["--from", "1.25", "--to", "0:03.05"], 12, 30],
  ]) {
    const { notes, sheets, out } = snapshots(video, args);
    assert.match(notes, new RegExp(`Audio: ${sound}`));
    assert.equal(sheets.length, 1);
    // The sound in the second file starts 11 ms before its first frame.
    const numbers = sheets[0].map((row) => row.map((time) => Math.round(time * 10)));
    assert.deepEqual([numbers[0][0], numbers.at(-1).at(-1)], [first, last]);
    assert.deepEqual(framesIn(out, sheets[0]), numbers);
  }

  const one = snapshots(plain, ["--from", "2", "--to", "2"]);
  assert.deepEqual(one.sheets, [[[2]]]);
  assert.deepEqual(framesIn(one.out, one.sheets[0]), [[20]]);
});

test("a recording with frames only when something changes shows each of them", { skip }, () => {
  const video = path.join(folder, "changes.mkv");
  ffmpeg("-f", "lavfi", "-i", `${numbered("160x120", 10, 5)},select='eq(n,0)+eq(n,3)+eq(n,40)'`, "-c:v", "ffv1", video);
  const { notes, sheets, out } = snapshots(video);
  assert.deepEqual(sheets.flat(2), [0, 0.3, 4]);
  assert.deepEqual(framesIn(out, sheets[0]).flat(), [0, 3, 40]);
  assert.match(notes, /variable, longest gap 3\.70 s/);
});

test("portrait, turned and odd sizes keep their shape", { skip }, () => {
  const odd = path.join(folder, "odd.mkv");
  ffmpeg("-f", "lavfi", "-i", "testsrc=s=91x161:r=5:d=1", "-c:v", "ffv1", odd);
  assert.match(snapshots(odd).notes, /Size: 91 x 161/);
  const lying = path.join(folder, "lying.mp4"), turned = path.join(folder, "turned.mp4");
  ffmpeg("-f", "lavfi", "-i", "color=white:s=320x180:r=5:d=1", "-c:v", "mpeg4", lying);
  ffmpeg("-display_rotation", "90", "-i", lying, "-c", "copy", turned);
  const { notes, out } = snapshots(turned, ["--from", "0", "--to", "0"]);
  assert.match(notes, /Size: 180 x 320/);
  const png = readFileSync(path.join(out, "sheet-1.png"));
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [180, 348]);
  const grey = ffmpeg("-i", path.join(out, "sheet-1.png"), "-f", "rawvideo", "-pix_fmt", "gray", "-");
  assert.ok(grey[30 * 180 + 90] > 200 && grey[346 * 180 + 90] > 200, "the picture fills its tile");
});

test("a longer video gets several sheets of at most 24", { skip }, () => {
  const video = path.join(folder, "long.mkv");
  ffmpeg("-f", "lavfi", "-i", "testsrc=s=160x90:r=1:d=30", "-c:v", "ffv1", video);
  const { sheets, out } = snapshots(video);
  assert.deepEqual(sheets.map((sheet) => sheet.flat().length), [24, 6]);
  assert.deepEqual(readdirSync(out).sort(), ["notes.md", "sheet-1.png", "sheet-2.png"]);
});

const noShell = process.platform === "win32" && "needs a shell script";
test("says so when ffmpeg cannot write text", { skip: skip || noShell }, () => {
  const real = execFileSync("sh", ["-c", "command -v ffmpeg"], { encoding: "utf8" }).trim();
  const bin = path.join(folder, "bin");
  mkdirSync(bin);
  writeFileSync(path.join(bin, "ffmpeg"), `#!/bin/sh\ncase "$*" in *drawtext*) exit 1;; esac\nexec "${real}" "$@"\n`);
  chmodSync(path.join(bin, "ffmpeg"), 0o755);
  const video = path.join(folder, "short.mkv");
  ffmpeg("-f", "lavfi", "-i", numbered("160x120", 5, 1), "-c:v", "ffv1", video);
  const { notes, stderr, sheets, out } = snapshots(video, [], { PATH: `${bin}${path.delimiter}${process.env.PATH}` });
  assert.match(notes, /times are only in this file/);
  assert.match(stderr, /only in notes\.md/);
  assert.deepEqual(framesIn(out, sheets[0]).flat(), [0, 1, 2, 3, 4]);
});

test("refuses with one clear line and leaves nothing behind", { skip }, () => {
  const [video, text, photo] = ["fine.mkv", "notes.txt", "photo.png"].map((name) => path.join(folder, name));
  ffmpeg("-f", "lavfi", "-i", "testsrc=s=160x90:r=5:d=1", "-c:v", "ffv1", video);
  ffmpeg("-f", "lavfi", "-i", "testsrc=s=160x90", "-frames:v", "1", "-update", "1", photo);
  const sound = path.join(folder, "sound.wav");
  ffmpeg("-f", "lavfi", "-i", "sine=d=1", sound);
  writeFileSync(text, "not a video\n".repeat(50));
  const mine = path.join(folder, "mine");
  mkdirSync(mine);
  writeFileSync(path.join(mine, "keep.txt"), "keep");
  for (const [file, args, env, message] of [
    [text, [], {}, /not a video/],
    [photo, [], {}, /not a video/],
    [sound, [], {}, /not a video/],
    [path.join(folder, "gone.mp4"), [], {}, /no such file/],
    [video, ["--from", "9"], {}, /end of the video \(00:00:01\.000\)/],
    [video, ["--from", "0.8", "--to", "0.2"], {}, /not after --to/],
    [video, ["--from", "nan"], {}, /--from/],
    [video, ["--from", "soon"], {}, /--from/],
    [video, ["--out", mine], {}, /already exists/],
    [video, [], { PATH: folder }, /ffmpeg and ffprobe not found/],
  ]) {
    const { status, stderr, out } = snapshots(file, args, env);
    assert.notEqual(status, 0, `${file} ${args}`);
    assert.match(stderr, message);
    assert.equal(existsSync(out), false);
  }
  assert.deepEqual(readdirSync(mine), ["keep.txt"]);
});
