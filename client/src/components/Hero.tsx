import { BRAND } from "../data";
import { HERO_MEDIA, mediaUrl } from "../heroMedia";
import type { PortfolioVideo } from "../types";
import { BrandMark } from "./BrandMark";

interface HeroProps {
  featured: PortfolioVideo | null;
  showreel: PortfolioVideo | null;
  videos: PortfolioVideo[];
  onWatchShowreel: () => void;
  onOpen: (video: PortfolioVideo) => void;
}

function findHeroVideo(
  videos: PortfolioVideo[],
  showreel: PortfolioVideo | null,
  videoId: string,
  videoFile: string
): PortfolioVideo | null {
  if (showreel?.id === videoId) return showreel;
  const byId = videos.find((video) => video.id === videoId);
  if (byId) return byId;
  const encoded = mediaUrl(videoFile);
  return (
    videos.find((video) => video.sources.some((source) => source.src.startsWith(encoded))) ||
    (showreel?.sources.some((source) => source.src.startsWith(encoded)) ? showreel : null)
  );
}

export function Hero({
  featured,
  showreel,
  videos,
  onWatchShowreel,
  onOpen,
}: HeroProps) {
  const portraitVideo = findHeroVideo(
    videos,
    showreel,
    HERO_MEDIA.portrait.videoId,
    HERO_MEDIA.portrait.videoFile
  );
  const landscapeVideo = findHeroVideo(
    videos,
    showreel,
    HERO_MEDIA.landscape.videoId,
    HERO_MEDIA.landscape.videoFile
  );

  return (
    <section className="hero" id="top">
      <div className="hero-orbit" aria-hidden="true" />
      <div className="hero-grid" aria-hidden="true" />
      <div className="hero-copy">
        <p className="eyebrow">{BRAND.descriptor}</p>
        <h1>
          Your imagination.
          <span>In motion.</span>
        </h1>
        <p className="hero-lead">
          AI-powered ads, animation, and stories for brands, businesses, and YouTube creators.
        </p>
        <p className="hero-sub">
          From short product videos to complete YouTube explainers—created by Shahbaz Mushtaq.
        </p>
        <div className="hero-actions">
          <a className="btn btn-primary" href="#work">
            Explore My Work
          </a>
          <a className="btn btn-ghost" href="#contact">
            Let’s Create Your Video
          </a>
          {showreel ? (
            <button className="btn btn-text" type="button" onClick={onWatchShowreel}>
              Watch Showreel
            </button>
          ) : (
            <a className="btn btn-text" href="#work">
              View the portfolio
            </a>
          )}
        </div>
        <p className="hero-tagline">{BRAND.tagline}</p>
      </div>

      <div className="hero-stage">
        <div className="frame frame-main">
          <span className="corner tl" />
          <span className="corner tr" />
          <span className="corner bl" />
          <span className="corner br" />
          {featured?.poster ? (
            <img src={featured.poster} alt={featured.title} />
          ) : featured ? (
            <div className="poster-fallback">
              <BrandMark compact />
              <p>{featured.title}</p>
            </div>
          ) : (
            <div className="hero-composition">
              <BrandMark compact />
              <p>BINBAZ MOTION</p>
              <span>Preview composition</span>
            </div>
          )}
          <div className="timeline-bar" aria-hidden="true">
            <i />
          </div>
        </div>

        <button
          className="frame frame-portrait hero-card"
          type="button"
          onClick={() => portraitVideo && onOpen(portraitVideo)}
          disabled={!portraitVideo}
          aria-label={
            portraitVideo
              ? `Play ${portraitVideo.title}`
              : "Vertical preview unavailable"
          }
        >
          <img
            src={mediaUrl(HERO_MEDIA.portrait.image)}
            alt={portraitVideo?.title || "Vertical project preview"}
          />
          <span className="hero-card-badge">{HERO_MEDIA.portrait.ratioLabel}</span>
          <span className="hero-card-play" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M8 6.5v11l10-5.5-10-5.5z" fill="currentColor" />
            </svg>
          </span>
        </button>

        <button
          className="frame frame-landscape hero-card"
          type="button"
          onClick={() => landscapeVideo && onOpen(landscapeVideo)}
          disabled={!landscapeVideo}
          aria-label={
            landscapeVideo
              ? `Play ${landscapeVideo.title}`
              : "Horizontal preview unavailable"
          }
        >
          <img
            src={mediaUrl(HERO_MEDIA.landscape.image)}
            alt={landscapeVideo?.title || "Showreel preview"}
          />
          <span className="hero-card-badge">{HERO_MEDIA.landscape.ratioLabel}</span>
          <span className="hero-card-play" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M8 6.5v11l10-5.5-10-5.5z" fill="currentColor" />
            </svg>
          </span>
        </button>
      </div>
    </section>
  );
}
