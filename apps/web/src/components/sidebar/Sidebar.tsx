import { useUiStore } from '@/stores/ui.store.js';
import { FolderOpen, History, Settings } from 'lucide-react';

export function Sidebar() {
  const { sidebarOpen, sidebarWidth } = useUiStore();

  if (!sidebarOpen) return null;

  return (
    <aside
      className="flex flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)]"
      style={{ width: sidebarWidth }}
    >
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-[var(--border-subtle)]">
        <span className="text-lg font-bold font-mono text-[var(--accent-primary)]">API</span>
        <span className="text-lg font-bold font-mono text-[var(--text-primary)]">Viz</span>
      </div>

      {/* Collections placeholder */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="flex items-center gap-2 px-2 py-1.5 text-sm text-[var(--text-secondary)]">
          <FolderOpen size={16} />
          <span className="font-medium">Collections</span>
        </div>
        <p className="px-2 py-4 text-xs text-[var(--text-muted)]">
          No collections yet. Create one to organize your requests.
        </p>
      </div>

      {/* Footer nav */}
      <div className="border-t border-[var(--border-subtle)] p-2 space-y-0.5">
        <button className="flex items-center gap-2 w-full px-3 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] rounded-[var(--radius-sm)] transition-colors cursor-pointer">
          <History size={16} />
          History
        </button>
        <button className="flex items-center gap-2 w-full px-3 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] rounded-[var(--radius-sm)] transition-colors cursor-pointer">
          <Settings size={16} />
          Settings
        </button>
      </div>
    </aside>
  );
}
