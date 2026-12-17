import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { SkillCategory } from '../data/skillsData';

interface SkillCategoryCardProps {
  category: SkillCategory;
  index: number;
}

/**
 * Glassmorphism card displaying a skill category, aligned on one side in sequence
 * with a one-time scroll-triggered angled fade-in reveal via Intersection Observer.
 */
export function SkillCategoryCard({ category, index }: SkillCategoryCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const CategoryIcon = category.icon;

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
      { rootMargin: '0px 0px -30px 0px', threshold: 0.1 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const delayStyle = {
    transitionDelay: isVisible ? `${index * 85}ms` : '0ms',
  } as CSSProperties;

  return (
    <div
      ref={cardRef}
      className={`skill-card-slot skills-reveal ${isVisible ? 'is-visible' : ''}`}
      style={delayStyle}
    >
      <article className="skill-category-card glass-card tilt-card">
        <div className="skill-cat-header">
          <div className="skill-cat-icon" aria-hidden="true">
            <CategoryIcon size={24} />
          </div>
          <h3>{category.title}</h3>
        </div>

        <div className="skill-tech-grid">
          {category.technologies.map((tech) => {
            const TechIcon = tech.icon;
            const style = {
              '--tech-color': tech.color,
              '--tech-color-light': tech.lightColor || tech.color,
            } as CSSProperties;

            return (
              <div className="skill-tech-pill" key={tech.name} style={style}>
                <span className="skill-tech-icon" aria-hidden="true">
                  <TechIcon size={18} />
                </span>
                <span>{tech.name}</span>
              </div>
            );
          })}
        </div>
      </article>
    </div>
  );
}
