import fs from "node:fs";
import chokidar from "chokidar";
import { VIDEOS_ROOT } from "./config.js";

export function startMediaWatcher(onChange) {
  let timer = null;
  const trigger = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      onChange();
    }, 700);
  };

  let watcher = null;
  try {
    watcher = chokidar.watch(VIDEOS_ROOT, {
      ignoreInitial: true,
      awaitWriteFinish: {
        stabilityThreshold: 1200,
        pollInterval: 200,
      },
      ignored: (watchPath) => {
        const name = watchPath.split(/[/\\]/).pop() || "";
        return name.startsWith(".") && name !== "." && name !== "..";
      },
    });
    watcher.on("all", trigger);
    watcher.on("error", () => {
      startPolling(trigger);
    });
  } catch {
    startPolling(trigger);
  }

  const poll = startPolling(trigger, 8000);

  return () => {
    clearTimeout(timer);
    watcher?.close().catch(() => {});
    clearInterval(poll);
  };
}

function startPolling(trigger, interval = 8000) {
  try {
    fs.accessSync(VIDEOS_ROOT);
  } catch {
    fs.mkdirSync(VIDEOS_ROOT, { recursive: true });
  }
  return setInterval(trigger, interval);
}
