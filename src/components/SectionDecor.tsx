interface SectionHeadingProps {
  lead: string;
  accent: string;
  subtitle: string;
  className?: string;
}

/**
 * Unified section heading matching the About Me Space Grotesk typography,
 * gradient shimmer accent span, wave scribble, and Home glowing divider rule.
 */
export function SectionHeading({ lead, accent, subtitle, className = '' }: SectionHeadingProps) {
  return (
    <div className={`section-label section-heading-unified ${className}`.trim()}>
      <h2>
        {lead} <span>{accent}</span>
      </h2>
      <div className="section-heading-accents" aria-hidden="true">
        <div className="short-rule section-rule" />
        <div className="scribble section-scribble">⌁</div>
      </div>
      <p>{subtitle}</p>
    </div>
  );
}

/**
 * Subtle floating stars and glowing orb accents echoing the Home hero section.
 */
export function SectionAmbient({ variant = 'a' }: { variant?: 'a' | 'b' }) {
  return (
    <div className={`section-ambient variant-${variant}`} aria-hidden="true">
      <span className="star sec-star-one" />
      <span className="star sec-star-two" />
      <span className="orb sec-orb-one" />
      <span className="orb sec-orb-two" />
    </div>
  );
}
