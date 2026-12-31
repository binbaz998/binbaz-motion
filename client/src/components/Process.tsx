import { PROCESS_STEPS } from "../data";

export function Process() {
  return (
    <section className="section" id="process">
      <div className="section-head">
        <p className="eyebrow">Process</p>
        <h2>A clear path from idea to delivery.</h2>
      </div>
      <ol className="process-grid">
        {PROCESS_STEPS.map((step) => (
          <li key={step.number}>
            <span>{step.number}</span>
            <h3>{step.title}</h3>
            <p>{step.copy}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
