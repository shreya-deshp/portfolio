export const site = {
  name: 'Shreya Deshpande',
  email: 'shreya345d@gmail.com',
  linkedin: 'https://www.linkedin.com/in/-shreya-deshpande/',
  updated: '12.25.26',
};

/** One list drives the menu, the keycaps, the shortcuts and the help panel. */
export const nav = [
  { key: 'h', label: 'Home', href: '/' },
  { key: 'w', label: 'UX Design', href: '/work/' },
  { key: 'p', label: 'Playground', href: '/playground/' },
  { key: 'a', label: 'About', href: '/about/' },
  { key: 'r', label: 'Resume', href: '/resume/' },
  { key: 'c', label: 'Contact', href: '/contact/' },
] as const;
