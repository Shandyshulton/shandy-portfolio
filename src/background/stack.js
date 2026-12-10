const DEVICON = 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons';
const SIMPLEICON = 'https://cdn.simpleicons.org';

// Sumber data tunggal untuk chip skill di Home.
export const STACK_GROUPS = [
  {
    id: 'frontend',
    items: [
      { id: 'react', label: 'React.js', color: '#61dafb', icon: `${DEVICON}/react/react-original.svg` },
      { id: 'next', label: 'Next.js', color: '#1c00bb', icon: `${DEVICON}/nextjs/nextjs-original.svg`, invertOnDark: true },
      { id: 'inertia', label: 'Inertia.js', color: '#9553e9', icon: `${SIMPLEICON}/inertia/9553e9` },
      { id: 'ts', label: 'TypeScript', color: '#3178c6', icon: `${DEVICON}/typescript/typescript-original.svg` },
      { id: 'js', label: 'JavaScript', color: '#f7df1e', icon: `${DEVICON}/javascript/javascript-original.svg` },
      { id: 'vanilla-js', label: 'Vanilla JS', color: '#facc15', icon: `${DEVICON}/javascript/javascript-original.svg` },
      { id: 'tailwind', label: 'Tailwind CSS', color: '#38bdf8', icon: `${DEVICON}/tailwindcss/tailwindcss-original.svg` },
      { id: 'html', label: 'HTML', color: '#ff7a45', icon: `${DEVICON}/html5/html5-original.svg` },
    ],
  },
  {
    id: 'backend',
    items: [
      { id: 'laravel', label: 'Laravel', color: '#ff5a4d', icon: `${DEVICON}/laravel/laravel-original.svg` },
      { id: 'go', label: 'Golang', color: '#00c4e0', icon: `${DEVICON}/go/go-original.svg` },
      { id: 'php', label: 'PHP', color: '#8f9bd6', icon: `${DEVICON}/php/php-original.svg` },
      { id: 'mysql', label: 'MySQL', color: '#f5a524', icon: `${DEVICON}/mysql/mysql-original.svg` },
      { id: 'postgresql', label: 'PostgreSQL', color: '#336791', icon: `${DEVICON}/postgresql/postgresql-original.svg` },
      { id: 'supabase', label: 'Supabase', color: '#3ecf8e', icon: `${DEVICON}/supabase/supabase-original.svg` },
    ],
  },
  {
    id: 'others',
    items: [
      { id: 'docker', label: 'Docker', color: '#2496ed', icon: `${DEVICON}/docker/docker-original.svg` },
      { id: 'vercel', label: 'Vercel', color: '#e2e8f0', icon: `${DEVICON}/vercel/vercel-original.svg`, invertOnDark: true },
      { id: 'github', label: 'GitHub', color: '#a78bfa', icon: `${DEVICON}/github/github-original.svg`, invertOnDark: true },
      { id: 'gitlab', label: 'GitLab', color: '#fc6d26', icon: `${DEVICON}/gitlab/gitlab-original.svg` },
      { id: 'figma', label: 'Figma', color: '#f472b6', icon: `${DEVICON}/figma/figma-original.svg` },
      { id: 'jira', label: 'Jira', color: '#2684ff', icon: `${DEVICON}/jira/jira-original.svg` },
      { id: 'ms-office', label: 'Microsoft Office', color: '#eb3c00', icon: `${SIMPLEICON}/microsoftoffice/eb3c00` },
    ],
  },
];

export const STACK_FLAT = STACK_GROUPS.flatMap((g, gi) =>
  g.items.map((item, i) => ({ ...item, group: gi, index: i, count: g.items.length })),
);
