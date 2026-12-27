import { statuses } from './ui';

export default function StatusBadge({ status }) {
    const { label, solid } = statuses[status] ?? statuses.pending;

    return <span className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${solid}`}>{label}</span>;
}
