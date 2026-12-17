import type { IconType } from 'react-icons';
import { FaCss3Alt, FaJava } from 'react-icons/fa6';
import {
  SiDocker,
  SiExpress,
  SiFastapi,
  SiGit,
  SiGithub,
  SiHtml5,
  SiJavascript,
  SiJupyter,
  SiMysql,
  SiNodedotjs,
  SiPydantic,
  SiPython,
  SiReact,
  SiSqlalchemy,
  SiSqlite,
  SiTailwindcss,
  SiTypescript,
} from 'react-icons/si';
import { VscAzure, VscVscode } from 'react-icons/vsc';
import {
  BarChart3,
  Bot,
  BrainCircuit,
  Cloud,
  Code2,
  Cpu,
  Database,
  Globe,
  Layers,
  MessageSquare,
  Network,
  PanelTop,
  Server,
  Sparkles,
  Terminal,
  Workflow,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

export interface SkillTechItem {
  name: string;
  icon: IconType | LucideIcon;
  color: string;
  lightColor?: string;
}

export interface SkillCategory {
  id: string;
  title: string;
  icon: LucideIcon;
  technologies: SkillTechItem[];
}

export const skillCategories: SkillCategory[] = [
  {
    id: 'languages-databases',
    title: 'Languages & Databases',
    icon: Code2,
    technologies: [
      { name: 'Python', icon: SiPython, color: '#4B8BBE', lightColor: '#2563eb' },
      { name: 'Java', icon: FaJava, color: '#F89820', lightColor: '#c2410c' },
      { name: 'JavaScript', icon: SiJavascript, color: '#F7DF1E', lightColor: '#b45309' },
      { name: 'TypeScript', icon: SiTypescript, color: '#3178C6', lightColor: '#1d4ed8' },
      { name: 'SQL', icon: Database, color: '#c084fc', lightColor: '#7c3aed' },
      { name: 'MySQL', icon: SiMysql, color: '#60A5FA', lightColor: '#0369a1' },
      { name: 'SQLite', icon: SiSqlite, color: '#60A5FA', lightColor: '#0369a1' },
    ],
  },
  {
    id: 'frontend-development',
    title: 'Frontend Development',
    icon: PanelTop,
    technologies: [
      { name: 'React.js', icon: SiReact, color: '#61DAFB', lightColor: '#0284c7' },
      { name: 'HTML5', icon: SiHtml5, color: '#E34F26', lightColor: '#c2410c' },
      { name: 'CSS3', icon: FaCss3Alt, color: '#2965F1', lightColor: '#1d4ed8' },
      { name: 'Tailwind CSS', icon: SiTailwindcss, color: '#38BDF8', lightColor: '#0369a1' },
    ],
  },
  {
    id: 'backend-development',
    title: 'Backend Development',
    icon: Server,
    technologies: [
      { name: 'FastAPI', icon: SiFastapi, color: '#00C7B7', lightColor: '#0f766e' },
      { name: 'Node.js', icon: SiNodedotjs, color: '#5FA04E', lightColor: '#15803d' },
      { name: 'Express.js', icon: SiExpress, color: '#e2d4ff', lightColor: '#312e81' },
      { name: 'REST APIs', icon: Globe, color: '#c084fc', lightColor: '#7c3aed' },
      { name: 'CRUD Operations', icon: Layers, color: '#a78bfa', lightColor: '#6d28d9' },
      { name: 'SQLAlchemy', icon: SiSqlalchemy, color: '#f87171', lightColor: '#b91c1c' },
      { name: 'Pydantic', icon: SiPydantic, color: '#E92063', lightColor: '#be185d' },
    ],
  },
  {
    id: 'ai-generative-ai',
    title: 'AI & Generative AI',
    icon: BrainCircuit,
    technologies: [
      { name: 'LLMs', icon: Sparkles, color: '#d89dff', lightColor: '#7c3aed' },
      { name: 'AI Agents', icon: Bot, color: '#c084fc', lightColor: '#6d28d9' },
      { name: 'AI Orchestration', icon: Network, color: '#38bdf8', lightColor: '#0369a1' },
      { name: 'AI Workflow Automation', icon: Workflow, color: '#00e8a2', lightColor: '#059669' },
      { name: 'Prompt Engineering', icon: Terminal, color: '#a78bfa', lightColor: '#5b21b6' },
      { name: 'MCP', icon: Cpu, color: '#38bdf8', lightColor: '#0369a1' },
      { name: 'MCP Servers', icon: Server, color: '#818cf8', lightColor: '#4338ca' },
      { name: 'Data Analysis', icon: BarChart3, color: '#fbbf24', lightColor: '#b45309' },
    ],
  },
  {
    id: 'cloud-integration',
    title: 'Cloud & Integration',
    icon: Cloud,
    technologies: [
      { name: 'Microsoft Bot Framework', icon: Bot, color: '#38BDF8', lightColor: '#0078D4' },
      { name: 'Azure Bot Service', icon: VscAzure, color: '#38BDF8', lightColor: '#0078D4' },
      { name: 'Microsoft Teams', icon: MessageSquare, color: '#818cf8', lightColor: '#4f46e5' },
      { name: 'Microsoft Graph API', icon: Network, color: '#60a5fa', lightColor: '#1d4ed8' },
    ],
  },
  {
    id: 'tools-platforms',
    title: 'Tools & Platforms',
    icon: Wrench,
    technologies: [
      { name: 'Git', icon: SiGit, color: '#F05032', lightColor: '#dc2626' },
      { name: 'GitHub', icon: SiGithub, color: '#f3e8ff', lightColor: '#221934' },
      { name: 'Docker', icon: SiDocker, color: '#2496ED', lightColor: '#0284c7' },
      { name: 'VS Code', icon: VscVscode, color: '#38BDF8', lightColor: '#007ACC' },
      { name: 'Jupyter Notebook', icon: SiJupyter, color: '#F37626', lightColor: '#c2410c' },
    ],
  },
];
