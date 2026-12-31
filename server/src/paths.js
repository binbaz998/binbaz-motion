import path from "node:path";
import { MEDIA_ROOT } from "./config.js";

export function toPosix(value) {
  return value.split(path.sep).join("/");
}

export function isInsideRoot(root, target) {
  const resolvedRoot = path.resolve(root);
  const resolvedTarget = path.resolve(target);
  const relative = path.relative(resolvedRoot, resolvedTarget);
  return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
}

export function safeMediaPath(relativeUrlPath) {
  const decoded = decodeURIComponent(relativeUrlPath).replace(/^\/+/, "");
  if (!decoded || decoded.includes("\0")) return null;
  const candidate = path.resolve(MEDIA_ROOT, decoded);
  if (!isInsideRoot(MEDIA_ROOT, candidate)) return null;
  return candidate;
}

export function encodePublicPath(relativePosixPath) {
  return (
    "/media/" +
    relativePosixPath
      .split("/")
      .filter(Boolean)
      .map((segment) => encodeURIComponent(segment))
      .join("/")
  );
}

export function cacheToken(stat) {
  return `${Math.round(stat.mtimeMs)}-${stat.size}`;
}

export function withCache(url, stat) {
  return `${url}?v=${cacheToken(stat)}`;
}
