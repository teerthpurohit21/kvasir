#!/usr/bin/env node
// Can people tell the colours of a chart apart?
//   node check-colors.js <ground> <colour> <colour> ...      all as hex, e.g. "#ffffff" "#0a7d5c" "#c2410c"
// Names marks that are too pale on the ground, and pairs that look alike in normal or in red-green blind sight.
"use strict";

const [ground, ...marks] = process.argv.slice(2);
const isHex = (c) => /^#([\da-f]{3}|[\da-f]{6})$/i.test(c ?? "");
if (!isHex(ground) || marks.length < 1 || !marks.every(isHex)) {
  console.error('usage: node check-colors.js "#ground" "#colour" "#colour" ...');
  process.exit(2);
}

/** Red, green and blue as amounts of light, 0 to 1. */
const light = (hex) => {
  const long = hex.length === 4 ? hex.replace(/[\da-f]/gi, "$&$&") : hex;
  return [1, 3, 5].map((i) => parseInt(long.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
};
const times = (matrix, v) => matrix.map((row) => row.reduce((sum, m, i) => sum + m * v[i], 0));
const oklab = (rgb) => times([[0.2104542553, 0.793617785, -0.0040720468], [1.9779984951, -2.428592205, 0.4505937099], [0.0259040371, 0.7827717662, -0.808675766]],
  times([[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]], rgb).map(Math.cbrt));
const contrast = (a, b) => {
  const [high, low] = [a, b].map(([r, g, bl]) => 0.2126 * r + 0.7152 * g + 0.0722 * bl).sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
};

// What people see, after Machado, Oliveira and Fernandes (2009), full strength. "needed" is a distance in OKLab times 100.
const sights = [
  { name: "normal sight", needed: 15, matrix: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] },
  { name: "red-blind", needed: 8, matrix: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]] },
  { name: "green-blind", needed: 8, matrix: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]] },
];

const findings = [];
for (const mark of marks) {
  const ratio = contrast(light(mark), light(ground));
  if (ratio < 3) findings.push(`${mark} is too pale on ${ground}: ${ratio.toFixed(1)}, needs 3`);
}
marks.forEach((a, i) => marks.slice(i + 1).forEach((b, j) => {
  const alike = sights.flatMap(({ name, needed, matrix }) => {
    const [from, to] = [a, b].map((c) => oklab(times(matrix, light(c)).map((v) => Math.min(1, Math.max(0, v)))));
    const distance = 100 * Math.hypot(...from.map((v, k) => v - to[k]));
    return distance < needed ? [`${name} ${distance.toFixed(1)}, needs ${needed}`] : [];
  });
  if (alike.length) findings.push(`${a} and ${b}${j === 0 ? " (neighbours)" : ""} look alike: ${alike.join("; ")}`);
}));

console.log(findings.length ? `${findings.join("\n")}\nChange the lightness of one, or add a label, a dash or a shape.` : "clean");
process.exit(findings.length ? 1 : 0);
