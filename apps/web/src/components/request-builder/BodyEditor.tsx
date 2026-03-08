import type { RequestBody } from '@apiviz/shared';

interface BodyEditorProps {
  body: RequestBody;
  onChange: (body: RequestBody) => void;
}

const bodyTypes = ['none', 'json', 'raw', 'form'] as const;

export function BodyEditor({ body, onChange }: BodyEditorProps) {
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        {bodyTypes.map((type) => (
          <button
            key={type}
            onClick={() => {
              if (type === 'none') onChange({ type: 'none' });
              else if (type === 'json') onChange({ type: 'json', content: '{\n  \n}' });
              else if (type === 'raw') onChange({ type: 'raw', content: '' });
              else onChange({ type: 'form', fields: [{ key: '', value: '', enabled: true }] });
            }}
            className={`px-3 py-1 text-xs rounded-[var(--radius-sm)] font-medium transition-colors cursor-pointer ${
              body.type === type
                ? 'bg-[var(--accent-primary)] text-white'
                : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      {(body.type === 'json' || body.type === 'raw') && (
        <textarea
          value={body.content}
          onChange={(e) => onChange({ ...body, content: e.target.value })}
          placeholder={body.type === 'json' ? '{ "key": "value" }' : 'Raw body content...'}
          className="w-full h-48 p-3 bg-[var(--bg-base)] border border-[var(--border-subtle)] rounded-[var(--radius-md)] font-mono text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-accent)] resize-y"
          spellCheck={false}
        />
      )}
    </div>
  );
}
