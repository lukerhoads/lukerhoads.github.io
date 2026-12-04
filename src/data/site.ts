export interface SiteLink {
  label: string;
  href: string;
  external?: boolean;
}

export const SITE = {
  title: 'Luke Rhoads',
  tagline: 'Mechanical Engineering & AI Systems',
  description:
    'Engineering portfolio of Luke Rhoads, Brown University Sc.B. Mechanical Engineering student. Experience at SpaceX, Brown Formula Racing, Chicago Cutting Die, and the PROBE Lab.',
  author: 'Luke Rhoads',
  eyebrow: 'BROWN UNIVERSITY · SC.B. MECHANICAL ENGINEERING · DEC 2027',
  headline: 'Luke Rhoads',
  location: 'Providence, RI',
  portrait: '/images/portrait.jpg',
  introParagraphs: [
    "Hey! I'm a Junior studying MechE at Brown. In my free time, I spend time in the Brown Design Workshop as the Brown Formula Racing Engine Lead, alongside exploring AI engineering and computational geometry. Along the way, I've been glad to have worked as the following:",
  ],
  experience: [
    'Mechanical Engineering Intern at SpaceX',
    'Mechanical Engineering Intern at Chicago Cutting Die',
    'Research Assistant at PROBE Lab',
  ],
  skills: [
    'SolidWorks',
    'MasterCAM',
    'MATLAB',
    'ANSYS Mechanical',
    'Realis WAVE',
    'Siemens NX',
    'Teamcenter',
  ],
  email: 'luke_rhoads@brown.edu',
  githubUrl: 'https://github.com/lukerhoads',
  links: [
    { label: 'GitHub', href: 'https://github.com/lukerhoads', external: true },
    { label: 'LinkedIn', href: 'https://linkedin.com', external: true },
  ] satisfies SiteLink[],
};

export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const cleanBase = base.endsWith('/') ? base.slice(0, -1) : base;
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${cleanBase}${cleanPath}` || '/';
}
