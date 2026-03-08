import { motion } from 'framer-motion';
import { Check, X, Loader } from 'lucide-react';
import type { PipelineStageStatus } from '@apiviz/shared';
import { PIPELINE_STAGE_LABELS, type PipelineStageId } from '@apiviz/shared';

interface PipelineStageNodeProps {
  stageId: PipelineStageId;
  status: PipelineStageStatus;
}

const statusConfig: Record<
  PipelineStageStatus,
  {
    bg: string;
    border: string;
    glow: string;
    textColor: string;
    icon: React.ReactNode | null;
  }
> = {
  idle: {
    bg: 'rgba(74, 85, 104, 0.15)',
    border: 'var(--status-idle)',
    glow: 'none',
    textColor: 'var(--text-muted)',
    icon: null,
  },
  checking: {
    bg: 'rgba(245, 158, 11, 0.12)',
    border: 'var(--status-checking)',
    glow: '0 0 20px var(--status-checking-glow)',
    textColor: 'var(--status-checking)',
    icon: <Loader size={18} />,
  },
  passed: {
    bg: 'rgba(74, 222, 128, 0.12)',
    border: 'var(--status-passed)',
    glow: '0 0 20px var(--status-passed-glow)',
    textColor: 'var(--status-passed)',
    icon: <Check size={18} strokeWidth={3} />,
  },
  failed: {
    bg: 'rgba(244, 63, 94, 0.12)',
    border: 'var(--status-failed)',
    glow: '0 0 20px var(--status-failed-glow)',
    textColor: 'var(--status-failed)',
    icon: <X size={18} strokeWidth={3} />,
  },
  skipped: {
    bg: 'rgba(74, 85, 104, 0.1)',
    border: 'var(--status-idle)',
    glow: 'none',
    textColor: 'var(--text-muted)',
    icon: null,
  },
};

// Short abbreviations for the gateway box view (matching screenshot)
const stageAbbrev: Record<PipelineStageId, string> = {
  auth: 'AU',
  rateLimit: 'RL',
  routing: 'RT',
  transform: 'TX',
};

export function PipelineStageNode({ stageId, status }: PipelineStageNodeProps) {
  const config = statusConfig[status];
  const label = PIPELINE_STAGE_LABELS[stageId];

  return (
    <div className="flex flex-col items-center gap-1.5">
      <motion.div
        className="relative flex items-center justify-center rounded-[var(--radius-md)] border-2"
        style={{
          width: 48,
          height: 48,
          backgroundColor: config.bg,
          borderColor: config.border,
          boxShadow: config.glow,
          color: config.textColor,
        }}
        animate={
          status === 'checking'
            ? {
                boxShadow: [
                  '0 0 8px var(--status-checking-glow)',
                  '0 0 24px var(--status-checking-glow)',
                  '0 0 8px var(--status-checking-glow)',
                ],
              }
            : status === 'passed'
              ? { scale: [1, 1.08, 1] }
              : status === 'failed'
                ? { x: [0, -3, 3, -3, 3, 0] }
                : {}
        }
        transition={
          status === 'checking'
            ? { duration: 1.2, repeat: Infinity, ease: 'easeInOut' }
            : status === 'passed'
              ? { duration: 0.3, ease: 'easeOut' }
              : status === 'failed'
                ? { duration: 0.4, ease: 'easeInOut' }
                : {}
        }
      >
        {config.icon ? (
          <motion.div
            animate={status === 'checking' ? { rotate: 360 } : {}}
            transition={
              status === 'checking' ? { duration: 1, repeat: Infinity, ease: 'linear' } : {}
            }
          >
            {config.icon}
          </motion.div>
        ) : (
          <span className="font-mono text-xs font-bold">{stageAbbrev[stageId]}</span>
        )}
      </motion.div>
      <span
        className="text-[10px] font-mono font-medium"
        style={{ color: status === 'idle' ? 'var(--text-muted)' : config.textColor }}
      >
        {label}
      </span>
    </div>
  );
}
