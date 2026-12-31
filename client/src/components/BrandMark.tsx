interface BrandMarkProps {
  compact?: boolean;
}

export function BrandMark({ compact = false }: BrandMarkProps) {
  return (
    <span className={`brand-mark ${compact ? "is-compact" : ""}`}>
      <svg viewBox="0 0 64 64" aria-hidden="true" className="brand-monogram">
        <rect width="64" height="64" rx="14" fill="#07090D" />
        <rect x="2.5" y="2.5" width="59" height="59" rx="12" fill="none" stroke="#D7FF3F" strokeWidth="1.5" />
        <path
          d="M14 46V18h11.2c6.2 0 10 3.2 10 8.1 0 3.2-1.7 5.6-4.5 6.8 3.5 1.1 5.6 3.8 5.6 7.5 0 5.4-4.2 8.6-10.8 8.6H14zm7.2-16.6h3.6c2.5 0 3.9-1.2 3.9-3.1s-1.4-3-3.9-3h-3.6v6.1zm0 11.4h4.2c2.8 0 4.4-1.3 4.4-3.4s-1.6-3.4-4.4-3.4h-4.2v6.8z"
          fill="#F5F7FA"
        />
        <path d="M38.2 46V18h6.3l5.4 16.4L55.3 18H61v28h-5.6V29.2L50.2 46h-4.1l-5.2-16.6V46h-5.7z" fill="#D7FF3F" />
        <path d="M10 52c10-7 22-8 34-4" fill="none" stroke="#58E3FF" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
      {!compact && (
        <span className="brand-wordmark">
          <strong>BINBAZ MOTION</strong>
          <em>AI Video Studio</em>
        </span>
      )}
    </span>
  );
}
