import { StatusType } from '../types';

interface StatusBadgeProps {
  status: StatusType;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const styles = {
    'in-stock': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    'low-stock': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    'out-of-stock': 'bg-red-500/20 text-red-400 border-red-500/30',
  };

  const labels = {
    'in-stock': 'In Stock',
    'low-stock': 'Low Stock',
    'out-of-stock': 'Out of Stock',
  };

  return (
    <span
      className={`px-2.5 py-1 text-xs font-medium rounded-full border ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}
