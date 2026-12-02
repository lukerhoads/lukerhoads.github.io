export interface SiteLink {
  label: string;
  href: string;
  external?: boolean;
}

export const SITE = {
  title: 'Luke Rhoads',
  tagline: 'Mechanical Engineering & AI Systems',
  description:
    'Engineering notebook and portfolio of Luke Rhoads — mechanical engineering, computational geometry, 1D/CFD simulation, and AI systems for CAD.',
  author: 'Luke Rhoads',
  eyebrow: 'MECHE · AI ENGINEERING · NOTEBOOK',
  headline: 'Luke Rhoads',
  // Edit these paragraphs directly to update your homepage introduction card.
  introParagraphs: [
    'I am a mechanical engineer exploring the intersection of physical simulation, computational geometry, and AI systems.',
    'Everything I build lives here as a chronological engineering log — from 1D compressible gas dynamics and B-rep CAD tooling to autonomous design agents and visual critics.',
  ],
  email: 'luke@example.com',
  githubUrl: 'https://github.com/lukerhoads',
  links: [
    { label: 'GitHub', href: 'https://github.com/lukerhoads', external: true },
    { label: 'LinkedIn', href: 'https://linkedin.com', external: true },
    { label: 'X / Twitter', href: 'https://x.com', external: true },
  ] satisfies SiteLink[],
};

export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const cleanBase = base.endsWith('/') ? base.slice(0, -1) : base;
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${cleanBase}${cleanPath}` || '/';
}
