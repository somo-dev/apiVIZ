interface ResponseHeadersProps {
  headers: Record<string, string>;
}

export function ResponseHeaders({ headers }: ResponseHeadersProps) {
  const entries = Object.entries(headers);

  return (
    <div className="space-y-1">
      {entries.map(([key, value]) => (
        <div
          key={key}
          className="flex gap-2 px-3 py-1.5 text-sm font-mono rounded-[var(--radius-sm)] hover:bg-[var(--bg-elevated)]"
        >
          <span className="text-[var(--accent-primary)] font-medium min-w-[180px]">{key}:</span>
          <span className="text-[var(--text-primary)] break-all">{value}</span>
        </div>
      ))}
      {entries.length === 0 && (
        <p className="text-sm text-[var(--text-muted)] py-4">No headers</p>
      )}
    </div>
  );
}
