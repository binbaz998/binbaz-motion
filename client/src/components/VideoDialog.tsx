import { useEffect, useId, useRef, useState } from "react";
import { projectInquiryMessage, whatsappHref } from "../lib/format";
import type { PortfolioVideo } from "../types";

interface VideoDialogProps {
  video: PortfolioVideo | null;
  onClose: () => void;
}

export function VideoDialog({ video, onClose }: VideoDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const [playbackError, setPlaybackError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    if (!video) return;
    setPlaybackError(false);
    setRetryKey(0);
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;
    closeRef.current?.focus();
    document.body.classList.add("dialog-open");

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialog) return;
      const focusable = dialog.querySelectorAll<HTMLElement>(
        'button, [href], video, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.classList.remove("dialog-open");
      videoRef.current?.pause();
      previouslyFocused?.focus();
    };
  }, [video, onClose]);

  useEffect(() => {
    const player = videoRef.current;
    if (!player) return;
    const startAtBeginning = () => {
      try {
        player.currentTime = 0;
      } catch {
        // Some browsers reject seeking before metadata is ready.
      }
    };
    if (player.readyState >= 1) startAtBeginning();
    else player.addEventListener("loadedmetadata", startAtBeginning, { once: true });
    const pauseOthers = () => {
      document.querySelectorAll("video").forEach((element) => {
        if (element !== player) {
          element.pause();
        }
      });
    };
    player.addEventListener("play", pauseOthers);
    return () => {
      player.removeEventListener("loadedmetadata", startAtBeginning);
      player.removeEventListener("play", pauseOthers);
      player.pause();
    };
  }, [video, retryKey]);

  if (!video) return null;

  const message = projectInquiryMessage(video.title, video.categoryLabel);

  return (
    <div className="dialog-backdrop" onClick={onClose}>
      <div
        className="video-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        ref={dialogRef}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="dialog-top">
          <div>
            <p className="eyebrow">{video.categoryLabel}</p>
            <h2 id={titleId} dir={video.languageDir}>
              {video.title}
            </h2>
          </div>
          <button ref={closeRef} className="icon-btn" type="button" onClick={onClose} aria-label="Close video">
            Close
          </button>
        </div>
        <div className={`player-shell aspect-${video.aspect === "unknown" ? "landscape" : video.aspect}`}>
          {playbackError ? (
            <div className="playback-error">
              <p>Video unavailable</p>
              <button
                className="btn btn-ghost"
                type="button"
                onClick={() => {
                  setPlaybackError(false);
                  setRetryKey((value) => value + 1);
                }}
              >
                Retry
              </button>
            </div>
          ) : (
            <video
              ref={videoRef}
              key={`${video.sources.map((source) => source.src).join("|")}::${retryKey}`}
              controls
              playsInline
              preload="metadata"
              poster={video.poster || undefined}
              onError={() => setPlaybackError(true)}
            >
              {video.sources.map((source) => (
                <source key={source.src} src={source.src} type={source.type} />
              ))}
              {video.captions.map((caption) => (
                <track
                  key={caption.src}
                  kind="captions"
                  src={caption.src}
                  srcLang={caption.lang}
                  label={caption.label}
                />
              ))}
            </video>
          )}
        </div>
        <div className="dialog-meta">
          <div className="video-labels">
            <em>{video.categoryLabel}</em>
            {video.languageLabel && <em>{video.languageLabel}</em>}
          </div>
          {video.description && (
            <p dir={video.languageDir} className="dialog-description">
              {video.description}
            </p>
          )}
          <a className="btn btn-primary" href={whatsappHref(message)} target="_blank" rel="noreferrer">
            Create Something Like This
          </a>
        </div>
      </div>
    </div>
  );
}
