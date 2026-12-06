export const menuCategories = {
  work: {
    label: 'Work',
    href: '/work',
    summary: 'Professional projects, career experience and technical capabilities.',
    links: [
      { label: 'Projects', href: '#projects' },
      { label: 'Experience', href: '#experience' },
      { label: 'Capabilities', href: '#expertise' },
    ],
  },
  research: {
    label: 'Research',
    href: '/research',
    summary: 'Scientific contribution, publications and applied robotics research.',
    links: [
      { label: 'Science', href: '#academic-service' },
      { label: 'Robotics', href: '#research' },
      { label: 'Publications', href: '#publications' },
    ],
  },
  personal: {
    label: 'Personal Projects',
    href: '/personal',
  },
  profile: {
    label: 'Profile',
    href: '/about',
    summary: 'Engineering background, education and contact details.',
    links: [
      { label: 'Background & education', href: '#about' },
      { label: 'Contact', href: '#contact' },
    ],
  },
} as const;

const { work, personal, research, profile } = menuCategories;

export const portfolioNavigation = [
  { href: '/', label: 'Home', mobileLabel: 'Home', anchor: '#top' },
  { href: work.href, label: work.label, mobileLabel: work.label, anchor: '#projects' },
  { href: personal.href, label: personal.label, mobileLabel: 'Personal', anchor: '#personal-projects' },
  { href: research.href, label: research.label, mobileLabel: research.label, anchor: '#academic-service' },
  { href: profile.href, label: profile.label, mobileLabel: profile.label, anchor: '#about' },
] as const;
