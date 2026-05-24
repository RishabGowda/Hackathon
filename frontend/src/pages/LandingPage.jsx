import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  Scan,
  BarChart3,
  Shield,
  Zap,
  ArrowRight,
  CheckCircle,
  Star,
} from 'lucide-react';
import ConveyorBelt from '../components/ConveyorBelt';

const features = [
  { icon: Scan, title: 'AI Detection', desc: 'YOLO-powered vision detects cracks, breaks, foreign objects in real-time.' },
  { icon: BarChart3, title: 'Analytics', desc: 'Deep production insights with trend forecasting and defect categorization.' },
  { icon: Shield, title: 'Alert System', desc: 'Multi-severity alerts with sound notifications and instant resolution tracking.' },
  { icon: Zap, title: 'Live Simulation', desc: 'Camera simulation and conveyor monitoring without hardware setup.' },
];

const stats = [
  { label: 'Products Scanned', value: '2.4M+' },
  { label: 'Detection Accuracy', value: '99.2%' },
  { label: 'Avg Response', value: '245ms' },
  { label: 'Active Systems', value: '150+' },
];

const testimonials = [
  { name: 'Sarah Chen', role: 'Plant Manager, AutoTech', text: 'Reduced defect escape rate by 34% in the first quarter. The dashboard is incredibly intuitive.' },
  { name: 'Marcus Webb', role: 'QA Director, FoodPro', text: 'Best industrial AI platform we have deployed. Real-time alerts saved us from a major recall.' },
  { name: 'Elena Rodriguez', role: 'Operations Lead, PackFlow', text: 'The predictive insights module helped us schedule maintenance before failures occurred.' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <nav className="fixed top-0 w-full z-50 glass-card border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-8 h-8 text-industrial-accent" />
            <span className="font-display font-bold text-xl">ConveyorAI</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-gray-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#workflow" className="hover:text-white transition-colors">Workflow</a>
            <a href="#testimonials" className="hover:text-white transition-colors">Testimonials</a>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-secondary text-sm py-2">Sign In</Link>
            <Link to="/signup" className="btn-primary text-sm py-2">Get Started</Link>
          </div>
        </div>
      </nav>

      <section className="pt-32 pb-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern bg-[length:40px_40px] opacity-30" />
        <div className="max-w-7xl mx-auto relative">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-4xl mx-auto">
            <span className="inline-block px-4 py-1.5 rounded-full bg-industrial-accent/10 border border-industrial-accent/30 text-industrial-accent text-sm mb-6">
              Next-Gen Industrial AI
            </span>
            <h1 className="font-display text-5xl md:text-7xl font-bold mb-6 leading-tight">
              Conveyor Belt <span className="neon-text">Anomaly Detection</span>
            </h1>
            <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto">
              Monitor production lines with AI-powered computer vision. Detect defects, predict failures, and optimize quality in real-time.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/signup" className="btn-primary flex items-center gap-2">
                Start Free Trial <ArrowRight className="w-5 h-5" />
              </Link>
              <Link to="/login" className="btn-secondary">View Demo</Link>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mt-16 max-w-4xl mx-auto">
            <ConveyorBelt className="h-32" />
          </motion.div>
        </div>
      </section>

      <section className="py-12 border-y border-white/5 bg-industrial-900/30">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }} className="text-center">
              <p className="text-3xl font-bold font-display neon-text">{s.value}</p>
              <p className="text-sm text-gray-500 mt-1">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section id="features" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="font-display text-4xl font-bold text-center mb-4">Powerful Features</h2>
          <p className="text-gray-400 text-center mb-16 max-w-xl mx-auto">Enterprise-grade AI monitoring built for modern manufacturing</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <motion.div key={f.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }} className="glass-card-hover p-6">
                <f.icon className="w-10 h-10 text-industrial-accent mb-4" />
                <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-sm text-gray-400">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="workflow" className="py-24 px-6 bg-industrial-900/20">
        <div className="max-w-7xl mx-auto">
          <h2 className="font-display text-4xl font-bold text-center mb-16">How It Works</h2>
          <div className="grid md:grid-cols-4 gap-8">
            {['Upload Media', 'AI Analysis', 'Get Alerts', 'Optimize'].map((step, i) => (
              <div key={step} className="text-center relative">
                <div className="w-12 h-12 rounded-full bg-industrial-accent/20 border border-industrial-accent flex items-center justify-center mx-auto mb-4 font-display font-bold text-industrial-accent">
                  {i + 1}
                </div>
                <h3 className="font-semibold mb-2">{step}</h3>
                <p className="text-sm text-gray-500">
                  {['Images, videos, or live camera feed', 'YOLO detection with heatmaps', 'Real-time severity-based alerts', 'Analytics and AI insights'][i]}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="testimonials" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="font-display text-4xl font-bold text-center mb-16">Trusted by Industry Leaders</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="glass-card p-6">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-industrial-warning text-industrial-warning" />
                  ))}
                </div>
                <p className="text-gray-300 mb-4">&ldquo;{t.text}&rdquo;</p>
                <p className="font-semibold">{t.name}</p>
                <p className="text-sm text-gray-500">{t.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center glass-card p-12 gradient-border">
          <h2 className="font-display text-3xl font-bold mb-4">Ready to Transform Your Production Line?</h2>
          <p className="text-gray-400 mb-8">Join leading manufacturers using AI-powered quality control</p>
          <Link to="/signup" className="btn-primary inline-flex items-center gap-2">
            Get Started Now <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-white/5 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <Activity className="w-6 h-6 text-industrial-accent" />
            <span className="font-display font-bold">ConveyorAI</span>
          </div>
          <p className="text-sm text-gray-500">© 2026 ConveyorAI. Industrial Anomaly Detection Platform.</p>
          <div className="flex gap-4 text-sm text-gray-500">
            <span className="flex items-center gap-1"><CheckCircle className="w-4 h-4 text-industrial-neon" /> SOC2 Ready</span>
            <span className="flex items-center gap-1"><CheckCircle className="w-4 h-4 text-industrial-neon" /> GDPR Compliant</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
