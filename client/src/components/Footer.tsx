import { BRAND } from "../data";
import { BrandMark } from "./BrandMark";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="footer-brand">
        <BrandMark />
        <p>{BRAND.tagline}</p>
      </div>
      <div className="footer-meta">
        <p>{BRAND.founder}</p>
        <a href={BRAND.whatsappUrl} target="_blank" rel="noreferrer">
          WhatsApp
        </a>
        <a href={BRAND.emailUrl}>Email</a>
        <p>© {year} BINBAZ MOTION</p>
      </div>
    </footer>
  );
}
