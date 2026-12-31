import { BrandMark } from "./BrandMark";

export function About() {
  return (
    <section className="section about" id="about">
      <div className="about-visual">
        <div className="about-monogram">
          <BrandMark compact />
        </div>
        <p>Shahbaz Mushtaq</p>
        <span>Founder, BINBAZ MOTION</span>
      </div>
      <div className="about-copy">
        <p className="eyebrow">About</p>
        <h2>The creator behind Binbaz Motion.</h2>
        <p>
          I’m Shahbaz Mushtaq, an AI video creator working with e-commerce brands, businesses, and
          YouTube creators. I turn ideas into ads, animated stories, explainers, and longer videos,
          adapting the visual style and language to each project.
        </p>
        <p>
          The studio covers multiple animation and video styles, from short-form social videos to
          long-form YouTube explainers. Projects can be created in English, Spanish, or Arabic, and
          we can work together per video, weekly, or monthly.
        </p>
      </div>
    </section>
  );
}
