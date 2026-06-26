#!/usr/bin/env node
/**
 * Install @resume-forge/commercial for official builds only.
 *
 * Env:
 *   COMMERCIAL_LOCAL_PATH  — local dev symlink (e.g. ../resume-commercial)
 *   COMMERCIAL_REPO        — git SSH URL (default placeholder, set in CI)
 *   COMMERCIAL_REF         — git tag/branch (default: v0.1.0)
 */

import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const TARGET = path.join(ROOT, "node_modules/@resume-forge/commercial");
const REF_FILE = path.join(TARGET, ".commercial-ref");

const COMMERCIAL_REF = process.env.COMMERCIAL_REF ?? "v0.1.0";
const COMMERCIAL_REPO =
  process.env.COMMERCIAL_REPO ?? "git@github.com:YOUR_ORG/resume-commercial.git";
const COMMERCIAL_LOCAL_PATH = process.env.COMMERCIAL_LOCAL_PATH;

function isInstalled(ref) {
  if (!fs.existsSync(path.join(TARGET, "package.json"))) return false;
  if (!fs.existsSync(REF_FILE)) return false;
  return fs.readFileSync(REF_FILE, "utf8").trim() === ref;
}

function writeRef(ref) {
  fs.mkdirSync(TARGET, { recursive: true });
  fs.writeFileSync(REF_FILE, ref);
}

function removeTarget() {
  if (fs.existsSync(TARGET)) {
    const stat = fs.lstatSync(TARGET);
    if (stat.isSymbolicLink()) {
      fs.unlinkSync(TARGET);
    } else {
      fs.rmSync(TARGET, { recursive: true, force: true });
    }
  }
  fs.mkdirSync(path.dirname(TARGET), { recursive: true });
}

function installFromLocal(localPath) {
  const resolved = path.resolve(ROOT, localPath);
  if (!fs.existsSync(path.join(resolved, "package.json"))) {
    console.error(`COMMERCIAL_LOCAL_PATH invalid: ${resolved}`);
    process.exit(1);
  }
  removeTarget();
  fs.symlinkSync(resolved, TARGET, "dir");
  writeRef(`local:${resolved}`);
  console.log(`Linked commercial from ${resolved}`);
}

function installFromGit(repo, ref) {
  const tmpDir = fs.mkdtempSync(path.join(ROOT, ".tmp-commercial-"));
  try {
    console.log(`Cloning commercial ${ref}…`);
    execSync(
      `git clone --depth 1 --branch "${ref}" "${repo}" "${tmpDir}"`,
      { stdio: "inherit", cwd: ROOT },
    );
    removeTarget();
    fs.renameSync(tmpDir, TARGET);
    writeRef(ref);
    console.log(`Installed @resume-forge/commercial@${ref}`);
  } catch {
    fs.rmSync(tmpDir, { recursive: true, force: true });
    console.error(`
Failed to install @resume-forge/commercial.

Official builds require SSH access to the private resume-commercial repo.

Options:
  1. Local dev:  export COMMERCIAL_LOCAL_PATH=../resume-commercial
  2. CI/remote:  configure COMMERCIAL_REPO + SSH Deploy Key
  3. Set tag:    export COMMERCIAL_REF=v0.1.0
`);
    process.exit(1);
  }
}

function copyFunctions() {
  const src = path.join(TARGET, "functions");
  const dest = path.join(ROOT, "functions");
  if (!fs.existsSync(src)) return;
  fs.rmSync(dest, { recursive: true, force: true });
  fs.cpSync(src, dest, { recursive: true });
  console.log("Copied EdgeOne functions from commercial package");
}

const refKey = COMMERCIAL_LOCAL_PATH
  ? `local:${path.resolve(ROOT, COMMERCIAL_LOCAL_PATH)}`
  : COMMERCIAL_REF;

if (isInstalled(refKey)) {
  console.log(`@resume-forge/commercial already installed (${refKey})`);
} else if (COMMERCIAL_LOCAL_PATH) {
  installFromLocal(COMMERCIAL_LOCAL_PATH);
} else {
  installFromGit(COMMERCIAL_REPO, COMMERCIAL_REF);
}

copyFunctions();
