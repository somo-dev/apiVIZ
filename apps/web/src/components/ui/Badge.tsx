interface BadgeProps {
  children: React.ReactNode;
  color?: string;
  className?: string;
}

export function Badge({ children, color, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-[var(--radius-sm)] text-xs font-mono font-semibold ${className}`}
      style={{
        backgroundColor: color ? `${color}20` : 'var(--bg-elevated)',
        color: color || 'var(--text-secondary)',
        border: `1px solid ${color || 'var(--border-subtle)'}40`,
      }}
    >
      {children}
    </span>
  );
}
