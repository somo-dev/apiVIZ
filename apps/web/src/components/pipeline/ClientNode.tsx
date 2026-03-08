import { Menu } from 'lucide-react';

export function ClientNode() {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        className="flex items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-subtle)]"
        style={{
          width: 48,
          height: 48,
          backgroundColor: 'var(--bg-elevated)',
        }}
      >
        <Menu size={20} className="text-[var(--text-secondary)]" />
      </div>
      <span className="text-[10px] font-mono text-[var(--text-muted)]">client</span>
    </div>
  );
}
