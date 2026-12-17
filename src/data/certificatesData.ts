export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  description: string;
  imageUrl: string;
}

export const certificationsData: CertificationItem[] = [
  {
    id: 'prompt-engineering-for-everyone',
    title: 'Prompt Engineering for Everyone',
    issuer: 'Cognitive Class',
    description:
      'Learned prompt engineering techniques to design effective prompts and improve interactions with generative AI models.',
    imageUrl: '/certificates/prompt-engineering-for-everyone.jpg',
  },
  {
    id: 'genai-powered-data-analytics',
    title: 'GenAI Powered Data Analytics Job Simulation',
    issuer: 'Forage (Tata)',
    description:
      'Completed a practical job simulation focused on applying Generative AI concepts and data analytics techniques to business scenarios.',
    imageUrl: '/certificates/genai-powered-data-analytics-tata-forage.jpg',
  },
  {
    id: 'generative-ai-for-beginners',
    title: 'Generative AI for Beginners',
    issuer: 'Simplilearn',
    description:
      'Learned the fundamentals of Generative AI, its applications, and how AI models generate content.',
    imageUrl: '/certificates/generative-ai-for-beginners-simplilearn.jpg',
  },
  {
    id: 'ai-agents-for-beginners-python',
    title: 'AI Agents for Beginners: How They Work (Python)',
    issuer: 'Sololearn',
    description:
      'Learned the fundamentals of AI agents, their working principles, and Python-based AI agent concepts.',
    imageUrl: '/certificates/ai-agents-for-beginners-python-sololearn.jpg',
  },
  {
    id: 'introduction-to-front-end-development',
    title: 'Introduction to Front-End Development',
    issuer: 'Simplilearn',
    description:
      'Learned front-end development fundamentals, including website structure, styling, and user interface development.',
    imageUrl: '/certificates/introduction-to-front-end-development-simplilearn.jpg',
  },
  {
    id: 'deloitte-australia-technology-job-simulation',
    title: 'Deloitte Australia – Technology Job Simulation',
    issuer: 'Forage',
    description:
      'Completed a virtual technology job simulation gaining practical exposure to professional technology tasks and problem-solving.',
    imageUrl: '/certificates/deloitte-australia-technology-job-simulation-forage.jpg',
  },
];
