import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

function AnimatedCounter({ value, suffix = '' }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const num = parseFloat(value) || 0;
    const duration = 1200;
    const steps = 40;
    const increment = num / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= num) {
        setCount(num);
        clearInterval(timer);
      } else setCount(Math.floor(current));
    }, duration / steps);
    return () => clearInterval(timer);
  }, [value]);
  return (
    <span>
      {typeof value === 'number' && value % 1 !== 0 ? count.toFixed(1) : count}
      {suffix}
    </span>
  );
}

export default function StatCard({ icon: Icon, label, value, suffix = '', trend, color = 'accent' }) {
  const colors = {
    accent: 'from-industrial-accent/20 to-cyan-500/5 text-industrial-accent',
    neon: 'from-industrial-neon/20 to-green-500/5 text-industrial-neon',
    danger: 'from-industrial-danger/20 to-red-500/5 text-industrial-danger',
    warning: 'from-industrial-warning/20 to-amber-500/5 text-industrial-warning',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card-hover p-5"
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2.5 rounded-xl bg-gradient-to-br ${colors[color]}`}>
          {Icon && <Icon className="w-5 h-5" />}
        </div>
        {trend && (
          <span className={`text-xs font-medium ${trend > 0 ? 'text-industrial-neon' : 'text-industrial-danger'}`}>
            {trend > 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <p className="text-2xl font-bold font-display">
        <AnimatedCounter value={value} suffix={suffix} />
      </p>
      <p className="text-sm text-gray-500 mt-1">{label}</p>
    </motion.div>
  );
}
