#!/usr/bin/env node
// Fails on raw color literals and arbitrary color utilities outside tokens.css,
// and verifies AA contrast for semantic text/surface pairs.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const srcDir = join(root, "src");
const tokensPath = join(srcDir, "core", "styles", "tokens.css");

const SCAN_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".css", ".html", ".svg"]);
const SKIP_DIRS = new Set(["node_modules", "dist", "test-results", "playwright-report"]);

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry)) continue;
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

const hexPattern = /(?<![\w&])#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g;
const fnPattern = /\b(?:rgba?|hsla?)\(/gi;
const arbitraryColorPattern =
  /\b(?:bg|text|border|ring|fill|stroke|from|via|to|shadow|outline|decoration|accent|caret|divide|placeholder)-(?:\[[^\]]+\]|veda-[\w-]+)/g;
const rawColorInStylePattern = /\b(?:color|background|border|fill|stroke)\s*:\s*["'](?:#|rgb|hsl)/gi;

const violations = [];

const files = [
  ...walk(srcDir),
  ...(statSync(join(root, "index.html"), { throwIfNoEntry: false }) ? [join(root, "index.html")] : []),
  ...(statSync(join(root, "public"), { throwIfNoEntry: false }) ? walk(join(root, "public")) : []),
].filter((file) => {
  if (resolve(file) === resolve(tokensPath)) return false;
  return SCAN_EXTENSIONS.has(file.slice(file.lastIndexOf(".")));
});

for (const file of files) {
  const text = readFileSync(file, "utf8");
  const rel = relative(root, file).replaceAll("\\", "/");
  const lines = text.split(/\r?\n/);
  lines.forEach((line, index) => {
    const check = (pattern, label) => {
      pattern.lastIndex = 0;
      let match;
      while ((match = pattern.exec(line)) !== null) {
        violations.push(`${rel}:${index + 1} ${label}: ${match[0]}`);
      }
    };
    check(hexPattern, "raw hex color");
    check(fnPattern, "raw rgb/hsl color");
    check(arbitraryColorPattern, "arbitrary/legacy color utility");
    check(rawColorInStylePattern, "raw color in inline style");
  });
}

if (violations.length > 0) {
  console.error("Color token violations (only src/core/styles/tokens.css may contain raw colors):");
  for (const violation of violations) console.error(`  ${violation}`);
  process.exit(1);
}

// --- AA contrast verification for semantic text/surface pairs -----------------
const tokensText = readFileSync(tokensPath, "utf8");
const tokens = new Map();
for (const match of tokensText.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
  tokens.set(match[1], match[2].trim());
}

function resolveToken(name, depth = 0) {
  if (depth > 12) throw new Error(`Circular token ${name}`);
  const value = tokens.get(name);
  if (!value) throw new Error(`Missing token ${name}`);
  const ref = value.match(/^var\((--[\w-]+)\)$/);
  if (ref) return resolveToken(ref[1], depth + 1);
  return value;
}

function parseColor(value) {
  const hex = value.match(/^#([0-9a-fA-F]{6})$/);
  if (hex) {
    const n = Number.parseInt(hex[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const short = value.match(/^#([0-9a-fA-F]{3})$/);
  if (short) {
    return short[1].split("").map((c) => Number.parseInt(c + c, 16));
  }
  const rgb = value.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
  throw new Error(`Unsupported color value: ${value}`);
}

function luminance([r, g, b]) {
  const channels = [r, g, b].map((c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

const pairs = [
  ["--text-primary", "--surface-base", 4.5],
  ["--text-primary", "--surface-raised", 4.5],
  ["--text-secondary", "--surface-base", 4.5],
  ["--text-secondary", "--surface-raised", 4.5],
  ["--text-muted", "--surface-base", 4.5],
  ["--text-muted", "--surface-raised", 4.5],
  ["--text-muted", "--surface-overlay", 4.5],
  ["--accent", "--surface-base", 4.5],
  ["--accent", "--surface-raised", 4.5],
  ["--accent-foreground", "--accent", 4.5],
  ["--rank-1", "--surface-raised", 4.5],
  ["--rank-2", "--surface-raised", 4.5],
  ["--rank-3", "--surface-raised", 4.5],
  ["--status-danger", "--surface-raised", 4.5],
  ["--status-danger", "--status-danger-surface", 4.5],
  ["--focus-ring", "--surface-base", 3],
];

const contrastFailures = [];
for (const [fgName, bgName, min] of pairs) {
  const fg = parseColor(resolveToken(fgName));
  const bg = parseColor(resolveToken(bgName));
  const ratio = contrast(fg, bg);
  if (ratio < min) {
    contrastFailures.push(`${fgName} on ${bgName}: ${ratio.toFixed(2)} < ${min}`);
  }
}

if (contrastFailures.length > 0) {
  console.error("AA contrast failures:");
  for (const failure of contrastFailures) console.error(`  ${failure}`);
  process.exit(1);
}

console.log(`check-colors: scanned ${files.length} files, ${pairs.length} contrast pairs — OK`);
