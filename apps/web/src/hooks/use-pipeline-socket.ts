import { useEffect, useCallback } from 'react';
import { getSocket } from '@/services/socket.service.js';
import { usePipelineStore } from '@/stores/pipeline.store.js';
import { useResponseStore } from '@/stores/response.store.js';
import { useRequestStore } from '@/stores/request.store.js';
import type { RequestConfig } from '@apiviz/shared';

export function usePipelineSocket() {
  const { startPipeline, updateStage, completePipeline, failPipeline } = usePipelineStore();
  const { setResponse, setError } = useResponseStore();
  const { setLoading } = useRequestStore();

  useEffect(() => {
    const socket = getSocket();

    socket.on('pipeline:stage', (event) => {
      updateStage(event);
    });

    socket.on('pipeline:complete', (data) => {
      completePipeline(data.trace);
      setResponse(data.response);
      setLoading(false);
    });

    socket.on('pipeline:error', (data) => {
      failPipeline(data.error);
      setError(data.error);
      setLoading(false);
    });

    return () => {
      socket.off('pipeline:stage');
      socket.off('pipeline:complete');
      socket.off('pipeline:error');
    };
  }, [updateStage, completePipeline, failPipeline, setResponse, setError, setLoading]);

  const executeRequest = useCallback(
    (config: RequestConfig) => {
      const socket = getSocket();
      const requestId = crypto.randomUUID();

      startPipeline(requestId);
      setLoading(true);

      socket.emit('request:execute', { requestId, config });
    },
    [startPipeline, setLoading],
  );

  return { executeRequest };
}
