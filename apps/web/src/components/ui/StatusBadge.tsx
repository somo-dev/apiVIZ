import { getStatusColor } from '@apiviz/shared';
import { Badge } from './Badge.js';

interface StatusBadgeProps {
  status: number;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const color = getStatusColor(status);
  return (
    <Badge color={color} className={className}>
      {status}
    </Badge>
  );
}
