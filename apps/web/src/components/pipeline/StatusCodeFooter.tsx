import { motion } from 'framer-motion';
import { usePipelineStore } from '@/stores/pipeline.store.js';

interface StatusCodeBadge {
  code: number;
  label: string;
  color: string;
}

const badges: StatusCodeBadge[] = [
  { code: 401, label: 'no token', color: 'var(--code-4xx)' },
  { code: 429, label: 'rate limited', color: 'var(--code-4xx)' },
  { code: 200, label: 'routed ok', color: 'var(--code-2xx)' },
  { code: 503, label: 'service down', color: 'var(--code-5xx)' },
];

function getActiveCode(finalStatus: number | null): number | null {
  if (!finalStatus) return null;
  // Map to the closest badge code
  if (finalStatus === 401) return 401;
  if (finalStatus === 429) return 429;
  if (finalStatus >= 200 && finalStatus < 300) return 200;
  if (finalStatus >= 500) return 503;
  if (finalStatus >= 400) return 401; // generic 4xx → 401 badge
  return null;
}

export function StatusCodeFooter() {
  const finalHttpStatus = usePipelineStore((s) => s.finalHttpStatus);
  const isRunning = usePipelineStore((s) => s.isRunning);
  const activeCode = getActiveCode(finalHttpStatus);

  return (
    <div className="flex items-center justify-start gap-3">
      {badges.map((badge) => {
        const isActive = !isRunning && activeCode === badge.code;

        return (
          <motion.div
            key={badge.code}
            className="flex flex-col items-center gap-1 px-4 py-2.5 rounded-[var(--radius-md)] border cursor-default"
            style={{
              backgroundColor: isActive ? `${badge.color}12` : 'var(--bg-surface)',
              borderColor: isActive ? badge.color : 'var(--border-subtle)',
              opacity: isActive ? 1 : 0.5,
            }}
            animate={
              isActive
                ? {
                    boxShadow: [
                      `0 0 0px ${badge.color}00`,
                      `0 0 16px ${badge.color}40`,
                      `0 0 0px ${badge.color}00`,
                    ],
                  }
                : { boxShadow: 'none' }
            }
            transition={isActive ? { duration: 2, repeat: Infinity, ease: 'easeInOut' } : {}}
          >
            <span
              className="text-lg font-mono font-bold"
              style={{ color: isActive ? badge.color : 'var(--text-muted)' }}
            >
              {badge.code}
            </span>
            <span
              className="text-[10px] font-mono"
              style={{ color: isActive ? badge.color : 'var(--text-muted)' }}
            >
              {badge.label}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}
