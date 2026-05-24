import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import { useAppStore } from '../../store/appStore';

const icons = {
  error: AlertTriangle,
  success: CheckCircle,
  warning: AlertTriangle,
  info: Info,
};

export default function Toast() {
  const { toast } = useAppStore();
  const Icon = toast ? icons[toast.type] || Info : Info;

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ opacity: 0, x: 100 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 100 }}
          className="fixed top-4 right-4 z-[100] glass-card p-4 max-w-sm border-l-4 border-l-industrial-accent shadow-2xl"
        >
          <div className="flex gap-3">
            <Icon className="w-5 h-5 text-industrial-accent shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold text-sm">{toast.title}</p>
              {toast.message && <p className="text-xs text-gray-400 mt-1">{toast.message}</p>}
            </div>
            <button onClick={() => useAppStore.setState({ toast: null })} className="text-gray-500 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
