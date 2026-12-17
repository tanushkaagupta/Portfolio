import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { MotionConfig } from 'framer-motion';
import {
  ArrowUpRight,
  BrainCircuit,
  Building2,
  Check,
  Code2,
  Copy,
  Database,
  Download,
  ExternalLink,
  Github,
  GraduationCap,
  Laptop,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  Moon,
  PanelTop,
  Send,
  Sparkles,
  Sun,
  Target,
  X,
  Zap,
} from 'lucide-react';
import { SkillsSection } from './components/SkillsSection';
import { ExperienceSection } from './components/ExperienceSection';
import { ProjectsSection } from './components/ProjectsSection';
import { CertificatesSection } from './components/CertificatesSection';
import { CertificateModal } from './components/CertificateModal';
import { SectionAmbient, SectionHeading } from './components/SectionDecor';
import { certificationsData, type CertificationItem } from './data/certificatesData';
import { experienceData, type ExperienceEntry } from './data/experienceData';
import { type ProjectEntry } from './data/projectsData';

const portraitUrl = '/portrait.jpg';

const iconMap = {
  Code2,
  PanelTop,
  Zap,
  BrainCircuit,
  Database,
  Sparkles,
  Laptop,
};

type IconKey = keyof typeof iconMap;

interface ProfileData {
  name: string;
  tagline: string;
  subtitle: string;
  location: string;
  about_bio: string;
  availability_text: string;
  email: string;
  linkedin_url: string;
  github_url: string;
  institution: string;
  field_of_study: string;
  core_interests: string;
  professional_focus: string;
}

interface SkillItem {
  id: number;
  label: string;
  icon: IconKey;
}

interface ServiceItem {
  id: number;
  title: string;
  description: string;
  icon: IconKey;
}

interface ExperienceItem {
  id: number;
  organization: string;
  role: string;
  description: string;
  period?: string;
}

interface ProjectItem {
  id: number;
  title: string;
  kicker: string;
  summary: string;
  details: string;
  tags: string[];
  repo_url?: string;
  live_url?: string;
  likes: number;
}

interface AchievementItem {
  id: number;
  title: string;
  issuer: string;
  date_label: string;
  description: string;
}

interface CertificateItem {
  id: number;
  title: string;
  issuer: string;
  date_label: string;
  credential_url: string;
}

interface PortfolioData {
  profile: ProfileData;
  skills: SkillItem[];
  services: ServiceItem[];
  experiences: ExperienceItem[];
  projects: ProjectItem[];
  achievements: AchievementItem[];
  certificates: CertificateItem[];
}

const experiencePreviewItems: CertificationItem[] = experienceData.map((entry) => ({
  id: entry.id,
  title: entry.role,
  issuer: entry.organization,
  description: entry.description,
  imageUrl: entry.certificateImageUrl,
}));

const navItems = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Services', href: '#services' },
  { label: 'Experience', href: '#experience' },
  { label: 'Projects', href: '#projects' },
  { label: 'Certificates', href: '#certificates' },
  { label: 'Contact', href: '#contact' },
];

