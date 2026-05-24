import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ConveyorBelt from '../components/ConveyorBelt';

export default function LoginPage() {
  const [email, setEmail] = useState('admin@conveyor.ai');
  const [password, setPassword] = useState('admin123');
  const [showPass, setShowPass] = useState(false);
  const { login, isLoading, error } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await login(email, password);
    if (result.success) navigate('/dashboard');
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex flex-1 items-center justify-center p-12 bg-industrial-900/50">
        <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} className="max-w-lg w-full">
          <h2 className="font-display text-3xl font-bold mb-2 neon-text">Industrial AI Monitoring</h2>
          <p className="text-gray-400 mb-8">Real-time conveyor belt anomaly detection powered by computer vision.</p>
          <ConveyorBelt className="mb-6" />
          <div className="grid grid-cols-3 gap-4 mt-8">
            {['99.2% Accuracy', '<250ms Speed', '24/7 Monitor'].map((s) => (
              <div key={s} className="glass-card p-3 text-center text-sm text-gray-300">{s}</div>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="flex items-center gap-2 mb-8">
            <Activity className="w-10 h-10 text-industrial-accent" />
            <span className="font-display text-2xl font-bold">ConveyorAI</span>
          </div>

          <h1 className="text-2xl font-bold mb-2">Welcome back</h1>
          <p className="text-gray-500 mb-8">Sign in to your monitoring dashboard</p>

          {error && <div className="mb-4 p-3 rounded-lg bg-industrial-danger/10 border border-industrial-danger/30 text-sm text-industrial-danger">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 mb-1 block">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field pl-11" required />
              </div>
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1 block">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input type={showPass ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} className="input-field pl-11 pr-11" required />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                  {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={isLoading} className="btn-primary w-full flex items-center justify-center gap-2">
              {isLoading ? <LoadingSpinner size="sm" /> : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            No account? <Link to="/signup" className="text-industrial-accent hover:underline">Sign up</Link>
          </p>
          <p className="mt-4 text-center text-xs text-gray-600">Demo: admin@conveyor.ai / admin123</p>
        </motion.div>
      </div>
    </div>
  );
}
