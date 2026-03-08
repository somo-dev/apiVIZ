import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, Loader } from 'lucide-react';
import { usePipelineStore } from '@/stores/pipeline.store.js';
import { PIPELINE_STAGE_IDS, PIPELINE_STAGE_LABELS, type PipelineStageStatus } from '@apiviz/shared';

const statusTextColor: Record<PipelineStageStatus, string> = {
  idle: 'var(--text-muted)',
  checking: 'var(--status-checking)',
  passed: 'var(--status-passed)',
  failed: 'var(--status-failed)',
  skipped: 'var(--text-muted)',
};

function StageIcon({ status }: { status: PipelineStageStatus }) {
  if (status === 'passed') {
    return (
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className="w-7 h-7 rounded-full flex items-center justify-center"
        style={{ backgroundColor: 'rgba(74, 222, 128, 0.15)', color: 'var(--status-passed)' }}
      >
        <Check size={14} strokeWidth={3} />
      </motion.div>
    );
  }

  if (status === 'failed') {
    return (
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className="w-7 h-7 rounded-full flex items-center justify-center"
        style={{ backgroundColor: 'rgba(244, 63, 94, 0.15)', color: 'var(--status-failed)' }}
      >
        <X size={14} strokeWidth={3} />
      </motion.div>
    );
  }

  if (status === 'checking') {
    return (
      <motion.div
        className="w-7 h-7 rounded-full flex items-center justify-center"
        style={{
          backgroundColor: 'rgba(245, 158, 11, 0.15)',
          color: 'var(--status-checking)',
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      >
        <Loader size={14} />
      </motion.div>
    );
  }

  // idle / skipped
  return (
    <div
      className="w-7 h-7 rounded-full flex items-center justify-center"
      style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-muted)' }}
    >
      <span className="text-[10px] font-mono font-bold">—</span>
    </div>
  );
}

export function PipelineStageList() {
  const stages = usePipelineStore((s) => s.stages);

  return (
    <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
      {/* Header */}
      <div className="px-4 py-2.5 border-b border-[var(--border-subtle)]">
        <span className="text-xs font-mono font-bold tracking-widest text-[var(--text-secondary)]">
          PIPELINE STAGES
        </span>
      </div>

      {/* Stage rows */}
      <div className="divide-y divide-[var(--border-subtle)]">
        {PIPELINE_STAGE_IDS.map((id) => {
          const stage = stages[id];
          return (
            <div
              key={id}
              className="flex items-center justify-between px-4 py-3 transition-colors"
              style={{
                opacity: stage.status === 'idle' || stage.status === 'skipped' ? 0.5 : 1,
              }}
            >
              <div className="flex items-center gap-3">
                <StageIcon status={stage.status} />
                <span
                  className="text-sm font-semibold"
                  style={{
                    color:
                      stage.status === 'idle' || stage.status === 'skipped'
                        ? 'var(--text-muted)'
                        : 'var(--text-primary)',
                  }}
                >
                  {PIPELINE_STAGE_LABELS[id]}
                </span>
              </div>

              <span
                className="text-xs font-mono font-medium"
                style={{ color: statusTextColor[stage.status] }}
              >
                {stage.status === 'idle' ? '' : stage.status}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
