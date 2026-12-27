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
    writeFileSync(file, `<!doctype html><meta charset="utf-8"><style>body{font:16px sans-serif}${css}</style><body>${html}
<script>const found = ${script.replace(/<\/script/g, "<\\/script")}
document.body.innerHTML = '<pre id="found"></pre>'; document.getElementById('found').textContent = JSON.stringify(found)</script>`);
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
    <p>undefined</p>`, ":root{--color-accent:#1d4f86;--color-spent:#1d4f86;--color-saved:#3d9a4e}", 500).join("\n");
  for (const line of [/amounts do not line up/, /2 buttons say "Save"/, /needs 44: a "₹1,979"/, /no accessible name/, /broken value/, /--color-accent and --color-spent/])
    assert.match(found, line);
  assert.doesNotMatch(found, /--color-saved/);
});

test("stays quiet about a good page", { skip: !chrome && "Chrome is not installed" }, () => {
  assert.equal(check(`${rows("text-align:right").replace("<td>x", '<td><svg width="9" height="9"><circle r="4"/></svg>')}${button}<div style="width:40px;overflow:hidden"><img width="90" alt=""></div><svg width="20" height="20"><path d="M0 0h9"/></svg><a href="#" style="position:absolute;clip-path:inset(50%);overflow:hidden;width:9px">Skip to the content</a><p>Read <a href="#">the guide</a> first.</p>`,
    ":root{--color-accent:#1c1b22;--color-spent:#3b3a8f;--color-info:var(--color-accent)}", 500), "clean");
});
