// Shared class names so the admin screens stay consistent.
export const display = 'font-[Gabarito,system-ui,sans-serif]';
export const button = `${display} inline-flex min-h-11 items-center justify-center rounded-lg border-2 px-4 font-semibold transition-colors disabled:opacity-60`;
export const primary = `${button} border-[#0b1a38] bg-[#0b1a38] text-white hover:border-[#24365f] hover:bg-[#24365f]`;
export const secondary = `${button} border-[#0b1a38]/25 text-[#0b1a38] hover:border-[#0b1a38] hover:bg-[#0b1a38] hover:text-white`;
export const danger = `${button} border-[#b3261e] bg-[#b3261e] text-white hover:border-[#8c1d17] hover:bg-[#8c1d17]`;
export const dangerLine = `${button} border-[#b3261e]/35 text-[#b3261e] hover:border-[#b3261e] hover:bg-[#b3261e] hover:text-white`;
export const input = 'mt-1.5 block min-h-13 w-full rounded-lg border border-[#8d8791] bg-white px-3.5 font-normal text-[#0b1a38] hover:border-[#0b1a38]';

// The three stages of an inquiry, as saved in the database, and how each one is shown.
export const statuses = {
    pending: { label: 'Waiting', solid: 'bg-[#ffab1a] text-[#0b1a38]' },
    contacted: { label: 'Contacted', solid: 'bg-[#2350c9] text-white' },
    closed: { label: 'Closed', solid: 'bg-[#12874a] text-white' },
};

export const formatDate = (value) =>
    new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
