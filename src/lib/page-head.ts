export const pageHead = (name: string) => ({ meta: [
  { title: `${name} · SAT Sprint` },
  { name: 'description', content: 'Your gentle daily SAT companion. Practice real questions, master Desmos and turn mistakes into progress.' },
  { property: 'og:title', content: `${name} · SAT Sprint` },
  { property: 'og:description', content: 'Small steps. Big scores. Your daily SAT practice, Desmos tools and progress in one study space.' },
  { property: 'og:type', content: 'website' },
  { name: 'twitter:card', content: 'summary_large_image' },
] });
