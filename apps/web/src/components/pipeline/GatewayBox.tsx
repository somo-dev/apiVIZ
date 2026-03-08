import { usePipelineStore } from '@/stores/pipeline.store.js';
import { PipelineStageNode } from './PipelineStageNode.js';
import { PIPELINE_STAGE_IDS } from '@apiviz/shared';
import { motion } from 'framer-motion';

export function GatewayBox() {
  const stages = usePipelineStore((s) => s.stages);
  const isRunning = usePipelineStore((s) => s.isRunning);
  const finalHttpStatus = usePipelineStore((s) => s.finalHttpStatus);

  // Determine if we need to show an error overlay inside the gateway
  const failedStage = PIPELINE_STAGE_IDS.find((id) => stages[id].status === 'failed');
  const failedMeta = failedStage ? stages[failedStage] : null;

  let overlayMessage = '';
  if (failedStage === 'auth') {
    overlayMessage = '401 Unauthorized';
  } else if (failedStage === 'rateLimit') {
    overlayMessage = '429 Too Many Requests';
  } else if (failedStage === 'routing') {
    overlayMessage = '503 Service Unavailable';
  } else if (finalHttpStatus && finalHttpStatus >= 200 && finalHttpStatus < 300) {
    overlayMessage = `${finalHttpStatus} Created`;
  }

  return (
    <div className="relative flex flex-col items-center">
      {/* Gateway container */}
      <div
        className="relative rounded-[var(--radius-lg)] border border-[var(--border-subtle)] px-6 py-4"
        style={{
          backgroundColor: 'rgba(17, 24, 32, 0.8)',
          backgroundImage:
            'radial-gradient(circle at 1px 1px, var(--border-subtle) 0.5px, transparent 0.5px)',
          backgroundSize: '16px 16px',
          minWidth: 280,
        }}
      >
        {/* Label */}
        <div className="text-center mb-4">
          <span className="text-xs font-mono font-bold tracking-widest text-[var(--text-secondary)]">
            API GATEWAY
          </span>
        </div>

        {/* Stage nodes row */}
        <div className="flex items-center justify-center gap-3">
          {PIPELINE_STAGE_IDS.map((id) => (
            <PipelineStageNode key={id} stageId={id} status={stages[id].status} />
          ))}
        </div>

        {/* Error/success overlay message */}
        {overlayMessage && !isRunning && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 text-center rounded-[var(--radius-md)] py-2 px-4"
            style={{
              backgroundColor: failedStage
                ? 'rgba(244, 63, 94, 0.15)'
                : 'rgba(74, 222, 128, 0.15)',
              color: failedStage ? 'var(--status-failed)' : 'var(--status-passed)',
            }}
          >
            <span className="font-mono text-sm font-bold">{overlayMessage}</span>
          </motion.div>
        )}
      </div>
    </div>
  );
}
