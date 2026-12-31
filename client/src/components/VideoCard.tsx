import { useEffect, useRef, useState } from "react";
import { formatDuration } from "../lib/format";
import { acquirePreviewSlot } from "../lib/previewQueue";
import type { PortfolioVideo } from "../types";

const PREVIEW_SEEK_SECONDS = 0.3;

interface VideoCardProps {
  video: PortfolioVideo;
  onOpen: (video: PortfolioVideo, trigger: HTMLButtonElement) => void;
}

type PreviewStatus = "idle" | "loading" | "ready" | "needs-tap" | "error";

function aspectFromSize(width: number, height: number): PortfolioVideo["aspect"] {
  if (!width || !height) return "unknown";
  const ratio = width / height;
  if (ratio > 1.15) return "landscape";
  if (ratio < 0.87) return "portrait";
  return "square";
}

function previewTime(duration: number): number {
  if (!Number.isFinite(duration) || duration <= 0) return PREVIEW_SEEK_SECONDS;
  return Math.min(PREVIEW_SEEK_SECONDS, Math.max(0.05, duration - 0.05));
}

function waitForEvent(target: HTMLVideoElement, eventName: string, timeoutMs = 8000) {
  return new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      cleanup();
      reject(new Error(`${eventName} timeout`));
    }, timeoutMs);
    const onEvent = () => {
      cleanup();
      resolve();
    };
    const onError = () => {
      cleanup();
      reject(new Error("video error"));
    };
    const cleanup = () => {
      window.clearTimeout(timer);
      target.removeEventListener(eventName, onEvent);
      target.removeEventListener("error", onError);
    };
    target.addEventListener(eventName, onEvent, { once: true });
    target.addEventListener("error", onError, { once: true });
  });
}

export function VideoCard({ video, onOpen }: VideoCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const previewRef = useRef<HTMLVideoElement>(null);
  const preparedRef = useRef(false);
  const source = video.sources[0]?.src || "";
  const [inView, setInView] = useState(false);
  const [status, setStatus] = useState<PreviewStatus>("idle");
  const [retryKey, setRetryKey] = useState(0);
  const [aspect, setAspect] = useState<PortfolioVideo["aspect"]>(
    video.aspect === "unknown" ? "landscape" : video.aspect
  );
  const duration = formatDuration(video.duration);
  const aspectClass = aspect === "unknown" ? "landscape" : aspect;

  useEffect(() => {
    preparedRef.current = false;
    setStatus("idle");
    setAspect(video.aspect === "unknown" ? "landscape" : video.aspect);
  }, [video.id, source, retryKey, video.aspect]);

  useEffect(() => {
    const node = cardRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setInView(true);
      },
      { rootMargin: "280px 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || !source || preparedRef.current) return;
    const player = previewRef.current;
    if (!player) return;

    let cancelled = false;
    let release: (() => void) | undefined;
    preparedRef.current = true;
    setStatus("loading");

    const prepare = async () => {
      release = await acquirePreviewSlot();
      if (cancelled) return;

      player.muted = true;
      player.defaultMuted = true;
      player.playsInline = true;
      player.preload = "auto";
      if (player.src !== new URL(source, window.location.origin).href) {
        player.src = source;
      }
      player.load();

      if (player.readyState < 1) {
        await waitForEvent(player, "loadedmetadata");
      }
      if (cancelled) return;

      if (player.videoWidth && player.videoHeight) {
        setAspect(aspectFromSize(player.videoWidth, player.videoHeight));
      }

      const targetTime = previewTime(player.duration);
      if (Math.abs(player.currentTime - targetTime) > 0.01) {
        const seeked = waitForEvent(player, "seeked");
        player.currentTime = targetTime;
        await seeked;
      }
      if (cancelled) return;

      if (player.readyState < 2) {
        await waitForEvent(player, "loadeddata").catch(() => undefined);
      }

      const frameReady = player.readyState >= 2 && player.videoWidth > 0;
      if (frameReady) {
        player.pause();
        player.preload = "metadata";
        setStatus("ready");
        return;
      }

      try {
        await player.play();
        player.pause();
        if (player.readyState >= 2 && player.videoWidth > 0) {
          setStatus("ready");
          return;
        }
      } catch {
        // Browser blocked preview decoding until a user gesture.
      }

      setStatus("needs-tap");
    };

    prepare()
      .catch(() => {
        if (!cancelled) setStatus("error");
      })
      .finally(() => {
        release?.();
      });

    return () => {
      cancelled = true;
      preparedRef.current = false;
      release?.();
    };
  }, [inView, source, retryKey]);

  const retryPreview = () => {
    preparedRef.current = false;
    setRetryKey((value) => value + 1);
  };

  return (
    <article ref={cardRef} className={`video-card aspect-${aspectClass}`}>
      <button
        className="video-card-button"
        type="button"
        onClick={(event) => onOpen(video, event.currentTarget)}
        aria-label={`Play ${video.title}`}
      >
        <span className="video-thumb">
          <video
            ref={previewRef}
            className={`card-preview ${status === "ready" ? "is-ready" : ""}`}
            muted
            playsInline
            preload="none"
            tabIndex={-1}
          />
          {status === "loading" || status === "idle" ? (
            <span className="preview-loading" aria-hidden="true" />
          ) : null}
          {status === "needs-tap" ? (
            <span className="preview-tap">Tap to load preview</span>
          ) : null}
          {status === "error" ? (
            <span className="preview-error">Video unavailable</span>
          ) : null}
          <span className="play-badge" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M8 6.5v11l10-5.5-10-5.5z" fill="currentColor" />
            </svg>
          </span>
        </span>
        <span className="video-meta">
          <strong dir={video.languageDir}>{video.title}</strong>
          <span className="video-labels">
            <em>{video.categoryLabel}</em>
            {video.languageLabel && <em>{video.languageLabel}</em>}
            {duration && <em>{duration}</em>}
          </span>
        </span>
      </button>
      {status === "error" ? (
        <button className="preview-retry" type="button" onClick={retryPreview}>
          Retry
        </button>
      ) : null}
    </article>
  );
}
