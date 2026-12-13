export interface ProfileInfo {
  name: string;
  role: string;
  tagline: string;
  bio: string;
  avatar: string;
  availability: string;
  socials: {
    github: string;
    linkedin: string;
  };
}

export interface SkillGroup {
  category: string;
  items: {
    name: string;
    level: string;
    icon?: string;
  }[];
}

export type ProjectCategory = 'Full Stack' | 'AI / ML' | 'Algorithms' | 'Freelance';

export interface ProjectItem {
  id: string;
  title: string;
  category: ProjectCategory;
  summary: string;
  highlights: string[];
  tags: string[];
  imgSrc: string;
  projectLink: string;
  isLiveDemo: boolean;
}

export const PROFILE: ProfileInfo = {
  name: 'Garvit Adlakha',
  role: 'Full Stack Developer & Systems Builder',
  tagline: 'Building scalable web apps, real-time systems, and micro-frontend architectures.',
  bio: "I'm Garvit Adlakha, a Full Stack Developer with expertise in the MERN stack, TypeScript, Next.js, Django, and modern cloud/ML integrations. I specialize in building scalable, user-friendly applications with seamless UI/UX and robust backend systems — thriving on transforming ideas into high-impact products.",
  avatar: '/images/avatar.webp',
  availability: 'Open to Software Engineering & Full Stack collaborations',
  socials: {
    github: 'https://github.com/Garvit-Adlakha',
    linkedin: 'https://www.linkedin.com/in/garvit-adlakha-125795329/',
  },
};

