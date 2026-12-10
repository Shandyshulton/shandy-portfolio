// Sumber data tunggal untuk chip skill di Home.
export const STACK_GROUPS = [
  {
    id: 'frontend',
    items: [
      { id: 'react', label: 'React.js', color: '#61dafb' },
      { id: 'next', label: 'Next.js', color: '#1c00bb' },
      { id: 'inertia', label: 'Inertia.js', color: '#9553e9' },
      { id: 'ts', label: 'TypeScript', color: '#3178c6' },
      { id: 'js', label: 'JavaScript', color: '#f7df1e' },
      { id: 'vanilla-js', label: 'Vanilla JS', color: '#facc15' },
      { id: 'tailwind', label: 'Tailwind CSS', color: '#38bdf8' },
      { id: 'html', label: 'HTML', color: '#ff7a45' },
    ],
  },
  {
    id: 'backend',
    items: [
      { id: 'laravel', label: 'Laravel', color: '#ff5a4d' },
      { id: 'go', label: 'Golang', color: '#00c4e0' },
      { id: 'php', label: 'PHP', color: '#8f9bd6' },
      { id: 'mysql', label: 'MySQL', color: '#f5a524' },
      { id: 'postgresql', label: 'PostgreSQL', color: '#336791' },
      { id: 'supabase', label: 'Supabase', color: '#3ecf8e' },
    ],
  },
  {
    id: 'others',
    items: [
      { id: 'docker', label: 'Docker', color: '#2496ed' },
      { id: 'vercel', label: 'Vercel', color: '#e2e8f0' },
      { id: 'github', label: 'GitHub', color: '#a78bfa' },
      { id: 'gitlab', label: 'GitLab', color: '#fc6d26' },
      { id: 'figma', label: 'Figma', color: '#f472b6' },
      { id: 'jira', label: 'Jira', color: '#2684ff' },
      { id: 'ms-office', label: 'Microsoft Office', color: '#eb3c00' },
    ],
  },
];

export const STACK_FLAT = STACK_GROUPS.flatMap((g, gi) =>
  g.items.map((item, i) => ({ ...item, group: gi, index: i, count: g.items.length })),
);
