import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, CheckCircle, Filter, AlertTriangle } from 'lucide-react';
import api from '../services/api';
import { formatDate, severityColor } from '../utils/format';
import { useAppStore } from '../store/appStore';
import Skeleton from '../components/ui/Skeleton';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [stats, setStats] = useState(null);
  const [filter, setFilter] = useState({ severity: '', isResolved: 'false' });
  const [loading, setLoading] = useState(true);
  const { showToast } = useAppStore();

  const loadAlerts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filter.severity) params.append('severity', filter.severity);
      if (filter.isResolved) params.append('isResolved', filter.isResolved);
      const [alertsRes, statsRes] = await Promise.all([
        api.get(`/alerts?${params}`),
        api.get('/alerts/stats'),
      ]);
      setAlerts(alertsRes.data.data || []);
      setStats(statsRes.data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAlerts();
    const interval = setInterval(loadAlerts, 10000);
    return () => clearInterval(interval);
  }, [filter]);

  const resolveAlert = async (id) => {
    await api.patch(`/alerts/${id}/resolve`);
    showToast({ type: 'success', title: 'Alert Resolved', message: 'Marked as resolved' });
    loadAlerts();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display">Alert Management</h1>
        <p className="text-gray-500 text-sm">Monitor and resolve production anomalies</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Alerts', value: stats?.total || 0, color: 'text-industrial-accent' },
          { label: 'Unresolved', value: stats?.unresolved || 0, color: 'text-industrial-warning' },
          { label: 'High Severity', value: stats?.high || 0, color: 'text-industrial-danger' },
        ].map((s) => (
          <div key={s.label} className="glass-card p-4 text-center">
            <p className={`text-3xl font-bold font-display ${s.color}`}>{s.value}</p>
            <p className="text-sm text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <Filter className="w-5 h-5 text-gray-500 self-center" />
        <select
          value={filter.severity}
          onChange={(e) => setFilter({ ...filter, severity: e.target.value })}
          className="input-field w-auto py-2"
        >
          <option value="">All Severities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <select
          value={filter.isResolved}
          onChange={(e) => setFilter({ ...filter, isResolved: e.target.value })}
          className="input-field w-auto py-2"
        >
          <option value="false">Unresolved</option>
          <option value="true">Resolved</option>
          <option value="">All</option>
        </select>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-20" />)}
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.length === 0 ? (
            <div className="glass-card p-12 text-center text-gray-500">
              <Bell className="w-12 h-12 mx-auto mb-4 opacity-50" />
              No alerts found
            </div>
          ) : (
            alerts.map((alert) => (
              <motion.div
                key={alert._id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className={`glass-card p-4 flex items-start gap-4 ${!alert.isResolved && alert.severity === 'high' ? 'border-industrial-danger/30' : ''}`}
              >
                <div className={`p-2 rounded-lg ${severityColor(alert.severity)}`}>
                  {alert.severity === 'high' ? (
                    <AlertTriangle className="w-5 h-5 animate-pulse" />
                  ) : (
                    <Bell className="w-5 h-5" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold">{alert.title}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded border capitalize ${severityColor(alert.severity)}`}>
                      {alert.severity}
                    </span>
                    {alert.isResolved && (
                      <span className="text-xs text-industrial-neon flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" /> Resolved
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-400 mt-1">{alert.message}</p>
                  <p className="text-xs text-gray-600 mt-2">{formatDate(alert.createdAt)}</p>
                </div>
                {!alert.isResolved && (
                  <button
                    onClick={() => resolveAlert(alert._id)}
                    className="btn-secondary text-sm py-2 shrink-0"
                  >
                    Resolve
                  </button>
                )}
              </motion.div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
