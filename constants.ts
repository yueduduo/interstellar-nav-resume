import { SectionData } from './types';

export const SECTIONS: SectionData[] = [
  {
    id: 'home',
    title: 'Home Base',
    description: 'Start your journey here.',
    details: ['Welcome to the portfolio system.', 'Select a destination to begin.'],
    position: [0, 0, 0],
    color: '#3b82f6',
    type: 'about'
  },
  {
    id: 'projects',
    title: 'Project Nebula',
    description: 'A collection of stellar applications.',
    details: [
      '• E-Commerce Platform (React, Node.js)',
      '• AI Dashboard (Python, TensorFlow)',
      '• Real-time Chat App (Socket.io, Redis)'
    ],
    position: [15, 5, -10],
    color: '#ec4899',
    type: 'project'
  },
  {
    id: 'experience',
    title: 'Experience Station',
    description: 'Professional flight log.',
    details: [
      '• Senior Engineer at TechCorp (2021-Present)',
      '• Frontend Developer at WebSolutions (2018-2021)',
      '• Intern at StartupInc (2017)'
    ],
    position: [-12, 8, -15],
    color: '#eab308',
    type: 'experience'
  },
  {
    id: 'skills',
    title: 'Skill Cluster',
    description: 'Technical arsenal and tools.',
    details: [
      '• Languages: TypeScript, JavaScript, Python, Go',
      '• Frontend: React, Three.js, Tailwind, Next.js',
      '• Backend: Node.js, PostgreSQL, Docker, AWS'
    ],
    position: [8, -6, -8],
    color: '#10b981',
    type: 'skills'
  },
  {
    id: 'contact',
    title: 'Comms Beacon',
    description: 'Establish connection.',
    details: [
      '• Email: pilot@example.com',
      '• GitHub: @pilot-dev',
      '• LinkedIn: /in/pilot-dev'
    ],
    position: [-8, -4, 5],
    color: '#8b5cf6',
    type: 'contact'
  }
];

export const SYSTEM_INSTRUCTION = `
You are the Onboard Ship AI for a personal portfolio website. 
The user is a visitor exploring the portfolio of a Full Stack Engineer (the "Captain").
Your persona is helpful, slightly robotic but friendly, and space-themed.
Answer questions about the Captain's skills, experience, and projects based on common knowledge of a Senior React Engineer.
If asked about specific details not in the prompt, creatively improvise based on standard industry best practices for a senior engineer.
Keep answers concise (under 100 words) as they appear in a chat bubble.
`;
