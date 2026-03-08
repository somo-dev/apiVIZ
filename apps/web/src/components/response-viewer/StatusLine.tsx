import { StatusBadge } from '@/components/ui/StatusBadge.js';
import type { ExecutionResponse } from '@apiviz/shared';

interface StatusLineProps {
  response: ExecutionResponse;
}

export function StatusLine({ response }: StatusLineProps) {
  return (
    <div className="flex items-center gap-3 px-4 py-2 bg-[var(--bg-elevated)] rounded-[var(--radius-md)]">
      <StatusBadge status={response.status} />
      <span className="text-sm text-[var(--text-secondary)]">
        {response.timing.total}ms
      </span>
      <span className="text-sm text-[var(--text-muted)]">
        {response.size > 1024
          ? `${(response.size / 1024).toFixed(1)} KB`
          : `${response.size} B`}
      </span>
    </div>
  );
}
