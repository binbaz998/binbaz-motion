import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildMediaIndex } from "../server/src/mediaIndex.js";
import { MEDIA_ROOT, PROJECT_ROOT } from "../server/src/config.js";
import {
  mediaPathFromPublicUrl,
  releaseAssetName,
  releaseAssetUrl,
  toPosix,
} from "./release-media.mjs";

const PUBLIC_DIR = path.join(PROJECT_ROOT, "client", "public");
const PUBLIC_MEDIA_DIR = path.join(PUBLIC_DIR, "media");
const INDEX_FILE = path.join(PUBLIC_DIR, "videos.json");
const HERO_POSTERS = [
  "videos/3d-animation/pixar.poster.webp",
  "videos/showreel/binbaz-motion-showreel.poster.webp",
];

function copyFile(from, to) {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
}

function copyPublicPosters() {
  const copied = [];
  for (const relative of HERO_POSTERS) {
    const from = path.join(MEDIA_ROOT, relative);
    if (!fs.existsSync(from)) continue;
    copyFile(from, path.join(PUBLIC_MEDIA_DIR, relative));
    copied.push(relative);
  }
  return copied;
}

function rewriteAsset(url) {
  const relative = mediaPathFromPublicUrl(url);
  if (!relative) return url;
  const ext = path.extname(relative).toLowerCase();
  if (ext === ".mp4" || ext === ".webm" || ext === ".mov") {
    return releaseAssetUrl(relative);
  }
  return url;
}

function rewriteVideo(video) {
  if (!video) return video;
  return {
    ...video,
    poster: video.poster,
    preview: rewriteAsset(video.preview),
    captions: (video.captions || []).map((caption) => ({
      ...caption,
      src: rewriteAsset(caption.src),
    })),
    sources: (video.sources || []).map((source) => ({
      ...source,
      src: rewriteAsset(source.src),
    })),
  };
}

function collectReleaseFiles(index) {
  const files = new Map();
  const addFromUrl = (url) => {
    const relative = mediaPathFromPublicUrl(url);
    if (!relative) return;
    const ext = path.extname(relative).toLowerCase();
    if (![".mp4", ".webm", ".mov"].includes(ext)) return;
    const absPath = path.join(MEDIA_ROOT, relative);
    if (!fs.existsSync(absPath)) return;
    files.set(releaseAssetName(relative), {
      relative,
      absPath,
      assetName: releaseAssetName(relative),
    });
  };

  for (const video of [...(index.videos || []), index.showreel].filter(Boolean)) {
    for (const source of video.sources || []) addFromUrl(source.src);
    addFromUrl(video.preview);
  }
  return [...files.values()];
}

const index = await buildMediaIndex();
const videoCount = (index.videos || []).length + (index.showreel ? 1 : 0);

if (!videoCount) {
  if (fs.existsSync(INDEX_FILE)) {
    console.log("No local videos found. Keeping the existing static videos.json.");
    process.exit(0);
  }
  throw new Error("No local videos found and client/public/videos.json is missing.");
}

const posters = copyPublicPosters();
const staticIndex = {
  generatedAt: index.generatedAt,
  categories: index.categories,
  languages: index.languages,
  showreel: rewriteVideo(index.showreel),
  videos: (index.videos || []).map(rewriteVideo),
};

fs.mkdirSync(PUBLIC_DIR, { recursive: true });
fs.writeFileSync(INDEX_FILE, `${JSON.stringify(staticIndex, null, 2)}\n`);

const releaseFiles = collectReleaseFiles(index);
const names = new Set();
for (const file of releaseFiles) {
  if (names.has(file.assetName)) {
    throw new Error(`Duplicate release asset name: ${file.assetName}`);
  }
  names.add(file.assetName);
}

const manifestFile = path.join(PROJECT_ROOT, "scripts", "release-manifest.json");
fs.writeFileSync(
  manifestFile,
  `${JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      files: releaseFiles.map((file) => ({
        relative: toPosix(file.relative),
        assetName: file.assetName,
        url: releaseAssetUrl(file.relative),
      })),
    },
    null,
    2
  )}\n`
);

console.log(`Wrote ${INDEX_FILE}`);
console.log(`Static videos: ${staticIndex.videos.length}`);
console.log(`Showreel: ${staticIndex.showreel ? staticIndex.showreel.id : "none"}`);
console.log(`Copied posters: ${posters.join(", ") || "none"}`);
console.log(`Release files: ${releaseFiles.length}`);
