import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowUpRight, Code2, ExternalLink, Github, Maximize2, ShieldCheck } from 'lucide-react';
import { projectsData, type ProjectEntry } from '../data/projectsData';
import { SectionAmbient, SectionHeading } from './SectionDecor';

interface ProjectsSectionProps {
  onPreviewImage?: (project: ProjectEntry) => void;
}

interface ProjectCardProps {
  project: ProjectEntry;
  index: number;
  onPreviewImage?: (project: ProjectEntry) => void;
}

function ProjectCardItem({ project, index, onPreviewImage }: ProjectCardProps) {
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

  const revealStyle = {
    '--proj-delay': isVisible ? `${index * 130}ms` : '0ms',
  } as CSSProperties;

  const isComplaintProject = project.id === 'smart-complaint-management-system';

  return (
    <div
      ref={cardRef}
      className={`project-reveal ${isVisible ? 'is-visible' : ''}`}
      style={revealStyle}
    >
      <article className="project-card glass-card tilt-card">
        {project.imageUrl ? (
          <button
            type="button"
            className="project-art project-image-btn"
            onClick={() => onPreviewImage?.(project)}
            aria-label={`Preview ${project.title} screenshot`}
          >
            <div className="project-screenshot-frame">
              <img
                src={project.imageUrl}
                alt={`${project.title} application interface screenshot`}
                loading="lazy"
              />
            </div>
            <span className="cert-zoom-badge" aria-hidden="true">
              <Maximize2 size={14} />
              <span>Preview</span>
            </span>
          </button>
        ) : (
          <div className="project-art">
            {isComplaintProject ? <ShieldCheck size={62} /> : <Code2 size={62} />}
            <span>{isComplaintProject ? 'SMART COMPLAINT MANAGEMENT' : 'BUILDING IN PUBLIC'}</span>
          </div>
        )}

        <div className="project-copy">
          <span className="timeline-kicker">{project.kicker}</span>
          <h3>{project.title}</h3>
          <p>{project.description}</p>
          <div className="tags">
            {project.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
          {(project.repoUrl || project.liveUrl) && (
            <div className="project-actions">
              {project.repoUrl && (
                <a
                  className="text-link project-link-anchor"
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Github size={16} />
                  <span>View on GitHub</span>
                  <ArrowUpRight size={16} />
                </a>
              )}
              {project.liveUrl && (
                <a
                  className="text-link project-link-anchor"
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink size={16} />
                  <span>Live Demo</span>
                  <ArrowUpRight size={16} />
                </a>
              )}
            </div>
          )}
        </div>
      </article>
    </div>
  );
}

/**
 * Projects section featuring Smart Complaint Management System and Student Management System
 * with scroll-triggered staggered reveals, technology tags, and direct GitHub links.
 */
export function ProjectsSection({ onPreviewImage }: ProjectsSectionProps) {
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
    <section className="support-section section-shell has-ambient" id="projects">
      <SectionAmbient variant="b" />
      <div
        ref={headerRef}
        className={`proj-header-reveal ${headerVisible ? 'is-visible' : ''}`}
      >
        <SectionHeading
          lead="Explore"
          accent="Projects"
          subtitle="A growing collection of practical applications and intelligent experiments."
        />
      </div>

      <div className="projects-stack">
        {projectsData.map((project, index) => (
          <ProjectCardItem
            key={project.id}
            project={project}
            index={index}
            onPreviewImage={onPreviewImage}
          />
        ))}
      </div>
    </section>
  );
}
