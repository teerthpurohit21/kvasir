"use strict";
const test = require("node:test");
const assert = require("node:assert");
const { execFileSync, spawnSync } = require("node:child_process");
const { mkdtempSync, readFileSync, rmSync, writeFileSync } = require("node:fs");
const { tmpdir } = require("node:os");
const path = require("node:path");

const script = readFileSync(path.join(__dirname, "../skills/frontend/scripts/check-page.js"), "utf8");
const chrome = [process.env.CHROME_PATH, "google-chrome-stable", "google-chrome", "chromium", "chromium-browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((name) => name && spawnSync(name, ["--version"]).status === 0);

function check(html, css = "", width = 1200) {
  const folder = mkdtempSync(path.join(tmpdir(), "check-page-"));
  try {
    const file = path.join(folder, "page.html");
    writeFileSync(file, `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<style>body{font:16px sans-serif}${css}</style><body>${html}
<script>addEventListener('load', () => {
const found = ${script.replace(/<\/script/g, "<\\/script")}
document.body.innerHTML = '<pre id="found"></pre>'; document.getElementById('found').textContent = JSON.stringify(found) })</script>`);
    const page = execFileSync(chrome, ["--headless=new", "--disable-gpu", "--no-first-run", `--user-data-dir=${folder}/profile`,
      `--window-size=${width},900`, "--dump-dom", `file://${file}`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    return JSON.parse(/<pre id="found">(.*?)<\/pre>/s.exec(page)[1].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&"));
  } finally {
    rmSync(folder, { recursive: true, force: true, maxRetries: 5 });
  }
}
const rows = (css) => `<table><tbody>${["₹5", "₹1,200", "₹32,000", "₹768"].map((a) => `<tr><td>x</td><td style="${css}">${a}</td></tr>`).join("")}</tbody></table>`;
const button = `<button style="height:44px;width:90px">Save</button>`;

test("reports what is wrong", { skip: !chrome && "Chrome is not installed" }, () => {
  const found = check(`${rows("text-align:left")}${button}${button}<p><a href="#">₹1,979</a></p><button style="width:50px;height:50px"></button>
    <p>undefined</p>`, "", 500).join("\n");
  for (const line of [/amounts do not line up/, /2 buttons say "Save"/, /needs 44: a "₹1,979"/, /no accessible name/, /broken value/])
    assert.match(found, line);
});

test("stays quiet about a good page", { skip: !chrome && "Chrome is not installed" }, () => {
  assert.equal(check(`<h1>Costs</h1>${rows("text-align:right").replace("<td>x", '<td><svg width="9" height="9"><circle r="4"/></svg>')}${button}<div style="width:40px;overflow:hidden"><img width="90" alt=""></div><svg width="20" height="20"><path d="M0 0h9"/></svg><a href="#" style="position:absolute;clip-path:inset(50%);overflow:hidden;width:9px">Skip to the content</a><p>Read <a href="#">the guide</a> first.</p>
    <label>Month <select style="height:44px;font-size:16px;background:#fff url('data:image/svg+xml,<svg/>') no-repeat right"><option>May</option></select></label>`, "", 500), "clean");
});

test("measures contrast on the pair that is drawn", { skip: !chrome && "Chrome is not installed" }, () => {
  const found = check(`<h1>Colours</h1><p style="color:#999">Too pale</p><p style="color:oklch(0.2 0 0)">Dark enough</p>
    <div style="background:#123"><p style="color:#eee">Light on dark</p><p style="color:#fff;opacity:.4">Faded on dark</p></div>
    <p style="color:#888;font-size:24px">Large, so 3 is enough</p><button disabled style="color:#ccc;height:24px;width:60px">Off</button>
    <div style="background:linear-gradient(#000,#fff)"><p>Over a gradient</p></div>
    <div style="position:relative"><img alt="" src="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='50'/>"
      style="position:absolute;inset:0;width:300px;height:50px"><p style="position:relative;margin:0;width:200px">Over a picture</p></div>`).join("\n");
  assert.match(found, /contrast 2\.8, needs 4\.5: p "Too pale"$/m);
  assert.match(found, /contrast \d\.\d, needs 4\.5: p "Faded on dark"$/m);
  assert.match(found, /over a picture or gradient, contrast not measured: p "Over a gradient" and 1 more/);
  assert.equal(found.split("\n").length, 3, found);
});

test("finds faults of layout, pictures and document", { skip: !chrome && "Chrome is not installed" }, () => {
  const long = "A line that runs on and on and is far too wide for anybody to read with comfort. ".repeat(12);
  const page = `<h1>One</h1><h1>Two</h1><h4>Jump</h4><p style="width:900px;line-height:1.2">${long}</p>
    <div style="width:90px;background:#eee;white-space:nowrap">Words that stick out of it</div><img src="missing.png" width="50" height="50">
    <p style="font-size:14px;line-height:1.2;width:120px">Leave by <b style="display:block;font-size:30px">11:45</b></p>
    <label>Name <input style="font-size:13px;height:44px"></label>
    <b style="background:linear-gradient(red,blue);-webkit-background-clip:text;color:transparent">Shine</b>
    <div style="border-left:4px solid #06c;border-radius:8px">Stripe</div><div style="box-shadow:0 0 30px #80f">Glow</div>
    <a href="#" style="display:block;width:16px;height:16px;overflow:clip" title="a">a</a>`;
  const phone = check(page, "", 500).join("\n");
  for (const line of [/2 main headings/, /jumps from h1 to h4/, /letters a line/, /line height 1\.20/, /sticks out of its box/, /did not load: missing\.png/,
    /without alt/, /13px in a field/, /gradient text/, /a stripe on one edge/, /a coloured glow/, /target 16x16, needs 44/]) assert.match(phone, line);
  assert.doesNotMatch(phone, /Leave by/, "a label of two sizes is not running text");
  assert.doesNotMatch(check(page).join("\n"), /target 16x16|in a field/, "a lone small target may stay with a mouse");
});
