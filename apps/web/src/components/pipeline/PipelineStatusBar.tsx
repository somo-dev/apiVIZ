import { motion, AnimatePresence } from 'framer-motion';
import { usePipelineStore } from '@/stores/pipeline.store.js';

const labelStyles: Record<string, { bg: string; color: string }> = {
  pass: { bg: 'rgba(74, 222, 128, 0.15)', color: 'var(--status-passed)' },
  ok: { bg: 'rgba(74, 222, 128, 0.15)', color: 'var(--status-passed)' },
  fail: { bg: 'rgba(244, 63, 94, 0.15)', color: 'var(--status-failed)' },
  blocked: { bg: 'rgba(244, 63, 94, 0.15)', color: 'var(--status-failed)' },
  checking: { bg: 'rgba(245, 158, 11, 0.15)', color: 'var(--status-checking)' },
};

export function PipelineStatusBar() {
  const statusMessage = usePipelineStore((s) => s.statusMessage);
  const statusLabel = usePipelineStore((s) => s.statusLabel);
  const isRunning = usePipelineStore((s) => s.isRunning);

  if (!statusMessage && !isRunning) return null;

  const style = labelStyles[statusLabel] ?? labelStyles.checking;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={statusMessage}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        className="flex items-center justify-between px-4 py-2.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
      >
        <div className="flex items-center gap-2">
          {/* Status dot */}
          <motion.div
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: style.color }}
            animate={
              statusLabel === 'checking'
                ? { opacity: [1, 0.4, 1] }
                : {}
            }
            transition={
              statusLabel === 'checking'
                ? { duration: 1, repeat: Infinity, ease: 'easeInOut' }
                : {}
            }
          />
          <div className="flex flex-col">
            <span className="text-sm font-medium text-[var(--text-primary)]">
              {statusMessage.split('\n')[0]}
            </span>
            {statusMessage.includes('\n') && (
              <span className="text-xs text-[var(--text-muted)]">
                {statusMessage.split('\n')[1]}
              </span>
            )}
          </div>
        </div>

        {/* Badge */}
        {statusLabel && (
          <span
            className="px-2.5 py-1 rounded-[var(--radius-sm)] text-xs font-mono font-semibold"
            style={{
              backgroundColor: style.bg,
              color: style.color,
            }}
          >
            {statusLabel}
          </span>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
