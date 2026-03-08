import type { Socket } from 'socket.io';
import type { ServerToClientEvents, PipelineStageEvent, PipelineStageId, PipelineStageStatus } from '@apiviz/shared';

type AppSocket = Socket<Record<string, never>, ServerToClientEvents>;

export function createPipelineEmitter(socket: AppSocket, requestId: string) {
  return {
    emitStage(
      stage: PipelineStageId,
      status: PipelineStageStatus,
      metadata: Record<string, unknown> = {},
    ) {
      const event: PipelineStageEvent = {
        requestId,
        stage,
        status,
        timestamp: Date.now(),
        metadata,
      };
      socket.emit('pipeline:stage', event);
    },
  };
}
