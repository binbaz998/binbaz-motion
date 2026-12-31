import { COLLABORATIONS } from "../data";
import type { CollaborationId } from "../types";

interface PackagesProps {
  onSelect: (id: CollaborationId) => void;
}

export function Packages({ onSelect }: PackagesProps) {
  return (
    <section className="section" id="packages">
      <div className="section-head">
        <p className="eyebrow">Ways to work together</p>
        <h2>A single video or a consistent content schedule.</h2>
        <p>Custom quote based on scope.</p>
      </div>
      <div className="package-grid">
        {COLLABORATIONS.map((item) => (
          <article key={item.id} className="package-card">
            <p className="eyebrow">{item.title}</p>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
            <p className="quote-note">Custom quote based on scope.</p>
            <button className="btn btn-primary" type="button" onClick={() => onSelect(item.id)}>
              {item.button}
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
