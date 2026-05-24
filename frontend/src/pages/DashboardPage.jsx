import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Package, AlertTriangle, Gauge, Zap, Bell, TrendingUp } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../services/api';
import StatCard from '../components/ui/StatCard';
import ConveyorBelt from '../components/ConveyorBelt';
import ConfidenceMeter from '../components/ConfidenceMeter';
import Skeleton from '../components/ui/Skeleton';
import { formatDate } from '../utils/format';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [trends, setTrends] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [dashRes, trendRes, detectRes] = await Promise.all([
          api.get('/analytics/dashboard'),
          api.get('/analytics/defect-trends?days=7'),
          api.get('/detections?limit=8'),
        ]);
        setStats(dashRes.data.data);
        setTrends(trendRes.data.data || []);
        setActivity(detectRes.data.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
    const interval = setInterval(load, 20000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  const chartData = trends.map((t) => ({
    date: t.date?.slice(5) || '',
    defects: t.defects,
    total: t.total,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display">Command Center</h1>
        <p className="text-gray-500 text-sm">Real-time conveyor monitoring overview</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard icon={Package} label="Products Scanned" value={stats?.totalScanned || 0} color="accent" trend={12} />
        <StatCard icon={AlertTriangle} label="Defective" value={stats?.defectiveProducts || 0} color="danger" trend={-5} />
        <StatCard icon={Gauge} label="Accuracy" value={stats?.detectionAccuracy || 0} suffix="%" color="neon" />
        <StatCard icon={Zap} label="Speed" value={stats?.detectionSpeed || 0} suffix="ms" color="accent" />
        <StatCard icon={Bell} label="Active Alerts" value={stats?.activeAlerts || 0} color="warning" />
        <StatCard icon={TrendingUp} label="Today's Production" value={stats?.todayProduction || 0} color="neon" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-5">
            <h3 className="font-semibold mb-4">Live Conveyor Monitor</h3>
            <ConveyorBelt active />
          </div>

          <div className="glass-card p-5">
            <h3 className="font-semibold mb-4">Defect Trends (7 Days)</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorDefects" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ff3366" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#ff3366" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
                  <YAxis stroke="#6b7280" fontSize={12} />
                  <Tooltip contentStyle={{ background: '#111827', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
                  <Area type="monotone" dataKey="defects" stroke="#ff3366" fill="url(#colorDefects)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-card p-5 flex flex-col items-center">
            <h3 className="font-semibold mb-4 self-start">AI Status</h3>
            <ConfidenceMeter value={Math.round(stats?.aiConfidence || 94)} />
            <div className="mt-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-industrial-neon animate-pulse" />
              <span className="text-sm text-industrial-neon">{stats?.aiStatus === 'online' ? 'Model Online' : 'Checking...'}</span>
            </div>
          </div>

          <div className="glass-card p-5">
            <h3 className="font-semibold mb-4">Live Activity Feed</h3>
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {activity.map((item) => (
                <motion.div key={item._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-start gap-3 p-2 rounded-lg hover:bg-white/5">
                  <div className={`w-2 h-2 rounded-full mt-2 ${item.isAnomaly ? 'bg-industrial-danger animate-pulse' : 'bg-industrial-neon'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate">{item.fileName || item.sourceType}</p>
                    <p className="text-xs text-gray-500">{formatDate(item.createdAt)}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded ${item.isAnomaly ? 'bg-industrial-danger/20 text-industrial-danger' : 'bg-industrial-neon/20 text-industrial-neon'}`}>
                    {item.isAnomaly ? 'Anomaly' : 'OK'}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
