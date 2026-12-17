import { useEffect, useRef, useState } from 'react';
import { skillCategories } from '../data/skillsData';
import { SkillCategoryCard } from './SkillCategoryCard';
import { SectionAmbient, SectionHeading } from './SectionDecor';

/**
 * Vertically stacked Skills section featuring six categorized technology cards
 * aligned in a single sequence with one-time scroll-triggered angled fade-in reveals.
 */
export function SkillsSection() {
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
    <section className="support-section section-shell skills-section has-ambient" id="skills">
      <SectionAmbient variant="a" />
      <div
        ref={headerRef}
        className={`skills-reveal ${headerVisible ? 'is-visible' : ''}`}
      >
        <SectionHeading
          lead="Explore"
          accent="Skills"
          subtitle="Tools I use to turn ideas into useful products."
        />
      </div>
      <div className="skills-stack">
        {skillCategories.map((category, index) => (
          <SkillCategoryCard key={category.id} category={category} index={index} />
        ))}
      </div>
    </section>
  );
}