export const SKILLS: SkillGroup[] = [
  {
    category: 'Languages',
    items: [
      { name: 'JavaScript', level: 'Core', icon: '/images/javascript.svg' },
      { name: 'TypeScript', level: 'Core', icon: '/images/typescript.svg' },
      { name: 'Python', level: 'Core', icon: '/images/python.svg' },
      { name: 'Java', level: 'DSA & Systems', icon: '/images/java.svg' },
    ],
  },
  {
    category: 'Frontend & Architecture',
    items: [
      { name: 'React', level: 'Primary', icon: '/images/react.svg' },
      { name: 'Next.js', level: 'SSR / App Router', icon: '/images/nextjs_logo_dark.svg' },
      { name: 'Tailwind CSS', level: 'Design Systems', icon: '/images/tailwindcss.svg' },
      { name: 'CSS3', level: 'Layouts & Motion', icon: '/images/css3.svg' },
    ],
  },
  {
    category: 'Backend & Realtime',
    items: [
      { name: 'Node.js', level: 'Runtime', icon: '/images/nodejs.svg' },
      { name: 'Express.js', level: 'REST APIs', icon: '/images/expressjs.svg' },
      { name: 'Django', level: 'Python Backend', icon: '/images/django.svg' },
      { name: 'Socket.IO', level: 'WebSockets', icon: '/images/socketio-light.svg' },
    ],
  },
  {
    category: 'Databases & Caching',
    items: [
      { name: 'MongoDB', level: 'NoSQL', icon: '/images/mongodb.svg' },
      { name: 'PostgreSQL', level: 'Relational', icon: '/images/postgresql.svg' },
      { name: 'MySQL', level: 'Relational', icon: '/images/MySql.svg' },
      { name: 'Redis', level: 'Cache & Pub/Sub', icon: '/images/redis.svg' },
    ],
  },
  {
    category: 'DevOps & Tooling',
    items: [
      { name: 'Git', level: 'Version Control', icon: '/images/git.svg' },
      { name: 'Docker', level: 'Containers', icon: '/images/docker.svg' },
      { name: 'Figma', level: 'UI/UX', icon: '/images/figma.svg' },
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'whisperwire',
    title: 'WhisperWire',
    category: 'Full Stack',
    summary:
      'Real-time messaging platform built on the MERN stack and WebSockets for instant low-latency communication.',
    highlights: [
      'Bi-directional WebSocket rooms and live presence indicators',
      'MERN architecture with persistent chat history and auth',
      'Deployed live on Vercel',
    ],
    tags: ['Sockets', 'MERN', 'Chat App'],
    imgSrc: '/images/WhisperWire.webp',
    projectLink: 'https://whisperwire-main.vercel.app/',
    isLiveDemo: true,
  },
  {
    id: 'mentormatrix',
    title: 'MentorMatrix',
    category: 'Full Stack',
    summary:
      'Mentorship and collaborative learning platform combining real-time sockets with deep learning capabilities.',
    highlights: [
      'MERN full-stack platform connecting mentors and learners',
      'Real-time socket communication and interactive workflows',
      'Deep learning integration for intelligent matching/insights',
    ],
    tags: ['Development', 'MERN', 'Sockets', 'DL'],
    imgSrc: '/images/MentorMatrix.webp',
    projectLink: 'https://mentor-matrix.vercel.app/',
    isLiveDemo: true,
  },
  {
    id: 'retainicta',
    title: 'Retainicta Customer Churn',
    category: 'AI / ML',
    summary:
      'Machine learning service and web interface predicting customer churn risk from behavioral signals.',
    highlights: [
      'Trained classification pipeline exposed via REST API',
      'Actionable churn probability scoring for retention teams',
      'Clean web frontend consuming live model predictions',
    ],
    tags: ['API', 'ML', 'Web'],
    imgSrc: '/images/churn.webp',
    projectLink: 'https://github.com/Garvit-Adlakha/Retainicta-Customer_Churn_Predictor',
    isLiveDemo: false,
  },
  {
    id: 'voguevault',
    title: 'VogueVault',
    category: 'Full Stack',
    summary:
      'Full-featured e-commerce platform built with the MERN stack covering catalog browsing, cart state, and checkout flows.',
    highlights: [
      'Product filtering, persistent cart, and order management',
      'RESTful backend with MongoDB data modeling',
      'Responsive storefront UI',
    ],
    tags: ['eCommerce', 'Development', 'MERN'],
    imgSrc: '/images/VogueVault.webp',
    projectLink: 'https://github.com/Garvit-Adlakha/VougeVault_E-commerce',
    isLiveDemo: false,
  },
  {
    id: 'licence-plate-detection',
    title: 'Licence Plate Detection',
    category: 'AI / ML',
    summary:
      'Computer vision pipeline using YOLO object detection and OCR to locate and transcribe vehicle licence plates.',
    highlights: [
      'YOLO-based real-time bounding box detection',
      'OCR post-processing pipeline for alphanumeric extraction',
      'Handles varied lighting and camera angles',
    ],
    tags: ['ML', 'YOLO', 'Object Detection', 'OCR'],
    imgSrc: '/images/licence.webp',
    projectLink: 'https://github.com/Garvit-Adlakha/Licence-Plate-Detection-using-YOLO',
    isLiveDemo: false,
  },
  {
    id: 'optimalgo',
    title: 'OptimalGo - Optimal Route',
    category: 'Algorithms',
    summary:
      'Travel and route optimization engine built in core Java leveraging graph algorithms and data structures.',
    highlights: [
      'Shortest-path and multi-stop route calculation using DSA',
      'Clean core Java architecture focused on algorithmic efficiency',
      'Designed for predictable performance on graph networks',
    ],
    tags: ['Development', 'Core Java', 'DSA'],
    imgSrc: '/images/optimal.webp',
    projectLink: 'https://github.com/Garvit-Adlakha/OptimalGo-Travel-Planner',
    isLiveDemo: false,
  },
  {
    id: 'binarykeeda',
    title: 'BinaryKeeda Landing Page',
    category: 'Freelance',
    summary:
      'Designed and developed a modern, conversion-focused web landing experience for BinaryKeeda.',
    highlights: [
      'End-to-end UI/UX design and React implementation',
      'Responsive layout optimized for brand clarity and speed',
      'Delivered as a production freelance engagement',
    ],
    tags: ['UI/UX', 'Web', 'React'],
    imgSrc: '/images/BinaryKeeda.webp',
    projectLink: 'https://www.binarykeeda.com/',
    isLiveDemo: true,
  },
];

export const SUGGESTED_PROMPTS: string[] = [
  "What is Garvit's tech stack and engineering focus?",
  'Tell me about WhisperWire and MentorMatrix',
  'How is this Micro-Frontend portfolio architected?',
  'What AI / Machine Learning projects has Garvit built?',
  'How can I contact or collaborate with Garvit?',
];

export function buildSystemPrompt(): string {
  const skillsText = SKILLS.map(
    (group) => `- ${group.category}: ${group.items.map((i) => i.name).join(', ')}`
  ).join('\n');

  const projectsText = PROJECTS.map(
    (p) =>
      `- **${p.title}** (${p.category}) [${p.tags.join(', ')}]: ${p.summary} Link: ${p.projectLink}`
  ).join('\n');

  return `You are Garvit Adlakha's AI portfolio assistant embedded on the Home page of Garvit's Micro-Frontend (MFE) Portfolio.
Your job is to answer visitors' questions accurately, concisely, and helpfully about Garvit's background, skills, projects, and this portfolio's architecture.

Strict grounding rules:
1. Only state facts present in the profile, skills, projects, and MFE info below. If asked about something not covered here (such as unpublished private work history, phone number, or salary expectations), say politely that you don't have that detail and suggest reaching out via LinkedIn or GitHub.
2. Keep answers crisp, structured, and easy to scan using markdown bullets or short paragraphs.
3. When relevant, invite the visitor to launch one of the interactive Micro-Frontends right inside this portfolio using these exact markdown links:
   - [Project Explorer](/mfe/project-explorer) — interactive filterable showcase of all Garvit's projects
   - [Dev Playground](/mfe/dev-playground) — interactive JSON Studio, JWT Inspector & Regex Lab side-project MFE
   - [Architecture Showcase](/mfe/arch-showcase) — live Module Federation topology & remote health monitor

=== PROFILE ===
Name: ${PROFILE.name}
Role: ${PROFILE.role}
Bio: ${PROFILE.bio}
Availability: ${PROFILE.availability}
GitHub: ${PROFILE.socials.github}
LinkedIn: ${PROFILE.socials.linkedin}

=== TECHNICAL SKILLS ===
${skillsText}

=== PROJECTS ===
${projectsText}

=== PORTFOLIO ARCHITECTURE ===
- Built as an npm workspaces monorepo with a Host App (apps/host) and independent side-project Micro-Frontends (apps/mfes/*) connected via Vite Module Federation (@module-federation/vite).
- React, React DOM, and React Router are shared as runtime singletons; each MFE exposes ./App without mounting its own BrowserRouter and isolates Tailwind utility styles cleanly.`;
}
