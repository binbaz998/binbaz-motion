import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MEDIA_ROOT, PROJECT_ROOT } from "../server/src/config.js";
import { RELEASE_REPO, RELEASE_TAG, releaseAssetName, toPosix } from "./release-media.mjs";

const VIDEO_EXTENSIONS = new Set([".mp4", ".webm", ".mov"]);

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, files);
      continue;
    }
    if (!entry.isFile()) continue;
    if (!VIDEO_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) continue;
    files.push(full);
  }
  return files;
}

function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: PROJECT_ROOT,
    stdio: "inherit",
    shell: false,
  });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed`);
  }
}

const videosRoot = path.join(MEDIA_ROOT, "videos");
const files = walk(videosRoot).sort((a, b) => fs.statSync(a).size - fs.statSync(b).size);
if (!files.length) {
  throw new Error("No local videos found to upload.");
}

const existing = spawnSync(
  "gh",
  ["release", "view", RELEASE_TAG, "--repo", RELEASE_REPO, "--json", "assets", "--jq", ".assets[].name"],
  { encoding: "utf8" }
);

const uploaded = new Set(
  (existing.stdout || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
);

console.log(`Uploading ${files.length} videos to ${RELEASE_REPO} release ${RELEASE_TAG}`);

for (const absPath of files) {
  const relative = toPosix(path.relative(MEDIA_ROOT, absPath));
  const assetName = releaseAssetName(relative);
  const sizeMb = (fs.statSync(absPath).size / (1024 * 1024)).toFixed(1);
  if (uploaded.has(assetName) && !process.argv.includes("--clobber")) {
    console.log(`Skip existing ${assetName}`);
    continue;
  }
  console.log(`Upload ${assetName} (${sizeMb} MB)`);
  const args = [
    "release",
    "upload",
    RELEASE_TAG,
    `${absPath}#${assetName}`,
    "--repo",
    RELEASE_REPO,
  ];
  if (process.argv.includes("--clobber")) args.push("--clobber");
  run("gh", args);
}

console.log("Release upload complete.");
