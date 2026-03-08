import { HTTP_METHODS, type HttpMethod } from '@apiviz/shared';

interface MethodSelectorProps {
  value: HttpMethod;
  onChange: (method: HttpMethod) => void;
}

const methodColorMap: Record<HttpMethod, string> = {
  GET: 'var(--method-get)',
  POST: 'var(--method-post)',
  PUT: 'var(--method-put)',
  PATCH: 'var(--method-patch)',
  DELETE: 'var(--method-delete)',
  OPTIONS: 'var(--method-options)',
  HEAD: 'var(--method-head)',
};

export function MethodSelector({ value, onChange }: MethodSelectorProps) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as HttpMethod)}
      className="h-10 px-3 rounded-l-[var(--radius-md)] bg-[var(--bg-elevated)] border border-r-0 border-[var(--border-subtle)] font-mono font-bold text-sm cursor-pointer focus:outline-none focus:border-[var(--border-accent)] appearance-none"
      style={{ color: methodColorMap[value], minWidth: '100px' }}
    >
      {HTTP_METHODS.map((method) => (
        <option key={method} value={method}>
          {method}
        </option>
      ))}
    </select>
  );
}