const defaultPortfolio: PortfolioData = {
  profile: {
    name: 'Tanushka Gupta',
    tagline: 'AI Engineer | Full Stack Developer',
    subtitle: 'AI Research & Development | B.Tech IT Student at SATI | Generative AI · Python · Azure · AI Agents',
    location: 'Vidisha, India',
    about_bio:
      'An aspiring AI Engineer and Full Stack Developer with hands-on experience in developing AI-driven solutions and web applications. Proficient in Python, React, FastAPI, SQL, and modern AI technologies, with practical exposure to AI research and development through internships and projects. Focused on building scalable, user-centric applications, solving real-world problems, and continuously exploring emerging technologies.',
    availability_text: 'Available to Work',
    email: 'guptatanushkaa@gmail.com',
    linkedin_url: 'https://www.linkedin.com/in/tanushkaa-gupta',
    github_url: 'https://github.com/tanushkaagupta',
    institution: 'Samrat Ashok Technological Institute (SATI)',
    field_of_study: 'Information Technology',
    core_interests: 'Artificial Intelligence & Software Development',
    professional_focus: 'AI Engineering & Full Stack Development',
  },
  skills: [
    { id: 1, label: 'Python', icon: 'Code2' },
    { id: 2, label: 'React', icon: 'PanelTop' },
    { id: 3, label: 'FastAPI', icon: 'Zap' },
    { id: 4, label: 'Generative AI', icon: 'BrainCircuit' },
    { id: 5, label: 'Azure', icon: 'Database' },
    { id: 6, label: 'AI Agents', icon: 'Sparkles' },
  ],
  services: [
    { id: 1, title: 'Web Development', description: 'Building modern and functional web applications.', icon: 'Code2' },
    { id: 2, title: 'Frontend Development', description: 'Creating responsive and interactive user interfaces.', icon: 'PanelTop' },
    {
      id: 3,
      title: 'Full Stack Development',
      description: 'Building end-to-end applications across frontend interfaces, APIs and databases.',
      icon: 'Database',
    },
    { id: 4, title: 'Responsive UI & Web Design', description: 'Designing clean, user-friendly and responsive interfaces.', icon: 'Laptop' },
    {
      id: 5,
      title: 'AI & Generative AI Solutions',
      description: 'Exploring and developing AI-powered applications and intelligent solutions.',
      icon: 'BrainCircuit',
    },
    { id: 6, title: 'AI Automation', description: 'Building automation workflows and AI-driven processes.', icon: 'Zap' },
  ],
  experiences: [
    {
      id: 1,
      organization: 'FinXsystems',
      role: 'AI R&D Intern',
      description: 'Worked on AI research and development, automation, AI agents, workflow solutions and document-processing projects.',
    },
    {
      id: 2,
      organization: 'InAmigos Foundation',
      role: 'AIML Intern',
      description: 'Worked on AI/ML-related activities involving AI tools, problem-solving challenges and AI for social impact.',
    },
  ],
  projects: [
    {
      id: 1,
      title: 'Student Management System',
      kicker: 'Featured Project',
      summary:
        'A full-stack student management application designed to manage student records with CRUD operations, REST API integration and data validation.',
      details:
        'Built with a React + TypeScript frontend and FastAPI + SQLite backend featuring structured student record management, schema-level input validation, search/filtering, and clean RESTful endpoints.',
      tags: ['React', 'TypeScript', 'FastAPI', 'SQLite'],
      repo_url: 'https://github.com',
      live_url: '',
      likes: 0,
    },
  ],
  achievements: [],
  certificates: [],
};

function resolveIcon(name: string) {
  return iconMap[name as IconKey] || Sparkles;
}

