import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Download, Filter } from 'lucide-react';
import api from '../services/api';
import Skeleton from '../components/ui/Skeleton';
import { exportChartAsPNG, exportReportPDF, downloadCSV } from '../utils/export';

const COLORS = ['#00d4ff', '#00ff9d', '#ff3366', '#ffaa00', '#8b5cf6', '#ec4899'];

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [days, setDays] = useState(7);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/analytics/summary?days=${days}`)
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, [days]);

  const handleExportCSV = async () => {
    const res = await api.get('/reports/export/csv', { responseType: 'text' });
    downloadCSV(res.data, 'analytics-export.csv');
  };

  const handleExportPDF = () => {
    exportReportPDF('Analytics Report', data?.dashboard || {}, []);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid md:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-72" />)}
        </div>
      </div>
    );
  }

  const trends = data?.trends || [];
  const production = data?.production || [];
  const categories = data?.categories || [];
  const accuracy = data?.accuracy || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display">Analytics</h1>
          <p className="text-gray-500 text-sm">Production insights and defect analysis</p>
        </div>
        <div className="flex items-center gap-2">
          <select value={days} onChange={(e) => setDays(Number(e.target.value))} className="input-field w-auto py-2">
            <option value={7}>7 Days</option>
            <option value={14}>14 Days</option>
            <option value={30}>30 Days</option>
          </select>
          <button onClick={handleExportCSV} className="btn-secondary flex items-center gap-2 text-sm py-2">
            <Download className="w-4 h-4" /> CSV
          </button>
          <button onClick={handleExportPDF} className="btn-secondary flex items-center gap-2 text-sm py-2">
            <Download className="w-4 h-4" /> PDF
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div id="chart-trends" className="glass-card p-5">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Filter className="w-4 h-4 text-industrial-accent" /> Daily Defect Trends
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trends}>
                <XAxis dataKey="date" stroke="#6b7280" fontSize={11} tickFormatter={(v) => v?.slice(5)} />
                <YAxis stroke="#6b7280" fontSize={11} />
                <Tooltip contentStyle={{ background: '#111827', border: '1px solid rgba(255,255,255,0.1)' }} />
                <Legend />
                <Bar dataKey="total" fill="#00d4ff" name="Total" radius={[4, 4, 0, 0]} />
                <Bar dataKey="defects" fill="#ff3366" name="Defects" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <button onClick={() => exportChartAsPNG('chart-trends')} className="text-xs text-industrial-accent mt-2 hover:underline">
            Export as PNG
          </button>
        </div>

        <div id="chart-production" className="glass-card p-5">
          <h3 className="font-semibold mb-4">Monthly Production</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={production}>
                <XAxis dataKey="month" stroke="#6b7280" fontSize={11} />
                <YAxis stroke="#6b7280" fontSize={11} />
                <Tooltip contentStyle={{ background: '#111827', border: '1px solid rgba(255,255,255,0.1)' }} />
                <Bar dataKey="production" fill="#00ff9d" name="Production" />
                <Bar dataKey="defects" fill="#ffaa00" name="Defects" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-5">
          <h3 className="font-semibold mb-4">Defect Categories</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categories} dataKey="count" nameKey="category" cx="50%" cy="50%" outerRadius={80} label>
                  {categories.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#111827', border: '1px solid rgba(255,255,255,0.1)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-5">
          <h3 className="font-semibold mb-4">Accuracy & AI Confidence</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={accuracy}>
                <XAxis dataKey="date" stroke="#6b7280" fontSize={11} tickFormatter={(v) => v?.slice(5)} />
                <YAxis stroke="#6b7280" fontSize={11} domain={[80, 100]} />
                <Tooltip contentStyle={{ background: '#111827', border: '1px solid rgba(255,255,255,0.1)' }} />
                <Line type="monotone" dataKey="accuracy" stroke="#00d4ff" strokeWidth={2} dot={false} name="Accuracy %" />
                <Line type="monotone" dataKey="confidence" stroke="#00ff9d" strokeWidth={2} dot={false} name="AI Confidence" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="glass-card p-5">
        <h3 className="font-semibold mb-4">Severity Analysis</h3>
        <div className="grid grid-cols-3 gap-4">
          {(data?.severity || []).map((s) => (
            <div key={s.severity} className="text-center p-4 rounded-xl bg-white/5">
              <p className="text-2xl font-bold capitalize">{s.severity}</p>
              <p className="text-3xl font-display mt-2">{s.count}</p>
              <p className="text-xs text-gray-500">alerts</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
