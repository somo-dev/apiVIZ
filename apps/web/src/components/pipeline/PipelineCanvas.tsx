import { usePipelineStore } from '@/stores/pipeline.store.js';
import { ClientNode } from './ClientNode.js';
import { GatewayBox } from './GatewayBox.js';
import { ServiceNode } from './ServiceNode.js';
import { PipelineEdge } from './PipelineEdge.js';
import { PipelineStatusBar } from './PipelineStatusBar.js';
import { ProgressDots } from './ProgressDots.js';
import { PipelineStageList } from './PipelineStageList.js';
import { StatusCodeFooter } from './StatusCodeFooter.js';

const SERVICES = [
  { name: 'user-service', port: 3001 },
  { name: 'order-service', port: 3002 },
  { name: 'product-service', port: 3003 },
];

export function PipelineCanvas() {
  const stages = usePipelineStore((s) => s.stages);
  const isRunning = usePipelineStore((s) => s.isRunning);
  const requestId = usePipelineStore((s) => s.requestId);

  // Determine which service is active based on routing metadata
  const routingMeta = stages.routing.metadata;
  const activeService = (routingMeta.targetService as string) ?? null;

  // Determine the connection status from client → gateway
  const firstStageStatus = stages.auth.status;
  const clientEdgeStatus =
    firstStageStatus === 'idle' ? 'idle' : firstStageStatus === 'checking' ? 'checking' : 'passed';

  // Connection from gateway → services
  const gatewayEdgeStatus = stages.routing.status;

  // If nothing has happened yet, show empty state
  if (!requestId) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <p className="text-[var(--text-muted)] text-sm">
            Send a request to see the pipeline visualization
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      {/* Main visualization: Client → Gateway → Services */}
      <div className="flex items-center justify-center gap-2">
        {/* Client */}
        <ClientNode />

        {/* Edge: Client → Gateway */}
        <PipelineEdge status={clientEdgeStatus} />

        {/* Gateway */}
        <GatewayBox />

        {/* Edge: Gateway → Services */}
        <PipelineEdge status={gatewayEdgeStatus} />

        {/* Services */}
        <div className="flex flex-col gap-2">
          {SERVICES.map((svc) => (
            <ServiceNode
              key={svc.name}
              name={svc.name}
              port={svc.port}
              isActive={
                activeService === svc.name &&
                (stages.routing.status === 'passed' || stages.routing.status === 'checking')
              }
            />
          ))}
        </div>
      </div>

      {/* Status bar */}
      <PipelineStatusBar />

      {/* Progress dots */}
      <ProgressDots />

      {/* Stage list */}
      <PipelineStageList />

      {/* Status code footer badges */}
      <StatusCodeFooter />
    </div>
  );
}
