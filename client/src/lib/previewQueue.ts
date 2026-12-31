const MAX_CONCURRENT_PREVIEWS = 3;

let active = 0;
const waiting: Array<() => void> = [];

export function acquirePreviewSlot(): Promise<() => void> {
  return new Promise((resolve) => {
    const start = () => {
      active += 1;
      let released = false;
      resolve(() => {
        if (released) return;
        released = true;
        active = Math.max(0, active - 1);
        const next = waiting.shift();
        if (next) next();
      });
    };

    if (active < MAX_CONCURRENT_PREVIEWS) start();
    else waiting.push(start);
  });
}
