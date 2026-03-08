import { motion } from 'framer-motion';
import { usePipelineStore } from '@/stores/pipeline.store.js';
import { PIPELINE_STAGE_IDS } from '@apiviz/shared';

const dotColors: Record<string, string> = {
  idle: 'var(--status-idle)',
  checking: 'var(--status-checking)',
  passed: 'var(--status-passed)',
  failed: 'var(--status-failed)',
  skipped: 'var(--status-idle)',
};

export function ProgressDots() {
  const stages = usePipelineStore((s) => s.stages);

  // Find how far we've progressed
  const stageStatuses = PIPELINE_STAGE_IDS.map((id) => stages[id].status);
  const lastActiveIndex = stageStatuses.findLastIndex((s) => s !== 'idle');
  const hasFailed = stageStatuses.some((s) => s === 'failed');

  // Bar extends from start to the active dot
  const barWidth = lastActiveIndex >= 0 ? ((lastActiveIndex + 1) / PIPELINE_STAGE_IDS.length) * 100 : 0;
  const barColor = hasFailed ? 'var(--status-failed)' : 'var(--status-passed)';

  return (
    <div className="flex items-center justify-center gap-0 py-2">
      <div className="relative flex items-center gap-3">
        {PIPELINE_STAGE_IDS.map((id, i) => {
          const status = stages[id].status;
          return (
            <motion.div
              key={id}
              className="w-2.5 h-2.5 rounded-full z-10"
              style={{ backgroundColor: dotColors[status] }}
              animate={
                status === 'checking'
                  ? { scale: [1, 1.4, 1] }
                  : status === 'passed'
                    ? { scale: [1, 1.2, 1] }
                    : {}
              }
              transition={
                status === 'checking'
                  ? { duration: 0.8, repeat: Infinity, ease: 'easeInOut' }
                  : { duration: 0.2 }
              }
            />
          );
        })}

        {/* Background track */}
        <div
          className="absolute top-1/2 left-0 right-0 h-1 -translate-y-1/2 rounded-full"
          style={{ backgroundColor: 'var(--border-subtle)' }}
        />

        {/* Active bar */}
        <motion.div
          className="absolute top-1/2 left-0 h-1 -translate-y-1/2 rounded-full"
          style={{ backgroundColor: barColor }}
          animate={{ width: `${barWidth}%` }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}
