import { motion } from 'framer-motion';

interface ServiceNodeProps {
  name: string;
  port: number;
  isActive: boolean;
}

export function ServiceNode({ name, port, isActive }: ServiceNodeProps) {
  return (
    <motion.div
      className="flex items-center gap-2 px-3 py-1.5 rounded-[var(--radius-sm)] border text-xs font-mono"
      style={{
        backgroundColor: isActive ? 'rgba(74, 222, 128, 0.08)' : 'var(--bg-elevated)',
        borderColor: isActive ? 'var(--status-passed)' : 'var(--border-subtle)',
        color: isActive ? 'var(--status-passed)' : 'var(--text-muted)',
      }}
      animate={
        isActive
          ? {
              boxShadow: [
                '0 0 0px rgba(74,222,128,0)',
                '0 0 12px rgba(74,222,128,0.3)',
                '0 0 0px rgba(74,222,128,0)',
              ],
            }
          : {}
      }
      transition={isActive ? { duration: 1.5, repeat: Infinity, ease: 'easeInOut' } : {}}
    >
      <span className="font-medium">{name}</span>
      <span className="text-[var(--text-muted)]">:{port}</span>
    </motion.div>
  );
}
