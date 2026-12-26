// Shared class names so the admin screens stay consistent.
export const button = 'inline-flex min-h-11 items-center justify-center rounded-lg px-4 font-semibold transition-colors disabled:opacity-60';
export const primary = `${button} bg-[#0047ba] text-white hover:bg-[#00348a]`;
export const secondary = `${button} border border-[#b9c6dc] bg-white text-[#0b1a38] hover:bg-[#e9f0fb]`;
export const danger = `${button} bg-[#b3261e] text-white hover:bg-[#8c1d17]`;
export const input = 'mt-1.5 block min-h-11 w-full rounded-lg border border-[#7d8cab] bg-white px-3 text-[#0b1a38]';
export const card = 'rounded-xl border border-[#d5dfee] bg-white';

export const formatDate = (value) =>
    new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
