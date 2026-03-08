import { motion } from 'framer-motion';
import type { PipelineStageStatus } from '@apiviz/shared';

interface PipelineEdgeProps {
  status: PipelineStageStatus;
  direction?: 'horizontal' | 'vertical';
}

export function PipelineEdge({ status, direction = 'horizontal' }: PipelineEdgeProps) {
  const isHorizontal = direction === 'horizontal';
  const width = isHorizontal ? 32 : 2;
  const height = isHorizontal ? 2 : 20;

  const lineColor =
    status === 'passed'
      ? 'var(--status-passed)'
      : status === 'failed'
        ? 'var(--status-failed)'
        : status === 'checking'
          ? 'var(--status-checking)'
          : 'var(--border-subtle)';

  return (
    <div
      className="flex items-center justify-center"
      style={{ width: isHorizontal ? 32 : 8, height: isHorizontal ? 8 : 20 }}
    >
      <svg width={width + 8} height={height + 8} className="overflow-visible">
        {/* Base line */}
        <line
          x1={isHorizontal ? 0 : (width + 8) / 2}
          y1={isHorizontal ? (height + 8) / 2 : 0}
          x2={isHorizontal ? width + 8 : (width + 8) / 2}
          y2={isHorizontal ? (height + 8) / 2 : height + 8}
          stroke={lineColor}
          strokeWidth={2}
          strokeDasharray={status === 'checking' || status === 'idle' ? '4 4' : 'none'}
          strokeOpacity={status === 'idle' ? 0.3 : 0.8}
        />
        {/* Animated flow dot for checking state */}
        {status === 'checking' && (
          <motion.circle
            r={3}
            fill={lineColor}
            animate={
              isHorizontal
                ? { cx: [0, width + 8], cy: [(height + 8) / 2, (height + 8) / 2] }
                : { cx: [(width + 8) / 2, (width + 8) / 2], cy: [0, height + 8] }
            }
            transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
          />
        )}
      </svg>
    </div>
  );
}
