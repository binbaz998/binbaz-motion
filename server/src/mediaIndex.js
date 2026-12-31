import fs from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";
import {
  CATEGORIES,
  ENABLE_FFPROBE,
  LANGUAGES,
  MEDIA_ROOT,
  POSTER_EXTENSIONS,
  SHOWREEL_FOLDER,
  VIDEO_EXTENSIONS,
  VIDEOS_ROOT,
} from "./config.js";
import { encodePublicPath, toPosix, withCache } from "./paths.js";

const IGNORE_NAMES = new Set([
  "readme",
  "readme.md",
  "thumbs.db",
  "desktop.ini",
  ".ds_store",
  ".gitkeep",
]);

const TEMP_EXTENSIONS = new Set([
  ".tmp",
  ".temp",
  ".part",
  ".crdownload",
  ".download",
  ".partial",
]);

const probeCache = new Map();
let ffprobeAvailable = null;

function isHidden(name) {
  return name.startsWith(".");
}

function isIgnoredFile(name) {
  const lower = name.toLowerCase();
  if (isHidden(name)) return true;
  if (IGNORE_NAMES.has(lower)) return true;
  if (lower.startsWith("readme")) return true;
  if (name.endsWith("~")) return true;
  const ext = path.extname(lower);
  if (TEMP_EXTENSIONS.has(ext)) return true;
  return false;
}

function titleFromBasename(basename) {
  const spaced = basename.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
  if (!spaced) return "Untitled video";
  if (/[\u0600-\u06FF]/.test(spaced)) return spaced;
  return spaced
    .split(" ")
    .map((word) => {
      if (!word) return word;
      return word.charAt(0).toLocaleUpperCase() + word.slice(1);
    })
    .join(" ");
}

function inferLanguageFromParts(parts) {
  for (const part of parts) {
    const key = part.toLowerCase();
    if (LANGUAGES[key]) return key;
  }
  return null;
}

function parseSidecar(filename) {
  const lower = filename.toLowerCase();
  const previewMatch = filename.match(/^(.*)\.preview\.(mp4|webm)$/i);
  if (previewMatch) {
    return { kind: "preview", basename: previewMatch[1], ext: `.${previewMatch[2].toLowerCase()}` };
  }
  const posterMatch = filename.match(/^(.*)\.poster\.(webp|jpe?g|png)$/i);
  if (posterMatch) {
    return { kind: "poster", basename: posterMatch[1], ext: path.extname(lower) };
  }
  const captionMatch = filename.match(/^(.*)\.([a-z]{2})\.vtt$/i);
  if (captionMatch) {
    return { kind: "caption", basename: captionMatch[1], lang: captionMatch[2].toLowerCase() };
  }
  if (lower.endsWith(".json")) {
    return { kind: "metadata", basename: filename.slice(0, -5) };
  }
  const ext = path.extname(lower);
  if (VIDEO_EXTENSIONS.has(ext)) {
    return { kind: "video", basename: filename.slice(0, -ext.length), ext };
  }
  return { kind: "other" };
}

async function walk(dir, files = []) {
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return files;
  }

  for (const entry of entries) {
    if (isHidden(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await walk(full, files);
      continue;
    }
    if (!entry.isFile()) continue;
    if (isIgnoredFile(entry.name)) continue;
    files.push(full);
  }
  return files;
}

async function readJsonSafe(filePath) {
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const data = JSON.parse(raw);
    return data && typeof data === "object" ? data : null;
  } catch {
    return null;
  }
}

function normalizeLanguage(value) {
  if (!value || typeof value !== "string") return null;
  const key = value.trim().toLowerCase();
  if (LANGUAGES[key]) return key;
  if (key === "english") return "en";
  if (key === "spanish" || key === "español" || key === "espanol") return "es";
  if (key === "arabic" || key === "العربية") return "ar";
  return null;
}

function publicAsset(absPath, stat) {
  const relative = toPosix(path.relative(MEDIA_ROOT, absPath));
  return withCache(encodePublicPath(relative), stat);
}

async function commandExists(command) {
  if (ffprobeAvailable !== null && command === "ffprobe") return ffprobeAvailable;
  return new Promise((resolve) => {
    const child = spawn(command, ["-version"], { stdio: "ignore", windowsHide: true });
    child.on("error", () => {
      if (command === "ffprobe") ffprobeAvailable = false;
      resolve(false);
    });
    child.on("exit", (code) => {
      const ok = code === 0;
      if (command === "ffprobe") ffprobeAvailable = ok;
      resolve(ok);
    });
  });
}

