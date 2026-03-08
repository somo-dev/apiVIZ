interface UrlBarProps {
  value: string;
  onChange: (url: string) => void;
  onSend: () => void;
  isLoading: boolean;
}

export function UrlBar({ value, onChange, onSend, isLoading }: UrlBarProps) {
  return (
    <div className="flex-1 flex">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !isLoading) onSend();
        }}
        placeholder="Enter request URL or paste cURL..."
        className="flex-1 h-10 px-3 bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] font-mono text-sm placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-accent)]"
      />
      <button
        onClick={onSend}
        disabled={isLoading || !value}
        className="h-10 px-6 rounded-r-[var(--radius-md)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
      >
        {isLoading ? 'Sending...' : 'Send'}
      </button>
    </div>
  );
}
