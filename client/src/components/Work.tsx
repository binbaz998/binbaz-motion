import { CATEGORY_FILTERS, LANGUAGE_FILTERS, PLACEHOLDERS } from "../data";
import type { PortfolioVideo } from "../types";
import { PlaceholderCard } from "./PlaceholderCard";
import { VideoCard } from "./VideoCard";

interface WorkProps {
  videos: PortfolioVideo[];
  loading: boolean;
  error: string | null;
  category: string;
  language: string;
  query: string;
  onCategory: (value: string) => void;
  onLanguage: (value: string) => void;
  onQuery: (value: string) => void;
  onOpen: (video: PortfolioVideo, trigger: HTMLButtonElement) => void;
}

export function Work({
  videos,
  loading,
  error,
  category,
  language,
  query,
  onCategory,
  onLanguage,
  onQuery,
  onOpen,
}: WorkProps) {
  const hasRealWork = videos.length > 0;
  const filtered = videos.filter((video) => {
    const matchesCategory = category === "all" || video.category === category;
    const matchesLanguage = language === "all" || video.language === language;
    const haystack = `${video.title} ${video.tags.join(" ")} ${video.categoryLabel} ${video.languageLabel || ""}`.toLowerCase();
    const matchesQuery = !query.trim() || haystack.includes(query.trim().toLowerCase());
    return matchesCategory && matchesLanguage && matchesQuery;
  });

  return (
    <section className="section" id="work">
      <div className="section-head">
        <p className="eyebrow">Selected work</p>
        <h2>Different styles. One creative vision.</h2>
        <p>Explore videos created for products, stories, brands, and channels.</p>
      </div>

      <div className="filters">
        <div className="filter-row" role="tablist" aria-label="Category filters">
          {CATEGORY_FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              className={`chip ${category === filter.id ? "is-active" : ""}`}
              aria-pressed={category === filter.id}
              onClick={() => onCategory(filter.id)}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <div className="filter-row" role="tablist" aria-label="Language filters">
          {LANGUAGE_FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              className={`chip chip-cyan ${language === filter.id ? "is-active" : ""}`}
              aria-pressed={language === filter.id}
              onClick={() => onLanguage(filter.id)}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <label className="search-field">
          <span className="sr-only">Search project titles and tags</span>
          <input
            type="search"
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="Search titles and tags"
          />
        </label>
      </div>

      {loading && <p className="status-note">Loading the portfolio…</p>}
      {error && <p className="status-note is-error">{error}</p>}

      {!loading && !hasRealWork && (
        <>
          <div className="empty-state">
            <h3>Published videos will appear here.</h3>
            <p>The gallery is ready for new work across products, stories, brands, and channels.</p>
          </div>
          <div className="portfolio-grid">
            {PLACEHOLDERS.map((item) => (
              <PlaceholderCard key={item.id} {...item} />
            ))}
          </div>
        </>
      )}

      {!loading && hasRealWork && filtered.length === 0 && (
        <div className="empty-state">
          <h3>No published videos in this selection yet.</h3>
          <p>Try another category, language, or search term.</p>
        </div>
      )}

      {!loading && hasRealWork && filtered.length > 0 && (
        <div className="portfolio-grid">
          {filtered.map((video) => (
            <VideoCard key={video.id} video={video} onOpen={onOpen} />
          ))}
        </div>
      )}
    </section>
  );
}
