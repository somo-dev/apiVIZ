import { useState } from 'react';
import { Sidebar } from '@/components/sidebar/Sidebar.js';
import { RequestBuilder } from '@/components/request-builder/RequestBuilder.js';
import { ResponseViewer } from '@/components/response-viewer/ResponseViewer.js';
import { PipelineCanvas } from '@/components/pipeline/PipelineCanvas.js';
import { useRequestStore } from '@/stores/request.store.js';
import { useResponseStore } from '@/stores/response.store.js';
import { usePipelineStore } from '@/stores/pipeline.store.js';
import { useUiStore } from '@/stores/ui.store.js';
import { usePipelineSocket } from '@/hooks/use-pipeline-socket.js';
import { PanelLeftClose, PanelLeftOpen, Activity, FileJson } from 'lucide-react';
import { Badge } from '@/components/ui/Badge.js';

export function AppShell() {
  const { getConfig } = useRequestStore();
  const { sidebarOpen, toggleSidebar } = useUiStore();
  const { executeRequest } = usePipelineSocket();
  const requestId = usePipelineStore((s) => s.requestId);
  const response = useResponseStore((s) => s.response);

  const [bottomTab, setBottomTab] = useState<'pipeline' | 'response'>('pipeline');

  const handleSend = () => {
    const config = getConfig();
    if (!config.url) return;
    executeRequest(config);
    setBottomTab('pipeline');
  };

  // Show token status badge matching screenshot
  const auth = useRequestStore((s) => s.auth);
  const hasToken = auth.type !== 'none';

  return (
    <div className="flex h-screen bg-[var(--bg-base)]">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="flex items-center gap-2">
            <button
              onClick={toggleSidebar}
              className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] rounded-[var(--radius-sm)] transition-colors cursor-pointer"
            >
              {sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
            </button>
            <span className="text-sm text-[var(--text-muted)]">Untitled Request</span>
          </div>

          {/* Token status badge (matching screenshot top-right) */}
          <Badge color={hasToken ? 'var(--status-passed)' : 'var(--code-4xx)'}>
            {hasToken ? 'token ✓' : 'no token'}
          </Badge>
        </div>

        {/* Main content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Request builder (top) */}
          <div className="border-b border-[var(--border-subtle)] overflow-auto">
            <RequestBuilder onSend={handleSend} />
          </div>

          {/* Bottom tabs: Pipeline | Response */}
          <div className="flex items-center border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <button
              onClick={() => setBottomTab('pipeline')}
              className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                bottomTab === 'pipeline'
                  ? 'text-[var(--text-primary)] border-b-2 border-[var(--accent-primary)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Activity size={14} />
              Pipeline
            </button>
            <button
              onClick={() => setBottomTab('response')}
              className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                bottomTab === 'response'
                  ? 'text-[var(--text-primary)] border-b-2 border-[var(--accent-primary)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <FileJson size={14} />
              Response
              {response && (
                <span
                  className="ml-1 text-xs font-mono"
                  style={{
                    color:
                      response.status >= 400
                        ? 'var(--status-failed)'
                        : 'var(--status-passed)',
                  }}
                >
                  {response.status}
                </span>
              )}
            </button>
          </div>

          {/* Bottom content */}
          <div className="flex-1 overflow-auto">
            {bottomTab === 'pipeline' ? <PipelineCanvas /> : <ResponseViewer />}
          </div>
        </div>
      </div>
    </div>
  );
}
