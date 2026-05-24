import { motion } from 'framer-motion';

export default function ConveyorBelt({ active = true, className = '' }) {
  return (
    <div className={`relative overflow-hidden rounded-xl bg-industrial-800/50 border border-white/5 ${className}`}>
      <div className="absolute inset-0 bg-grid-pattern bg-[length:20px_20px] opacity-50" />
      <div className="relative h-24 flex items-center">
        <motion.div
          className="absolute inset-y-0 left-0 w-full flex items-center gap-8"
          animate={active ? { x: ['-100%', '0%'] } : {}}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
        >
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className={`w-14 h-14 rounded-lg shrink-0 flex items-center justify-center border ${
                i % 5 === 0
                  ? 'bg-industrial-danger/20 border-industrial-danger/40'
                  : 'bg-industrial-accent/10 border-industrial-accent/20'
              }`}
            >
              <div className="w-8 h-8 rounded bg-gradient-to-br from-gray-600 to-gray-800" />
            </div>
          ))}
        </motion.div>
        <div className="absolute left-1/2 top-0 bottom-0 w-1 bg-industrial-accent/60 shadow-[0_0_15px_#00d4ff]" />
        <div className="absolute left-1/2 -translate-x-1/2 -top-1 px-2 py-0.5 bg-industrial-accent/20 rounded text-[10px] text-industrial-accent font-mono">
          SCAN
        </div>
      </div>
      {active && (
        <motion.div
          className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-industrial-accent to-transparent"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}
    </div>
  );
}
