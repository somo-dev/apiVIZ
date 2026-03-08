import { useMemo } from 'react';

interface ResponseBodyProps {
  body: string;
  contentType?: string;
}

export function ResponseBody({ body, contentType }: ResponseBodyProps) {
  const formatted = useMemo(() => {
    if (contentType?.includes('json')) {
      try {
        return JSON.stringify(JSON.parse(body), null, 2);
      } catch {
        return body;
      }
    }
    return body;
  }, [body, contentType]);

  return (
    <pre className="p-4 bg-[var(--bg-base)] rounded-[var(--radius-md)] border border-[var(--border-subtle)] overflow-auto max-h-[400px] text-sm font-mono text-[var(--text-primary)] whitespace-pre-wrap">
      {formatted}
    </pre>
  );
}
