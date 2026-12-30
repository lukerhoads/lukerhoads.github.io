export const SITE = {
  title: 'Luke Rhoads',
  tagline: 'Work & writing',
  description: 'Luke Rhoads, a student at Brown University. Projects, experiences and writing.',
  author: 'Luke Rhoads',
  email: 'luke_rhoads@brown.edu',
  links: [
    { label: 'X', href: 'https://x.com/lukerhoads_' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/luke-rhoads-283198190/' },
  ],
};

export interface EventPR {
  event: string;
  time: string;
  href?: string;
}

export const EVENT_PRS: EventPR[] = [
  { event: 'Half Marathon', time: '1:18:36', href: 'https://runsignup.com/Race/Results/171108' },
  { event: '8K', time: '27:41', href: 'https://www.athletic.net/result/VxFLXMBhDXjv3/' },
];

export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const cleanBase = base.endsWith('/') ? base.slice(0, -1) : base;
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${cleanBase}${cleanPath}` || '/';
}
