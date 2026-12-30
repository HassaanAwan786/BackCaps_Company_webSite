// Prefix internal paths with the deployment base (/zohaib).
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export const url = (path: string) => `${base}${path.startsWith('/') ? path : `/${path}`}`;
export const work = (slug: string) => url(`/work/${slug}/`);
