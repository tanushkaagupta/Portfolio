export interface ProjectEntry {
  id: string;
  kicker: string;
  title: string;
  description: string;
  tags: string[];
  imageUrl?: string;
  repoUrl?: string;
  liveUrl?: string;
}

export const projectsData: ProjectEntry[] = [
  {
    id: 'smart-complaint-management-system',
    kicker: 'Featured Project',
    title: 'Smart Complaint Management System',
    description:
      'Developed a full-stack complaint management application with secure authentication and structured complaint handling. Implemented backend functionality using Spring Boot and integrated a responsive frontend for managing application data.',
    tags: [
      'Java',
      'Spring Boot',
      'Spring Security',
      'JWT Authentication',
      'Spring Data JPA',
      'MySQL',
      'Maven',
      'BCrypt',
      'Bean Validation',
      'React.js',
      'TanStack Query',
      'Axios',
    ],
  },
  {
    id: 'student-management-system',
    kicker: 'Featured Project',
    title: 'Student Management System',
    description:
      'A full-stack student management application designed to manage student records with CRUD operations, REST API integration and data validation.',
    tags: ['React', 'TypeScript', 'FastAPI', 'SQLite'],
    imageUrl: '/projects/student-management-system.jpg',
    repoUrl: 'https://github.com',
  },
];
