const styles = {
    pending: 'bg-[#ffe9d6] text-[#8a3c00]',
    contacted: 'bg-[#dde9ff] text-[#00348a]',
    closed: 'bg-[#dcf3e4] text-[#13592f]',
};

export default function StatusBadge({ status }) {
    return (
        <span className={`inline-block rounded-md px-2.5 py-1 text-sm font-semibold capitalize ${styles[status] ?? styles.pending}`}>
            {status}
        </span>
    );
}
