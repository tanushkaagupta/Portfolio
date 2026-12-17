import { useEffect } from 'react';
import { Award, ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { CertificationItem } from '../data/certificatesData';

interface CertificateModalProps {
  certificate: CertificationItem | null;
  certificates: CertificationItem[];
  onClose: () => void;
  onSelect: (certificate: CertificationItem) => void;
}

/**
 * Accessible lightbox modal for inspecting a certificate at full scale
 * without cropping, with keyboard and next/previous navigation.
 */
export function CertificateModal({
  certificate,
  certificates,
  onClose,
  onSelect,
}: CertificateModalProps) {
  useEffect(() => {
    if (!certificate) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const currentIndex = certificates.findIndex((item) => item.id === certificate.id);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight' && currentIndex !== -1) {
        onSelect(certificates[(currentIndex + 1) % certificates.length]);
      } else if (event.key === 'ArrowLeft' && currentIndex !== -1) {
        onSelect(certificates[(currentIndex - 1 + certificates.length) % certificates.length]);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [certificate, certificates, onClose, onSelect]);

  if (!certificate) return null;

  const currentIndex = certificates.findIndex((item) => item.id === certificate.id);
  const hasMultiple = certificates.length > 1;
  const handlePrev = () => {
    if (!hasMultiple || currentIndex === -1) return;
    onSelect(certificates[(currentIndex - 1 + certificates.length) % certificates.length]);
  };
  const handleNext = () => {
    if (!hasMultiple || currentIndex === -1) return;
    onSelect(certificates[(currentIndex + 1) % certificates.length]);
  };

  return (
    <div
      className="modal-backdrop cert-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`${certificate.title} preview`}
      onClick={onClose}
    >
      <div className="cert-modal glass-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close"
          aria-label="Close preview"
          onClick={onClose}
        >
          <X size={20} />
        </button>

        <div className="cert-modal-stage">
          {hasMultiple && (
            <button
              type="button"
              className="cert-modal-nav prev"
              aria-label="Previous item"
              onClick={handlePrev}
            >
              <ChevronLeft size={22} />
            </button>
          )}

          <div className="cert-modal-image-wrap">
            <img
              src={certificate.imageUrl}
              alt={`${certificate.title} — ${certificate.issuer}`}
            />
          </div>

          {hasMultiple && (
            <button
              type="button"
              className="cert-modal-nav next"
              aria-label="Next item"
              onClick={handleNext}
            >
              <ChevronRight size={22} />
            </button>
          )}
        </div>

        <div className="cert-modal-meta">
          <div className="cert-modal-meta-top">
            <span className="cert-issuer">
              <Award size={14} aria-hidden="true" />
              <span>{certificate.issuer}</span>
            </span>
            {hasMultiple && (
              <span className="cert-modal-counter">
                {currentIndex + 1} / {certificates.length}
              </span>
            )}
          </div>
          <h3>{certificate.title}</h3>
          <p>{certificate.description}</p>
        </div>
      </div>
    </div>
  );
}
