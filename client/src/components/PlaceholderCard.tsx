interface PlaceholderCardProps {
  title: string;
  category: string;
  aspect: "portrait" | "landscape" | "square";
}

export function PlaceholderCard({ title, category, aspect }: PlaceholderCardProps) {
  return (
    <article className={`video-card is-placeholder aspect-${aspect}`}>
      <div className="video-thumb">
        <div className="placeholder-art">
          <span>Preview placeholder</span>
          <strong>{title}</strong>
        </div>
      </div>
      <div className="video-meta">
        <strong>{title}</strong>
        <span className="video-labels">
          <em>{category}</em>
          <em>Not a published project</em>
        </span>
      </div>
    </article>
  );
}
