import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { MIME_TYPES } from "./config.js";
import { safeMediaPath } from "./paths.js";

const ALLOWED = new Set([".mp4", ".webm", ".webp", ".jpg", ".jpeg", ".png", ".vtt"]);

export async function serveMedia(req, res) {
  const relative = req.path.replace(/^\/media\/?/, "");
  if (!relative) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  const absPath = safeMediaPath(relative);
  if (!absPath) {
    res.status(400).json({ error: "Invalid path" });
    return;
  }

  const ext = path.extname(absPath).toLowerCase();
  if (!ALLOWED.has(ext)) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  let stat;
  try {
    stat = await fsp.stat(absPath);
  } catch {
    res.status(404).json({ error: "Not found" });
    return;
  }

  if (!stat.isFile() || stat.size <= 0) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  const etag = `"${Math.round(stat.mtimeMs)}-${stat.size}"`;
  res.setHeader("ETag", etag);
  res.setHeader("Last-Modified", stat.mtime.toUTCString());
  res.setHeader("Accept-Ranges", "bytes");
  res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
  res.setHeader("Content-Type", MIME_TYPES[ext] || "application/octet-stream");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.headers["if-none-match"] === etag) {
    res.status(304).end();
    return;
  }

  const range = req.headers.range;
  if (range) {
    const match = /bytes=(\d*)-(\d*)/.exec(range);
    if (!match) {
      res.status(416).setHeader("Content-Range", `bytes */${stat.size}`).end();
      return;
    }

    let start = match[1] ? Number(match[1]) : 0;
    let end = match[2] ? Number(match[2]) : stat.size - 1;

    if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= stat.size) {
      res.status(416).setHeader("Content-Range", `bytes */${stat.size}`).end();
      return;
    }

    end = Math.min(end, stat.size - 1);
    res.status(206);
    res.setHeader("Content-Range", `bytes ${start}-${end}/${stat.size}`);
    res.setHeader("Content-Length", end - start + 1);
    fs.createReadStream(absPath, { start, end }).pipe(res);
    return;
  }

  res.setHeader("Content-Length", stat.size);
  fs.createReadStream(absPath).pipe(res);
}
