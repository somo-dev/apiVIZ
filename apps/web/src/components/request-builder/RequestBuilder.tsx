import { useRequestStore } from '@/stores/request.store.js';
import { MethodSelector } from './MethodSelector.js';
import { UrlBar } from './UrlBar.js';
import { BodyEditor } from './BodyEditor.js';
import { KeyValueEditor } from '@/components/shared/KeyValueEditor.js';

interface RequestBuilderProps {
  onSend: () => void;
}

const tabs = ['params', 'headers', 'body', 'auth'] as const;

export function RequestBuilder({ onSend }: RequestBuilderProps) {
  const {
    method,
    url,
    headers,
    queryParams,
    body,
    activeTab,
    isLoading,
    setMethod,
    setUrl,
    setHeaders,
    setQueryParams,
    setBody,
    setActiveTab,
  } = useRequestStore();

  return (
    <div className="flex flex-col gap-3 p-4">
      {/* URL bar */}
      <div className="flex">
        <MethodSelector value={method} onChange={setMethod} />
        <UrlBar value={url} onChange={setUrl} onSend={onSend} isLoading={isLoading} />
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[var(--border-subtle)]">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-medium capitalize transition-colors cursor-pointer ${
              activeTab === tab
                ? 'text-[var(--text-primary)] border-b-2 border-[var(--accent-primary)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {tab}
            {tab === 'params' && queryParams.filter((p) => p.key).length > 0 && (
              <span className="ml-1 text-xs text-[var(--text-muted)]">
                ({queryParams.filter((p) => p.key).length})
              </span>
            )}
            {tab === 'headers' && headers.filter((h) => h.key).length > 0 && (
              <span className="ml-1 text-xs text-[var(--text-muted)]">
                ({headers.filter((h) => h.key).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="min-h-[120px]">
        {activeTab === 'params' && (
          <KeyValueEditor pairs={queryParams} onChange={setQueryParams} />
        )}
        {activeTab === 'headers' && (
          <KeyValueEditor pairs={headers} onChange={setHeaders} />
        )}
        {activeTab === 'body' && (
          <BodyEditor body={body} onChange={setBody} />
        )}
        {activeTab === 'auth' && (
          <div className="text-sm text-[var(--text-muted)] py-4">
            Auth configuration (Bearer, Basic, API Key) — coming soon
          </div>
        )}
      </div>
    </div>
  );
}
