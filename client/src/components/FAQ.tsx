import { useState } from "react";
import { FAQS } from "../data";

export function FAQ() {
  const [open, setOpen] = useState(0);

  return (
    <section className="section" id="faq">
      <div className="section-head">
        <p className="eyebrow">FAQ</p>
        <h2>Questions before we start.</h2>
      </div>
      <div className="faq-list">
        {FAQS.map((item, index) => {
          const expanded = open === index;
          return (
            <div key={item.question} className={`faq-item ${expanded ? "is-open" : ""}`}>
              <h3>
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpen(expanded ? -1 : index)}
                >
                  {item.question}
                </button>
              </h3>
              {expanded && <p>{item.answer}</p>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
