import path from "node:path";

export const RELEASE_REPO = "binbaz998/binbaz-motion";
export const RELEASE_TAG = "portfolio-media";
export const RELEASE_BASE = `https://github.com/${RELEASE_REPO}/releases/download/${RELEASE_TAG}`;

export function toPosix(value) {
  return value.split(path.sep).join("/");
}

export function releaseAssetName(relativePosixPath) {
  return relativePosixPath
    .replace(/^\/+/, "")
    .replace(/^videos\//, "")
    .split("/")
    .filter(Boolean)
    .join("__")
    .replace(/[^A-Za-z0-9._-]+/g, "_");
}

export function releaseAssetUrl(relativePosixPath) {
  return `${RELEASE_BASE}/${encodeURIComponent(releaseAssetName(relativePosixPath))}`;
}

export function mediaPathFromPublicUrl(url) {
  if (!url || typeof url !== "string") return null;
  const withoutQuery = url.split("?")[0];
  if (!withoutQuery.startsWith("/media/")) return null;
  return decodeURIComponent(withoutQuery.slice("/media/".length));
}
