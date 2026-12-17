import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function resolveDbPath() {
  const configured = (process.env.PORTFOLIO_DB_PATH || '').trim();
  if (!configured) {
    return path.join(__dirname, 'portfolio.db');
  }
  if (configured === ':memory:') {
    return ':memory:';
  }
  return path.resolve(process.cwd(), configured);
}

let dbInstance;

export function getDb() {
  if (!dbInstance) {
    const dbPath = resolveDbPath();
    if (dbPath !== ':memory:') {
      fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    }
    dbInstance = new DatabaseSync(dbPath);
    dbInstance.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
    initSchema(dbInstance);
    seedIfEmpty(dbInstance);
  }
  return dbInstance;
}

function initSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      name TEXT NOT NULL,
      tagline TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      location TEXT NOT NULL,
      about_bio TEXT NOT NULL,
      availability_text TEXT NOT NULL,
      email TEXT NOT NULL,
      linkedin_url TEXT NOT NULL,
      github_url TEXT NOT NULL,
      institution TEXT NOT NULL,
      field_of_study TEXT NOT NULL,
      core_interests TEXT NOT NULL,
      professional_focus TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      label TEXT NOT NULL UNIQUE,
      icon TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      icon TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS experiences (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization TEXT NOT NULL,
      role TEXT NOT NULL,
      description TEXT NOT NULL,
      period TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      kicker TEXT NOT NULL DEFAULT 'Featured Project',
      summary TEXT NOT NULL,
      details TEXT NOT NULL,
      tags_json TEXT NOT NULL DEFAULT '[]',
      repo_url TEXT NOT NULL DEFAULT '',
      live_url TEXT NOT NULL DEFAULT '',
      likes INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS achievements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      issuer TEXT NOT NULL DEFAULT '',
      date_label TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS certificates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      issuer TEXT NOT NULL DEFAULT '',
      date_label TEXT NOT NULL DEFAULT '',
      credential_url TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'unread',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_stats (
      key TEXT PRIMARY KEY,
      value INTEGER NOT NULL DEFAULT 0
    );
  `);
}

function seedIfEmpty(db) {
  const existingProfile = db.prepare('SELECT id FROM profile WHERE id = 1').get();
  if (existingProfile) return;

  const now = new Date().toISOString();

  db.exec('BEGIN');
  try {
    db.prepare(`
      INSERT INTO profile (
        id, name, tagline, subtitle, location, about_bio, availability_text,
        email, linkedin_url, github_url, institution, field_of_study,
        core_interests, professional_focus, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      1,
      'Tanushka Gupta',
      'AI Engineer | Full Stack Developer',
      'AI Research & Development | B.Tech IT Student at SATI | Generative AI · Python · Azure · AI Agents',
      'Vidisha, India',
      'An aspiring AI Engineer and Full Stack Developer with hands-on experience in developing AI-driven solutions and web applications. Proficient in Python, React, FastAPI, SQL, and modern AI technologies, with practical exposure to AI research and development through internships and projects. Focused on building scalable, user-centric applications, solving real-world problems, and continuously exploring emerging technologies.',
      'Available to Work',
      'guptatanushkaa@gmail.com',
      'https://www.linkedin.com/in/tanushkaa-gupta',
      'https://github.com/tanushkaagupta',
      'Samrat Ashok Technological Institute (SATI)',
      'Information Technology',
      'Artificial Intelligence & Software Development',
      'AI Engineering & Full Stack Development',
      now,
    );

    const insertSkill = db.prepare('INSERT INTO skills (label, icon, sort_order) VALUES (?, ?, ?)');
    [
      ['Python', 'Code2', 1],
      ['React', 'PanelTop', 2],
      ['FastAPI', 'Zap', 3],
      ['Generative AI', 'BrainCircuit', 4],
      ['Azure', 'Database', 5],
      ['AI Agents', 'Sparkles', 6],
    ].forEach((row) => insertSkill.run(...row));

    const insertService = db.prepare('INSERT INTO services (title, description, icon, sort_order) VALUES (?, ?, ?, ?)');
    [
      ['Web Development', 'Building modern and functional web applications.', 'Code2', 1],
      ['Frontend Development', 'Creating responsive and interactive user interfaces.', 'PanelTop', 2],
      ['Full Stack Development', 'Building end-to-end applications across frontend interfaces, APIs and databases.', 'Database', 3],
      ['Responsive UI & Web Design', 'Designing clean, user-friendly and responsive interfaces.', 'Laptop', 4],
      ['AI & Generative AI Solutions', 'Exploring and developing AI-powered applications and intelligent solutions.', 'BrainCircuit', 5],
      ['AI Automation', 'Building automation workflows and AI-driven processes.', 'Zap', 6],
    ].forEach((row) => insertService.run(...row));

    const insertExperience = db.prepare(
      'INSERT INTO experiences (organization, role, description, period, sort_order) VALUES (?, ?, ?, ?, ?)',
    );
    [
      [
        'FinXsystems',
        'AI R&D Intern',
        'Worked on AI research and development, automation, AI agents, workflow solutions and document-processing projects.',
        'Internship',
        1,
      ],
      [
        'InAmigos Foundation',
        'AIML Intern',
        'Worked on AI/ML-related activities involving AI tools, problem-solving challenges and AI for social impact.',
        'Internship',
        2,
      ],
    ].forEach((row) => insertExperience.run(...row));

    db.prepare(`
      INSERT INTO projects (title, kicker, summary, details, tags_json, repo_url, live_url, likes, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'Student Management System',
      'Featured Project',
      'A full-stack student management application designed to manage student records with CRUD operations, REST API integration and data validation.',
      'Built with a React + TypeScript frontend and FastAPI + SQLite backend featuring structured student record management, schema-level input validation, search/filtering, and clean RESTful endpoints.',
      JSON.stringify(['React', 'TypeScript', 'FastAPI', 'SQLite']),
      'https://github.com',
      '',
      0,
      1,
    );

    const insertStat = db.prepare('INSERT OR IGNORE INTO site_stats (key, value) VALUES (?, ?)');
    insertStat.run('visits', 0);
    insertStat.run('cv_downloads', 0);

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function getPortfolioSnapshot(db = getDb()) {
  const profile = db.prepare('SELECT * FROM profile WHERE id = 1').get();
  const skills = db.prepare('SELECT id, label, icon, sort_order FROM skills ORDER BY sort_order ASC, id ASC').all();
  const services = db
    .prepare('SELECT id, title, description, icon, sort_order FROM services ORDER BY sort_order ASC, id ASC')
    .all();
  const experiences = db
    .prepare('SELECT id, organization, role, description, period, sort_order FROM experiences ORDER BY sort_order ASC, id ASC')
    .all();
  const projects = db
    .prepare('SELECT id, title, kicker, summary, details, tags_json, repo_url, live_url, likes, sort_order FROM projects ORDER BY sort_order ASC, id ASC')
    .all()
    .map((p) => ({
      ...p,
      tags: safeParseTags(p.tags_json),
    }));
  const achievements = db
    .prepare('SELECT id, title, issuer, date_label, description, sort_order FROM achievements ORDER BY sort_order ASC, id ASC')
    .all();
  const certificates = db
    .prepare('SELECT id, title, issuer, date_label, credential_url, sort_order FROM certificates ORDER BY sort_order ASC, id ASC')
    .all();

  const statsRows = db.prepare('SELECT key, value FROM site_stats').all();
  const stats = Object.fromEntries(statsRows.map((r) => [r.key, r.value]));

  return {
    profile,
    skills,
    services,
    experiences,
    projects,
    achievements,
    certificates,
    stats,
  };
}

function safeParseTags(raw) {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((t) => typeof t === 'string') : [];
  } catch {
    return [];
  }
}

export function incrementStat(key, db = getDb()) {
  db.prepare('INSERT INTO site_stats (key, value) VALUES (?, 1) ON CONFLICT(key) DO UPDATE SET value = value + 1').run(key);
  return db.prepare('SELECT value FROM site_stats WHERE key = ?').get(key)?.value ?? 0;
}
