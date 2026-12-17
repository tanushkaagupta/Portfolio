export interface ExperienceEntry {
  id: string;
  organization: string;
  role: string;
  description: string;
  keySkills: string;
  certificateImageUrl: string;
}

export const experienceData: ExperienceEntry[] = [
  {
    id: 'finxsystems',
    organization: 'FinXsystems',
    role: 'AI Research & Development Intern',
    description:
      'Worked on AI-driven solutions, exploring AI agents, MCP servers, and LLM-based workflow automation. Gained practical experience with Python, Docker, and AI orchestration.',
    keySkills: 'AI Agents · MCP Servers · LLMs · Docker · AI Workflow Automation',
    certificateImageUrl: '/experience/finxsystems-internship.jpg',
  },
  {
    id: 'ewb-edutech',
    organization: 'EWB Edutech',
    role: 'AI/ML Intern',
    description:
      'Worked on Python-based development and AI agent concepts, gaining practical experience with FastAPI, SQLite, SQLAlchemy, and Pydantic.',
    keySkills: 'Python · FastAPI · SQLite · SQLAlchemy · Pydantic',
    certificateImageUrl: '/experience/ewb-edutech-internship.jpg',
  },
  {
    id: 'inamigos-foundation',
    organization: 'InAmigos Foundation',
    role: 'Artificial Intelligence Intern',
    description:
      'Explored AI tools and their practical applications through problem-solving activities and AI-driven solutions for social impact.',
    keySkills: 'AI Tools · AI Problem-Solving · AI for Social Impact',
    certificateImageUrl: '/experience/inamigos-foundation-internship.jpg',
  },
];
