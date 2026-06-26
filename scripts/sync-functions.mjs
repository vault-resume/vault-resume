#!/usr/bin/env node
/**
 * Copy EdgeOne functions from installed commercial package into ./functions
 * (install-commercial.mjs already does this; kept as standalone for CI reuse)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(ROOT, "node_modules/@resume-forge/commercial/functions");
const dest = path.join(ROOT, "functions");

if (!fs.existsSync(src)) {
  console.error("Commercial package not installed — run npm run official:install first");
  process.exit(1);
}

fs.rmSync(dest, { recursive: true, force: true });
fs.cpSync(src, dest, { recursive: true });
console.log("Synced functions/ from commercial package");