function App() {
  const [isLight, setIsLight] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [portfolio, setPortfolio] = useState<PortfolioData>(defaultPortfolio);
  const [certificatePreview, setCertificatePreview] = useState<{
    item: CertificationItem;
    collection: CertificationItem[];
  } | null>(null);

  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [formFeedback, setFormFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [resumeMenuOpen, setResumeMenuOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<'email' | 'linkedin' | 'github' | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const cursorGlowRef = useRef<HTMLDivElement>(null);
  const cursorRingRef = useRef<HTMLDivElement>(null);
  const cursorDotRef = useRef<HTMLDivElement>(null);
  const heroVisualRef = useRef<HTMLDivElement>(null);
  const resumeMenuRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem('tg-theme');
    if (savedTheme === 'light') setIsLight(true);

    let cancelled = false;
    fetch('/api/portfolio')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data && data.profile) {
          setPortfolio({
            profile: data.profile,
            skills: Array.isArray(data.skills) && data.skills.length ? data.skills : defaultPortfolio.skills,
            services: Array.isArray(data.services) && data.services.length ? data.services : defaultPortfolio.services,
            experiences: Array.isArray(data.experiences) && data.experiences.length ? data.experiences : defaultPortfolio.experiences,
            projects: Array.isArray(data.projects) && data.projects.length ? data.projects : defaultPortfolio.projects,
            achievements: Array.isArray(data.achievements) ? data.achievements : [],
            certificates: Array.isArray(data.certificates) ? data.certificates : [],
          });
        }
      })
      .catch(() => {
        // Keep seeded fallback data when offline
      });

    if (!window.sessionStorage.getItem('tg-visit-logged')) {
      window.sessionStorage.setItem('tg-visit-logged', '1');
      fetch('/api/stats/visit', { method: 'POST' }).catch(() => {});
    }

    const sections = navItems
      .map((item) => document.querySelector(item.href))
      .filter((section): section is Element => section !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActiveSection(visible.target.id);
      },
      { rootMargin: '-25% 0px -65% 0px', threshold: [0.1, 0.35, 0.7] },
    );

    sections.forEach((section) => observer.observe(section));

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, []);

  // Re-observe reveal elements across all sections (side slide + slow timeline fade)
  useEffect(() => {
    const revealElements = Array.from(
      document.querySelectorAll('.reveal-left, .reveal-right, .reveal-fade, .timeline-fade'),
    );
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && (entry.intersectionRatio >= 0.1 || entry.boundingClientRect.height > window.innerHeight * 0.85)) {
            entry.target.classList.add('is-visible');
          } else if (!entry.isIntersecting) {
            entry.target.classList.remove('is-visible');
          }
        });
      },
      { rootMargin: '0px', threshold: [0, 0.1] },
    );

    revealElements.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
        requestAnimationFrame(() => el.classList.add('is-visible'));
      }
      revealObserver.observe(el);
    });

    return () => revealObserver.disconnect();
  }, [portfolio]);

  // Scroll progress bar & sticky header state
  useEffect(() => {
    let rafId = 0;

    const updateScroll = () => {
      rafId = 0;
      const scrollTop = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;
      rootRef.current?.style.setProperty('--scroll-progress', progress.toFixed(4));
      setIsScrolled(scrollTop > 28);
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateScroll);
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Close mobile navigation menu on outside click, Escape, or resize to desktop
  useEffect(() => {
    if (!mobileOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (headerRef.current && event.target instanceof Node && !headerRef.current.contains(event.target)) {
        setMobileOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 960) setMobileOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [mobileOpen]);

  // Close resume options menu on outside click or Escape
  useEffect(() => {
    if (!resumeMenuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (resumeMenuRef.current && event.target instanceof Node && !resumeMenuRef.current.contains(event.target)) {
        setResumeMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setResumeMenuOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [resumeMenuOpen]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Interactive cursor spotlight, magnetic ring, card surface glow, 3D tilt, and hero parallax
  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let ringX = targetX;
    let ringY = targetY;
    let glowX = targetX;
    let glowY = targetY;
    let rafId = 0;
    let activeTiltCard: HTMLElement | null = null;

    const resetTilt = (card: HTMLElement | null) => {
      if (!card) return;
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    };

    const setCursorVisible = (visible: boolean) => {
      cursorRingRef.current?.classList.toggle('is-hidden', !visible);
      cursorDotRef.current?.classList.toggle('is-hidden', !visible);
      cursorGlowRef.current?.classList.toggle('is-hidden', !visible);
    };

    const handlePointerMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      setCursorVisible(true);

      if (cursorDotRef.current) {
        cursorDotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      }

      const target = event.target instanceof Element ? event.target : null;
      const interactive = target?.closest('a, button, input, textarea, .glass-card, .skill-chip, .do-card');
      cursorRingRef.current?.classList.toggle('is-hovering', Boolean(interactive));

      // Surface spotlight coordinates for cards & chips
      const card = target?.closest('.glass-card, .skill-chip, .do-card') as HTMLElement | null;
      if (card) {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
        card.style.setProperty('--my', `${event.clientY - rect.top}px`);
      }

      // Subtle 3D tilt on tilt-card surfaces
      const tiltCard = target?.closest('.tilt-card') as HTMLElement | null;
      if (activeTiltCard && activeTiltCard !== tiltCard) {
        resetTilt(activeTiltCard);
      }
      activeTiltCard = tiltCard;
      if (tiltCard) {
        const rect = tiltCard.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const px = (event.clientX - rect.left) / rect.width - 0.5;
          const py = (event.clientY - rect.top) / rect.height - 0.5;
          tiltCard.style.setProperty('--rx', `${(-py * 4.5).toFixed(2)}deg`);
          tiltCard.style.setProperty('--ry', `${(px * 4.5).toFixed(2)}deg`);
        }
      }

      // Hero visual subtle parallax
      const visual = heroVisualRef.current;
      if (visual) {
        const rect = visual.getBoundingClientRect();
        const inHero = event.clientY < window.innerHeight * 1.1;
        if (inHero && rect.width > 0) {
          const nx = Math.max(-1, Math.min(1, ((event.clientX - (rect.left + rect.width / 2)) / rect.width) * 2));
          const ny = Math.max(-1, Math.min(1, ((event.clientY - (rect.top + rect.height / 2)) / rect.height) * 2));
          visual.style.setProperty('--px', nx.toFixed(3));
          visual.style.setProperty('--py', ny.toFixed(3));
        } else {
          visual.style.setProperty('--px', '0');
          visual.style.setProperty('--py', '0');
        }
      }
    };

    const handlePointerDown = () => cursorRingRef.current?.classList.add('is-active');
    const handlePointerUp = () => cursorRingRef.current?.classList.remove('is-active');
    const handleMouseLeave = () => {
      setCursorVisible(false);
      resetTilt(activeTiltCard);
      activeTiltCard = null;
    };

    const animate = () => {
      ringX += (targetX - ringX) * 0.18;
      ringY += (targetY - ringY) * 0.18;
      glowX += (targetX - glowX) * 0.09;
      glowY += (targetY - glowY) * 0.09;

      if (cursorRingRef.current) {
        cursorRingRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      if (cursorGlowRef.current) {
        cursorGlowRef.current.style.transform = `translate3d(${glowX}px, ${glowY}px, 0)`;
      }
      rafId = window.requestAnimationFrame(animate);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  const toggleTheme = () => {
    setIsLight((current) => {
      const next = !current;
      window.localStorage.setItem('tg-theme', next ? 'light' : 'dark');
      return next;
    });
  };

  const handleContactSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setFormFeedback(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setFormFeedback({ type: 'error', text: data.error || 'Could not send your message. Please try again.' });
        return;
      }
      setFormFeedback({ type: 'success', text: data.message || 'Message sent successfully!' });
      setContactForm({ name: '', email: '', subject: '', message: '' });
    } catch {
      setFormFeedback({ type: 'error', text: 'Unable to reach the server. Please verify the backend is running.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async (key: 'email' | 'linkedin' | 'github', value: string) => {
    let copied = false;
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(value);
        copied = true;
      } catch {
        copied = false;
      }
    }
    if (!copied) {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      }
      document.body.removeChild(textarea);
    }
    if (copied) {
      setCopiedKey(key);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  const { profile, services } = portfolio;

  const handleSelectExperienceCertificate = (entry: ExperienceEntry) => {
    const matched = experiencePreviewItems.find((item) => item.id === entry.id);
    if (matched) {
      setCertificatePreview({ item: matched, collection: experiencePreviewItems });
    }
  };

  const handlePreviewProjectImage = (project: ProjectEntry) => {
    if (!project.imageUrl) return;
    const previewItem: CertificationItem = {
      id: project.id,
      title: project.title,
      issuer: project.kicker,
      description: project.description,
      imageUrl: project.imageUrl,
    };
    setCertificatePreview({ item: previewItem, collection: [previewItem] });
  };
  const nameParts = profile.name.trim().split(/\s+/);
  const firstName = nameParts[0] || 'Tanushka';
  const lastName = nameParts.slice(1).join(' ') || 'Gupta';

  return (
    <MotionConfig reducedMotion="user">
      <div ref={rootRef} className={isLight ? 'portfolio light' : 'portfolio'}>
      <div className="scroll-progress" aria-hidden="true" />
      <div ref={cursorGlowRef} className="cursor-glow is-hidden" aria-hidden="true" />
      <div ref={cursorRingRef} className="cursor-ring is-hidden" aria-hidden="true" />
      <div ref={cursorDotRef} className="cursor-dot is-hidden" aria-hidden="true" />

      <header ref={headerRef} className={isScrolled ? 'site-header scrolled' : 'site-header'}>
        <a className="brand" href="#home" aria-label={`${profile.name} home`}>TG<span>.</span></a>
        <nav className={mobileOpen ? 'desktop-nav open' : 'desktop-nav'} aria-label="Primary navigation">
          {navItems.map((item) => (
            <a
              className={activeSection === item.href.slice(1) ? 'nav-link active' : 'nav-link'}
              href={item.href}
              key={item.label}
              onClick={() => setMobileOpen(false)}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <div className="theme-toggle" role="group" aria-label="Theme selection">
            <button className={!isLight ? 'theme-button selected' : 'theme-button'} onClick={() => !isLight || toggleTheme()} aria-label="Dark theme">
              <Moon size={17} />
            </button>
            <button className={isLight ? 'theme-button selected' : 'theme-button'} onClick={() => isLight || toggleTheme()} aria-label="Light theme">
              <Sun size={17} />
            </button>
          </div>
          <button className="menu-button" onClick={() => setMobileOpen((open) => !open)} aria-label={mobileOpen ? 'Close menu' : 'Open menu'}>
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      <main>
        <section className="hero section-shell" id="home">
          <div className="hero-stars" aria-hidden="true">
            <span className="star star-one" /><span className="star star-two" /><span className="star star-three" />
            <span className="orb orb-one" /><span className="orb orb-two" /><span className="orb orb-three" />
          </div>
          <div className="hero-copy reveal-left">
            <div className="availability"><span className="status-dot" />{profile.availability_text}<span className="availability-plus">+</span></div>
            <div className="wave-line"><span /> <span className="wave">⌁</span></div>
            <h1>{firstName} <span>{lastName}</span></h1>
            <h2>AI Engineer <b>|</b> Full Stack Developer</h2>
            <div className="short-rule" />
            <p className="hero-description">AI Research &amp; Development <b>|</b> B.Tech IT Student at SATI <b className="hero-sep">|</b><br className="desktop-br" />Generative AI <span>·</span> Python <span>·</span> Azure <span>·</span> AI Agents</p>
            <div className="hero-buttons">
              <div className="resume-menu-wrap" ref={resumeMenuRef}>
                <button
                  type="button"
                  className="button primary"
                  aria-expanded={resumeMenuOpen}
                  aria-haspopup="menu"
                  onClick={() => setResumeMenuOpen((open) => !open)}
                >
                  <Download size={18} />Download CV <ArrowUpRight size={17} />
                </button>
                {resumeMenuOpen && (
                  <div className="resume-dropdown" role="menu">
                    <a
                      className="resume-option"
                      role="menuitem"
                      href="/Tanushka_Gupta_Resume.pdf"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setResumeMenuOpen(false)}
                    >
                      <ExternalLink size={16} />View Resume
                    </a>
                    <a
                      className="resume-option"
                      role="menuitem"
                      href="/Tanushka_Gupta_Resume.pdf"
                      download="Tanushka_Gupta_Resume.pdf"
                      onClick={() => setResumeMenuOpen(false)}
                    >
                      <Download size={16} />Download Resume
                    </a>
                  </div>
                )}
              </div>
              <a className="button outline" href="#contact">Let's Talk <ArrowUpRight size={17} /></a>
            </div>
            <div className="hero-meta">
              <a className="social-circle" href={profile.linkedin_url} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={22} /></a>
              <a className="social-circle" href={profile.github_url} target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={22} /></a>
              <span className="meta-divider" />
              <span className="location"><MapPin size={22} />{profile.location}</span>
            </div>
          </div>

          <div ref={heroVisualRef} className="hero-visual reveal-right" aria-label="Portrait illustration">
            <div className="visual-aura" />
            <div className="portrait-ring outer-ring" />
            <div className="portrait-ring inner-ring" />
            <div className="portrait-wrap"><img src={portraitUrl} alt={`Portrait of ${profile.name}`} /></div>
            <div className="code-tile tile-code"><Code2 size={30} /></div>
            <div className="code-tile tile-ai">AI</div>
            <div className="mini-laptop"><Laptop size={36} /></div>
            <div className="atom"><span /><span /><span /></div>
            <span className="bubble bubble-one" /><span className="bubble bubble-two" /><span className="bubble bubble-three" />
          </div>
        </section>

        <section className="about section-shell" id="about">
          <div className="about-grid">
            <article className="academic-card glass-card tilt-card reveal-left">
              <div className="card-title"><GraduationCap size={43} /><h3>Academic Profile</h3></div>
              <div className="card-rule" />
              <AcademicItem icon={Building2} label="Institution">Samrat Ashok Technological<br />Institute (SATI)</AcademicItem>
              <AcademicItem icon={Laptop} label="Field of Study">{profile.field_of_study}</AcademicItem>
              <AcademicItem icon={Sparkles} label="Core Interests">Artificial Intelligence &amp;<br />Software Development</AcademicItem>
              <AcademicItem icon={Target} label="Professional Focus">AI Engineering &amp;<br />Full Stack Development</AcademicItem>
              <div className="card-orbit" aria-hidden="true" />
            </article>

            <div className="about-content reveal-right">
              <div className="section-heading"><h2>About <span>Me</span></h2><div className="scribble">⌁</div></div>
              <div className="about-copy-row">
                <p>An aspiring <em>AI Engineer</em> and <em>Full Stack Developer</em> with hands-on experience in developing AI-driven solutions and web applications. Proficient in Python, React, FastAPI, SQL, and modern AI technologies, with practical exposure to AI research and development through internships and projects. Focused on building scalable, user-centric applications, solving real-world problems, and continuously exploring emerging technologies.</p>
                <div className="about-laptop"><div className="laptop-screen"><Code2 size={52} /></div><div className="laptop-base" /></div>
              </div>
              <div className="pill-heading what-i-do"><Code2 size={26} />What I Do</div>
              <div className="do-grid">
                <DoCard icon={Code2} className="reveal-left" delay={0} text={<>Develop<br />Web Applications</>} />
                <DoCard icon={BrainCircuit} className="reveal-right" delay={70} text={<>Build AI-Powered<br />Solutions</>} />
                <DoCard icon={Database} className="reveal-left" delay={140} text={<>Work with<br />Modern Tech</>} />
                <DoCard icon={Zap} className="reveal-right" delay={210} text={<>Explore AI<br />Innovations</>} />
              </div>
            </div>
          </div>
        </section>

        <SkillsSection />

        <section className="support-section section-shell has-ambient" id="services">
          <SectionAmbient variant="b" />
          <div className="reveal-left">
            <SectionHeading
              lead="Explore"
              accent="Services"
              subtitle="Focused support for thoughtful digital experiences and AI products."
            />
          </div>
          <div className="services-grid">
            {services.map(({ id, title, description, icon }, index) => {
              const Icon = resolveIcon(icon);
              return (
                <article
                  className={index % 2 === 0 ? 'service-card glass-card tilt-card reveal-left' : 'service-card glass-card tilt-card reveal-right'}
                  style={{ animationDelay: `${(index % 3) * 80}ms` }}
                  key={id || title}
                >
                  <div className="service-icon"><Icon size={25} /></div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <ArrowUpRight size={19} />
                </article>
              );
            })}
          </div>
        </section>

        <ExperienceSection onSelectCertificate={handleSelectExperienceCertificate} />

        <ProjectsSection onPreviewImage={handlePreviewProjectImage} />

        <CertificatesSection
          onSelectCertificate={(certificate) =>
            setCertificatePreview({ item: certificate, collection: certificationsData })
          }
        />

        <section className="contact-section section-shell has-ambient" id="contact">
          <SectionAmbient variant="b" />
          <div className="reveal-left">
            <SectionHeading
              lead="Let's"
              accent="Connect"
              subtitle="Have an opportunity, project idea or collaboration in mind? I’d love to connect and discuss how we can build something meaningful together."
            />
          </div>
          <div className="contact-grid">
            <div className="contact-links glass-card reveal-left">
              <div className="contact-link-row">
                <a href={`mailto:${profile.email}`}><Mail size={21} /><span>Email<br /><b>{profile.email}</b></span><ArrowUpRight size={17} /></a>
                <button
                  type="button"
                  className={copiedKey === 'email' ? 'copy-btn is-copied' : 'copy-btn'}
                  aria-label="Copy Email Address"
                  onClick={() => handleCopy('email', profile.email)}
                >
                  {copiedKey === 'email' ? <><Check size={15} /><span>Copied!</span></> : <Copy size={16} />}
                </button>
              </div>
              <div className="contact-link-row">
                <a href={profile.linkedin_url} target="_blank" rel="noreferrer"><Linkedin size={21} /><span>LinkedIn<br /><b>{profile.linkedin_url}</b></span><ExternalLink size={17} /></a>
                <button
                  type="button"
                  className={copiedKey === 'linkedin' ? 'copy-btn is-copied' : 'copy-btn'}
                  aria-label="Copy LinkedIn URL"
                  onClick={() => handleCopy('linkedin', profile.linkedin_url)}
                >
                  {copiedKey === 'linkedin' ? <><Check size={15} /><span>Copied!</span></> : <Copy size={16} />}
                </button>
              </div>
              <div className="contact-link-row">
                <a href={profile.github_url} target="_blank" rel="noreferrer"><Github size={21} /><span>GitHub<br /><b>{profile.github_url}</b></span><ExternalLink size={17} /></a>
                <button
                  type="button"
                  className={copiedKey === 'github' ? 'copy-btn is-copied' : 'copy-btn'}
                  aria-label="Copy GitHub URL"
                  onClick={() => handleCopy('github', profile.github_url)}
                >
                  {copiedKey === 'github' ? <><Check size={15} /><span>Copied!</span></> : <Copy size={16} />}
                </button>
              </div>
            </div>
            <form className="contact-form glass-card reveal-right" onSubmit={handleContactSubmit}>
              <div className="form-row">
                <input
                  required
                  placeholder="Full Name"
                  aria-label="Full Name"
                  value={contactForm.name}
                  onChange={(e) => setContactForm((prev) => ({ ...prev, name: e.target.value }))}
                />
                <input
                  required
                  type="email"
                  placeholder="Email Address"
                  aria-label="Email Address"
                  value={contactForm.email}
                  onChange={(e) => setContactForm((prev) => ({ ...prev, email: e.target.value }))}
                />
              </div>
              <input
                required
                placeholder="Subject"
                aria-label="Subject"
                value={contactForm.subject}
                onChange={(e) => setContactForm((prev) => ({ ...prev, subject: e.target.value }))}
              />
              <textarea
                required
                placeholder="Message"
                aria-label="Message"
                rows={5}
                value={contactForm.message}
                onChange={(e) => setContactForm((prev) => ({ ...prev, message: e.target.value }))}
              />
              <button className="button primary" type="submit" disabled={submitting}>
                <Send size={17} />{submitting ? 'Sending...' : 'Send Message'}
              </button>
              {formFeedback && (
                <p className={formFeedback.type === 'success' ? 'form-message success' : 'form-message'}>
                  {formFeedback.text}
                </p>
              )}
            </form>
          </div>
        </section>
      </main>

      <CertificateModal
        certificate={certificatePreview?.item ?? null}
        certificates={certificatePreview?.collection ?? []}
        onClose={() => setCertificatePreview(null)}
        onSelect={(item) =>
          setCertificatePreview((prev) => (prev ? { ...prev, item } : null))
        }
      />

      <footer className="footer">
        <div className="reveal-left"><a className="brand" href="#home">TG<span>.</span></a><p>{profile.name} · {profile.tagline}</p></div>
        <a className="back-top" href="#home" aria-label="Back to top"><ArrowUpRight size={18} /></a>
        <p className="copyright reveal-right">© 2026 {profile.name}</p>
      </footer>
    </div>
    </MotionConfig>
  );
}

function AcademicItem({ icon: Icon, label, children }: { icon: typeof Building2; label: string; children: ReactNode }) {
  return <div className="academic-item"><div className="academic-icon"><Icon size={22} /></div><div><span>{label}</span><p>{children}</p></div></div>;
}

function DoCard({ icon: Icon, text, className = '', delay = 0 }: { icon: typeof Code2; text: ReactNode; className?: string; delay?: number }) {
  return <div className={`do-card tilt-card ${className}`.trim()} style={{ animationDelay: `${delay}ms` }}><Icon size={29} /><p>{text}</p></div>;
}

export default App;