async function probeVideo(absPath, stat) {
  const key = `${absPath}:${stat.mtimeMs}:${stat.size}`;
  if (probeCache.has(key)) return probeCache.get(key);
  if (!ENABLE_FFPROBE) return null;
  const available = await commandExists("ffprobe");
  if (!available) return null;

  const result = await new Promise((resolve) => {
    const child = spawn(
      "ffprobe",
      [
        "-v",
        "error",
        "-select_streams",
        "v:0",
        "-show_entries",
        "stream=width,height,duration:format=duration",
        "-of",
        "json",
        absPath,
      ],
      { windowsHide: true }
    );
    let stdout = "";
    child.stdout.on("data", (chunk) => {
      stdout += chunk;
    });
    child.on("error", () => resolve(null));
    child.on("exit", () => {
      try {
        const parsed = JSON.parse(stdout);
        const stream = parsed.streams?.[0] || {};
        const duration = Number(stream.duration || parsed.format?.duration);
        const width = Number(stream.width);
        const height = Number(stream.height);
        resolve({
          duration: Number.isFinite(duration) && duration > 0 ? duration : null,
          width: Number.isFinite(width) && width > 0 ? width : null,
          height: Number.isFinite(height) && height > 0 ? height : null,
        });
      } catch {
        resolve(null);
      }
    });
  });

  probeCache.set(key, result);
  return result;
}

function aspectFromSize(width, height) {
  if (!width || !height) return "unknown";
  const ratio = width / height;
  if (ratio > 1.15) return "landscape";
  if (ratio < 0.87) return "portrait";
  return "square";
}

function sortProjects(a, b) {
  const aOrder = Number.isFinite(a.sortOrder) ? a.sortOrder : Number.POSITIVE_INFINITY;
  const bOrder = Number.isFinite(b.sortOrder) ? b.sortOrder : Number.POSITIVE_INFINITY;
  if (aOrder !== bOrder) return aOrder - bOrder;
  if (Boolean(b.featured) !== Boolean(a.featured)) return a.featured ? -1 : 1;
  return a.title.localeCompare(b.title, undefined, { sensitivity: "base" });
}

async function fileIsStable(absPath, stat) {
  const age = Date.now() - stat.mtimeMs;
  if (age >= 1200) return true;
  await new Promise((resolve) => setTimeout(resolve, 450));
  try {
    const next = await fs.stat(absPath);
    return next.size === stat.size && next.size > 0;
  } catch {
    return false;
  }
}

