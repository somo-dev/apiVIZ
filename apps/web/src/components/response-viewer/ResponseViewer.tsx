import { useResponseStore } from '@/stores/response.store.js';
import { StatusLine } from './StatusLine.js';
import { ResponseBody } from './ResponseBody.js';
import { ResponseHeaders } from './ResponseHeaders.js';

const tabs = ['body', 'headers', 'timing'] as const;

export function ResponseViewer() {
  const { response, error, activeTab, setActiveTab } = useResponseStore();

  if (error) {
    return (
      <div className="p-4">
        <div className="p-4 bg-[var(--status-failed)]10 border border-[var(--status-failed)]40 rounded-[var(--radius-md)]">
          <p className="text-sm text-[var(--status-failed)] font-medium">Request Failed</p>
          <p className="text-sm text-[var(--text-secondary)] mt-1">{error}</p>
        </div>
      </div>
    );
  }

  if (!response) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-[var(--text-muted)] text-sm">
          Send a request to see the response
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 p-4">
      <StatusLine response={response} />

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
          </button>
        ))}
      </div>

      <div>
        {activeTab === 'body' && (
          <ResponseBody
            body={response.body}
            contentType={response.headers['content-type']}
          />
        )}
        {activeTab === 'headers' && (
          <ResponseHeaders headers={response.headers} />
        )}
        {activeTab === 'timing' && (
          <div className="space-y-2 p-4">
            {Object.entries(response.timing).map(([key, value]) => (
              <div key={key} className="flex justify-between text-sm">
                <span className="text-[var(--text-secondary)] capitalize">{key}</span>
                <span className="font-mono text-[var(--text-primary)]">{value}ms</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
