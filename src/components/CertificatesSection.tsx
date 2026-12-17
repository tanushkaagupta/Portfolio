import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Award, Maximize2 } from 'lucide-react';
import { certificationsData, type CertificationItem } from '../data/certificatesData';
import { SectionAmbient, SectionHeading } from './SectionDecor';

interface CertificatesSectionProps {
  onSelectCertificate: (certificate: CertificationItem) => void;
}

interface CertificateCardProps {
  certificate: CertificationItem;
  index: number;
  onSelect: (certificate: CertificationItem) => void;
}

function CertificateCard({ certificate, index, onSelect }: CertificateCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const node = cardRef.current;
    if (!node) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -24px 0px', threshold: 0.1 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const staggerMs = (index % 3) * 100 + Math.floor(index / 3) * 120;
  const revealStyle = {
    '--cert-delay': isVisible ? `${staggerMs}ms` : '0ms',
  } as CSSProperties;

  return (
    <div
      ref={cardRef}
      className={`cert-reveal ${isVisible ? 'is-visible' : ''}`}
      style={revealStyle}
    >
      <article className="cert-card glass-card tilt-card">
        <button
          type="button"
          className="cert-image-btn"
          onClick={() => onSelect(certificate)}
          aria-label={`Open larger preview of ${certificate.title} certificate`}
        >
          <div className="cert-image-frame">
            <img
              src={certificate.imageUrl}
              alt={`${certificate.title} certificate issued by ${certificate.issuer}`}
              loading="lazy"
            />
          </div>
          <span className="cert-zoom-badge" aria-hidden="true">
            <Maximize2 size={14} />
            <span>Preview</span>
          </span>
        </button>

        <div className="cert-card-body">
          <span className="cert-issuer">
            <Award size={14} aria-hidden="true" />
            <span>{certificate.issuer}</span>
          </span>
          <h3>{certificate.title}</h3>
          <p>{certificate.description}</p>
        </div>
      </article>
    </div>
  );
}

/**
 * Responsive Certifications section displaying all verified certificates
 * with staggered scroll-triggered reveals and click-to-preview lightbox support.
 */
export function CertificatesSection({ onSelectCertificate }: CertificatesSectionProps) {
  const headerRef = useRef<HTMLDivElement>(null);
  const [headerVisible, setHeaderVisible] = useState(false);

  useEffect(() => {
    const node = headerRef.current;
    if (!node) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      setHeaderVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHeaderVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -30px 0px', threshold: 0.1 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="support-section section-shell certificates-section has-ambient" id="certificates">
      <SectionAmbient variant="a" />
      <div
        ref={headerRef}
        className={`cert-header-reveal ${headerVisible ? 'is-visible' : ''}`}
      >
        <SectionHeading
          lead="Explore"
          accent="Certifications"
          subtitle="Verified credentials and practical job simulations across Generative AI, AI agents, analytics, and front-end development."
        />
      </div>

      <div className="certificates-grid">
        {certificationsData.map((certificate, index) => (
          <CertificateCard
            key={certificate.id}
            certificate={certificate}
            index={index}
            onSelect={onSelectCertificate}
          />
        ))}
      </div>
    </section>
  );
}
