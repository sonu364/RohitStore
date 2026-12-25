const STYLES = {
  APPROVED: 'bg-teal-50 text-teal-800 ring-teal-700/20',
  PENDING: 'bg-amber-50 text-amber-800 ring-amber-600/25',
  REJECTED: 'bg-rose-50 text-rose-700 ring-rose-600/20',
};

const LABELS = {
  APPROVED: 'Approved',
  PENDING: 'Pending Approval',
  REJECTED: 'Rejected',
};

export function StatusBadge({ status = 'APPROVED' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
        STYLES[status] || STYLES.APPROVED
      }`}
    >
      {LABELS[status] || status}
    </span>
  );
}
