import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const PROJECT_ROOT = path.resolve(__dirname, "../..");

dotenv.config({ path: path.join(PROJECT_ROOT, ".env") });

export const PORT =
  Number(process.env.PORT) ||
  (process.env.NODE_ENV === "production" || process.argv.includes("--production") ? 3000 : 3001);
export const NODE_ENV = process.env.NODE_ENV || "development";
export const SITE_URL = (process.env.SITE_URL || "").replace(/\/$/, "");
export const ENABLE_FFPROBE = process.env.ENABLE_FFPROBE !== "0";

export function resolveMediaRoot() {
  const configured = process.env.MEDIA_ROOT || "./media";
  return path.isAbsolute(configured)
    ? configured
    : path.resolve(PROJECT_ROOT, configured);
}

export const MEDIA_ROOT = resolveMediaRoot();
export const VIDEOS_ROOT = path.join(MEDIA_ROOT, "videos");
export const CLIENT_DIST = path.join(PROJECT_ROOT, "client", "dist");

export const CATEGORIES = [
  {
    id: "ugc",
    folder: "ugc",
    label: "AI UGC & Product Ads",
    filterLabel: "AI UGC & Product Ads",
    serviceLabel: "AI UGC & Product Ads",
  },
  {
    id: "claymation",
    folder: "claymation",
    label: "Claymation",
    filterLabel: "Claymation",
    serviceLabel: "Claymation",
  },
  {
    id: "3d-animation",
    folder: "3d-animation",
    label: "Cinematic 3D Animation",
    filterLabel: "3D Animation",
    serviceLabel: "Cinematic 3D Animation",
  },
  {
    id: "drama",
    folder: "drama",
    label: "Drama & Storytelling",
    filterLabel: "Drama & Storytelling",
    serviceLabel: "Drama & Storytelling",
  },
  {
    id: "music-videos",
    folder: "music-videos",
    label: "Music Videos",
    filterLabel: "Music Videos",
    serviceLabel: "Music & Song Videos",
  },
  {
    id: "skeleton-explainers",
    folder: "skeleton-explainers",
    label: "Skeleton Explainers",
    filterLabel: "Skeleton Explainers",
    serviceLabel: "Skeleton & Anatomy Explainers",
  },
  {
    id: "youtube-long-form",
    folder: "youtube-long-form",
    label: "YouTube Videos",
    filterLabel: "YouTube Videos",
    serviceLabel: "YouTube Videos",
  },
  {
    id: "short-form",
    folder: "short-form",
    label: "Short-Form",
    filterLabel: "Short-Form",
    serviceLabel: "Short-Form & Multilingual Content",
  },
];

export const SHOWREEL_FOLDER = "showreel";

export const LANGUAGES = {
  en: { id: "en", label: "English", dir: "ltr" },
  es: { id: "es", label: "Spanish", dir: "ltr" },
  ar: { id: "ar", label: "Arabic", dir: "rtl" },
};

export const VIDEO_EXTENSIONS = new Set([".mp4", ".webm"]);
export const POSTER_EXTENSIONS = [".webp", ".jpg", ".jpeg", ".png"];
export const MIME_TYPES = {
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".vtt": "text/vtt; charset=utf-8",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".woff2": "font/woff2",
  ".map": "application/json",
};
