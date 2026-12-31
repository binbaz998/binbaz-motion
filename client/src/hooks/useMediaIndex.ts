import { useCallback, useEffect, useRef, useState } from "react";
import type { MediaIndex } from "../types";

const EMPTY: MediaIndex = {
  generatedAt: "",
  categories: [],
  languages: [],
  showreel: null,
  videos: [],
};

export function useMediaIndex() {
  const [index, setIndex] = useState<MediaIndex>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fingerprint = useRef("");

  const readIndex = async (url: string) => {
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) return null;
    const type = response.headers.get("content-type") || "";
    if (!type.includes("application/json")) return null;
    return (await response.json()) as MediaIndex;
  };

  const refresh = useCallback(async () => {
    try {
      const data = (await readIndex("/api/videos")) || (await readIndex("/videos.json"));
      if (!data) throw new Error("Unable to load the portfolio");
      const nextFingerprint = JSON.stringify({
        generatedAt: data.generatedAt,
        showreel: data.showreel?.id,
        videos: data.videos.map((video) => [video.id, video.updatedAt, video.poster, video.sources]),
      });
      if (nextFingerprint !== fingerprint.current) {
        fingerprint.current = nextFingerprint;
        setIndex(data);
      }
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load the portfolio");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();

    const onFocus = () => {
      if (document.visibilityState === "visible") refresh();
    };

    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") refresh();
    }, 8000);

    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
      window.clearInterval(interval);
    };
  }, [refresh]);

  return { index, loading, error, refresh };
}
