import fs from "node:fs";
import path from "node:path";
import express from "express";
import cors from "cors";
import {
  CLIENT_DIST,
  MEDIA_ROOT,
  NODE_ENV,
  PORT,
  PROJECT_ROOT,
  SITE_URL,
  VIDEOS_ROOT,
} from "./config.js";
import { createIndexStore } from "./mediaIndex.js";
import { serveMedia } from "./serveMedia.js";
import { startMediaWatcher } from "./watch.js";

function copyMissingMedia(sourceDir, destinationDir) {
  if (!fs.existsSync(sourceDir)) return;
  fs.mkdirSync(destinationDir, { recursive: true });
  for (const entry of fs.readdirSync(sourceDir, { withFileTypes: true })) {
    const from = path.join(sourceDir, entry.name);
    const to = path.join(destinationDir, entry.name);
    if (entry.isDirectory()) {
      copyMissingMedia(from, to);
      continue;
    }
    if (!fs.existsSync(to)) fs.copyFileSync(from, to);
  }
}

function seedPersistentMedia() {
  const bundledMedia = path.join(PROJECT_ROOT, "media");
  if (path.resolve(bundledMedia) === path.resolve(MEDIA_ROOT)) return;
  copyMissingMedia(bundledMedia, MEDIA_ROOT);
}

seedPersistentMedia();
fs.mkdirSync(VIDEOS_ROOT, { recursive: true });

const app = express();
const store = createIndexStore();

app.disable("x-powered-by");
app.use(cors());
app.use(express.json({ limit: "32kb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/site", (_req, res) => {
  res.json({
    siteUrl: SITE_URL || null,
    brand: "BINBAZ MOTION",
  });
});

app.get("/api/videos", async (_req, res) => {
  try {
    const index = store.get();
    res.setHeader("Cache-Control", "no-store");
    res.json({
      generatedAt: index.generatedAt,
      categories: index.categories,
      languages: index.languages,
      showreel: index.showreel,
      videos: index.videos,
    });
  } catch {
    res.status(500).json({ error: "Unable to read the media index" });
  }
});

app.use("/media", (req, res) => {
  serveMedia(req, res).catch(() => {
    if (!res.headersSent) res.status(500).json({ error: "Unable to read media" });
  });
});

if (NODE_ENV === "production" || fs.existsSync(CLIENT_DIST)) {
  app.use(express.static(CLIENT_DIST, { index: false, fallthrough: true }));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api") || req.path.startsWith("/media")) {
      next();
      return;
    }
    const indexFile = path.join(CLIENT_DIST, "index.html");
    if (fs.existsSync(indexFile)) {
      res.sendFile(indexFile);
      return;
    }
    next();
  });
}

async function start() {
  await store.refresh();
  startMediaWatcher(() => {
    store.refresh().catch((error) => {
      console.error("Media index refresh failed", error);
    });
  });

  const host = process.env.HOST || "0.0.0.0";
  app.listen(PORT, host, () => {
    console.log(`BINBAZ MOTION server running on http://${host}:${PORT}`);
    console.log(`Media root: ${MEDIA_ROOT}`);
  });
}

start().catch((error) => {
  console.error(error);
  process.exit(1);
});
