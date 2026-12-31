import { SERVICES } from "../data";

interface ServicesProps {
  onSelect: (filter: string, title: string) => void;
}

export function Services({ onSelect }: ServicesProps) {
  return (
    <section className="section" id="services">
      <div className="section-head">
        <p className="eyebrow">Services</p>
        <h2>Video styles for products, stories, and channels.</h2>
        <p>Choose a direction, then explore related work or start a conversation.</p>
      </div>
      <div className="service-grid">
        {SERVICES.map((service, index) => (
          <button
            key={service.id}
            className="service-card"
            type="button"
            onClick={() => onSelect(service.filter || "all", service.title)}
          >
            <span className="service-index">{String(index + 1).padStart(2, "0")}</span>
            <h3>{service.title}</h3>
            <p>{service.description}</p>
            <span className="service-link">View related work</span>
          </button>
        ))}
      </div>
    </section>
  );
}