export async function buildMediaIndex() {
  const videos = [];
  const showreels = [];
  let pendingUnstable = false;

  const categoryByFolder = new Map(CATEGORIES.map((category) => [category.folder, category]));
  const folders = [...CATEGORIES.map((category) => category.folder), SHOWREEL_FOLDER];

  for (const folder of folders) {
    const categoryRoot = path.join(VIDEOS_ROOT, folder);
    const files = await walk(categoryRoot);
    const groups = new Map();

    for (const absPath of files) {
      let stat;
      try {
        stat = await fs.stat(absPath);
      } catch {
        continue;
      }
      if (!stat.isFile() || stat.size <= 0) continue;

      const parsed = parseSidecar(path.basename(absPath));
      if (parsed.kind === "other") continue;

      const dir = path.dirname(absPath);
      const groupKey = `${dir}::${parsed.basename}`;
      if (!groups.has(groupKey)) {
        groups.set(groupKey, {
          dir,
          basename: parsed.basename,
          videos: [],
          previews: [],
          posters: [],
          captions: [],
          metadataPath: null,
        });
      }
      const group = groups.get(groupKey);

      if (parsed.kind === "video") {
        const stable = await fileIsStable(absPath, stat);
        if (!stable) {
          pendingUnstable = true;
          continue;
        }
        group.videos.push({ absPath, stat, ext: parsed.ext });
      } else if (parsed.kind === "preview") {
        group.previews.push({ absPath, stat, ext: parsed.ext });
      } else if (parsed.kind === "poster") {
        group.posters.push({ absPath, stat, ext: parsed.ext });
      } else if (parsed.kind === "caption") {
        group.captions.push({ absPath, stat, lang: parsed.lang });
      } else if (parsed.kind === "metadata") {
        group.metadataPath = absPath;
      }
    }

    for (const group of groups.values()) {
      if (!group.videos.length) continue;

      const relativeDir = toPosix(path.relative(VIDEOS_ROOT, group.dir));
      const parts = relativeDir.split("/").filter(Boolean);
      const categoryFolder = parts[0];
      const nestedParts = parts.slice(1);
      const inferredLanguage = inferLanguageFromParts(nestedParts);
      const metadata = group.metadataPath ? await readJsonSafe(group.metadataPath) : null;
      const language = normalizeLanguage(metadata?.language) || inferredLanguage;
      const languageInfo = language ? LANGUAGES[language] : null;

      const sources = [];
      for (const video of group.videos.sort((a, b) => a.ext.localeCompare(b.ext))) {
        sources.push({
          type: video.ext === ".webm" ? "video/webm" : "video/mp4",
          src: publicAsset(video.absPath, video.stat),
        });
      }

      const posterFile =
        group.posters.find((poster) => poster.ext === ".webp") ||
        group.posters.find((poster) => POSTER_EXTENSIONS.includes(poster.ext)) ||
        null;

      const previewFile =
        group.previews.find((preview) => preview.ext === ".mp4") || group.previews[0] || null;

      const primary = group.videos[0];
      const probe = await probeVideo(primary.absPath, primary.stat);
      const width = probe?.width || null;
      const height = probe?.height || null;
      const duration =
        typeof metadata?.duration === "number" && metadata.duration > 0
          ? metadata.duration
          : probe?.duration || null;

      const tags = Array.isArray(metadata?.tags)
        ? metadata.tags.filter((tag) => typeof tag === "string" && tag.trim()).map((tag) => tag.trim())
        : [];

      const updatedAt = Math.max(
        ...group.videos.map((video) => video.stat.mtimeMs),
        posterFile?.stat.mtimeMs || 0,
        previewFile?.stat.mtimeMs || 0
      );

      const project = {
        id: `${relativeDir}/${group.basename}`,
        title:
          typeof metadata?.title === "string" && metadata.title.trim()
            ? metadata.title.trim()
            : titleFromBasename(group.basename),
        description:
          typeof metadata?.description === "string" && metadata.description.trim()
            ? metadata.description.trim()
            : null,
        category: categoryByFolder.get(categoryFolder)?.id || categoryFolder,
        categoryLabel:
          categoryByFolder.get(categoryFolder)?.label ||
          (categoryFolder === SHOWREEL_FOLDER ? "Showreel" : categoryFolder),
        language,
        languageLabel: languageInfo?.label || null,
        languageDir: languageInfo?.dir || "ltr",
        duration,
        width,
        height,
        aspect: aspectFromSize(width, height),
        featured: Boolean(metadata?.featured),
        sortOrder: Number.isFinite(Number(metadata?.sortOrder)) ? Number(metadata.sortOrder) : null,
        tags,
        poster: posterFile ? publicAsset(posterFile.absPath, posterFile.stat) : null,
        preview: previewFile ? publicAsset(previewFile.absPath, previewFile.stat) : null,
        captions: group.captions.map((caption) => ({
          lang: caption.lang,
          label: LANGUAGES[caption.lang]?.label || caption.lang,
          src: publicAsset(caption.absPath, caption.stat),
        })),
        sources,
        updatedAt,
      };

      if (categoryFolder === SHOWREEL_FOLDER) {
        showreels.push(project);
      } else if (categoryByFolder.has(categoryFolder)) {
        videos.push(project);
      }
    }
  }

  videos.sort(sortProjects);
  showreels.sort(sortProjects);

  return {
    generatedAt: new Date().toISOString(),
    pendingUnstable,
    categories: CATEGORIES.map(({ id, label, filterLabel }) => ({ id, label, filterLabel })),
    languages: Object.values(LANGUAGES),
    showreel: showreels[0] || null,
    videos,
  };
}

export function createIndexStore() {
  let current = {
    generatedAt: new Date().toISOString(),
    pendingUnstable: false,
    categories: CATEGORIES.map(({ id, label, filterLabel }) => ({ id, label, filterLabel })),
    languages: Object.values(LANGUAGES),
    showreel: null,
    videos: [],
  };
  let building = null;

  async function refresh() {
    if (building) return building;
    building = (async () => {
      current = await buildMediaIndex();
      if (current.pendingUnstable) {
        setTimeout(() => {
          refresh().catch(() => {});
        }, 900);
      }
      return current;
    })().finally(() => {
      building = null;
    });
    return building;
  }

  return {
    get() {
      return current;
    },
    refresh,
  };
}
