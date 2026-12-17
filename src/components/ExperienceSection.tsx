import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Maximize2 } from 'lucide-react';
import { experienceData, type ExperienceEntry } from '../data/experienceData';
import { SectionAmbient, SectionHeading } from './SectionDecor';

interface ExperienceSectionProps {
  onSelectCertificate: (entry: ExperienceEntry) => void;
}

interface ExperienceCardProps {
  entry: ExperienceEntry;
  index: number;
  onSelectCertificate: (entry: ExperienceEntry) => void;
}

function ExperienceTimelineCard({ entry, index, onSelectCertificate }: ExperienceCardProps) {
  const itemRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const node = itemRef.current;
    if (!node) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -24px 0px', threshold: 0.1 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const revealStyle = {
    '--exp-delay': isVisible ? `${index * 140}ms` : '0ms',
  } as CSSProperties;

  return (
    <article
      ref={itemRef}
      className={`timeline-item exp-reveal ${isVisible ? 'is-visible' : ''}`}
      style={revealStyle}
    >
      <div className="timeline-dot" />
      <div className="timeline-card glass-card tilt-card exp-card">
        <div className="exp-card-content">
          <h3>{entry.organization}</h3>
          <h4>{entry.role}</h4>
          <p className="exp-description">{entry.description}</p>
          <p className="exp-key-skills">
            <strong>Key Skills:</strong> {entry.keySkills}
          </p>
        </div>

        <button
          type="button"
          className="exp-cert-btn"
          onClick={() => onSelectCertificate(entry)}
          aria-label={`Open larger preview of ${entry.organization} ${entry.role} certificate`}
        >
          <div className="exp-cert-frame">
            <img
              src={entry.certificateImageUrl}
              alt={`${entry.organization} — ${entry.role} completion certificate`}
              loading="lazy"
            />
          </div>
          <span className="cert-zoom-badge" aria-hidden="true">
            <Maximize2 size={13} />
            <span>Certificate</span>
          </span>
        </button>
      </div>
    </article>
  );
}

/**
 * Vertical timeline Experience section showcasing internship roles, exact
 * descriptions, key skills, and clickable internship completion certificates.
 */
export function ExperienceSection({ onSelectCertificate }: ExperienceSectionProps) {
  const headerRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const [headerVisible, setHeaderVisible] = useState(false);
  const [timelineVisible, setTimelineVisible] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      setHeaderVisible(true);
      setTimelineVisible(true);
      return;
    }

    const observers: IntersectionObserver[] = [];

    if (headerRef.current) {
      const headerObs = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            setHeaderVisible(true);
            headerObs.disconnect();
          }
        },
        { rootMargin: '0px 0px -30px 0px', threshold: 0.1 },
      );
      headerObs.observe(headerRef.current);
      observers.push(headerObs);
    }

    if (timelineRef.current) {
      const lineObs = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            setTimelineVisible(true);
            lineObs.disconnect();
          }
        },
        { rootMargin: '0px 0px -20px 0px', threshold: 0.05 },
      );
      lineObs.observe(timelineRef.current);
      observers.push(lineObs);
    }

    return () => observers.forEach((obs) => obs.disconnect());
  }, []);

  return (
    <section className="support-section section-shell has-ambient" id="experience">
      <SectionAmbient variant="a" />
      <div
        ref={headerRef}
        className={`exp-header-reveal ${headerVisible ? 'is-visible' : ''}`}
      >
        <SectionHeading
          lead="Explore"
          accent="Experience"
          subtitle="Hands-on learning through research, internships and real-world problem solving."
        />
      </div>

      <div
        ref={timelineRef}
        className={`timeline timeline-fade exp-timeline ${timelineVisible ? 'is-visible' : ''}`}
      >
        {experienceData.map((entry, index) => (
          <ExperienceTimelineCard
            key={entry.id}
            entry={entry}
            index={index}
            onSelectCertificate={onSelectCertificate}
          />
        ))}
      </div>
    </section>
  );
}
