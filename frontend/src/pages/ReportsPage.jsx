import { useEffect, useState } from 'react';
import { FileText, Download, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../services/api';
import { formatDate } from '../utils/format';
import { exportReportPDF, downloadCSV } from '../utils/export';
import { useAppStore } from '../store/appStore';
import Skeleton from '../components/ui/Skeleton';

export default function ReportsPage() {
  const [reports, setReports] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const { showToast } = useAppStore();

  const loadData = async () => {
    setLoading(true);
    try {
      const [reportsRes, logsRes] = await Promise.all([
        api.get('/reports'),
        api.get(`/reports/activity-logs?page=${page}&search=${search}`),
      ]);
      setReports(reportsRes.data.data || []);
      setLogs(logsRes.data.data || []);
      setPagination(logsRes.data.pagination || {});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [page, search]);

  const generateReport = async (type) => {
    setGenerating(true);
    try {
      const { data } = await api.post('/reports/generate', {
        type,
        title: `${type.charAt(0).toUpperCase() + type.slice(1)} Report`,
        startDate: new Date(Date.now() - 30 * 86400000).toISOString(),
        endDate: new Date().toISOString(),
      });
      exportReportPDF(data.data.title, data.data.summary, data.data.summary?.detections || []);
      showToast({ type: 'success', title: 'Report Generated', message: 'PDF downloaded' });
      loadData();
    } catch {
      showToast({ type: 'error', title: 'Failed', message: 'Could not generate report' });
    } finally {
      setGenerating(false);
    }
  };

  const exportCSV = async () => {
    const res = await api.get('/reports/export/csv', { responseType: 'text' });
    downloadCSV(res.data);
    showToast({ type: 'success', title: 'CSV Exported' });
  };

  const reportTypes = [
    { type: 'detection', label: 'Detection Summary' },
    { type: 'production', label: 'Production Report' },
    { type: 'operator', label: 'Operator Activity' },
    { type: 'ai_performance', label: 'AI Performance' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display">Reports</h1>
        <p className="text-gray-500 text-sm">Generate and export production reports</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {reportTypes.map((r) => (
          <button
            key={r.type}
            onClick={() => generateReport(r.type)}
            disabled={generating}
            className="glass-card-hover p-5 text-left"
          >
            <FileText className="w-8 h-8 text-industrial-accent mb-3" />
            <p className="font-semibold">{r.label}</p>
            <p className="text-xs text-gray-500 mt-1">Generate PDF</p>
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <button onClick={exportCSV} className="btn-secondary flex items-center gap-2 text-sm">
          <Download className="w-4 h-4" /> Export Detections CSV
        </button>
      </div>

      <div className="glass-card p-5">
        <h3 className="font-semibold mb-4">Recent Reports</h3>
        {loading ? (
          <Skeleton className="h-32" />
        ) : reports.length === 0 ? (
          <p className="text-gray-500 text-sm">No reports generated yet</p>
        ) : (
          <div className="space-y-2">
            {reports.map((r) => (
              <div key={r._id} className="flex items-center justify-between p-3 rounded-lg hover:bg-white/5">
                <div>
                  <p className="font-medium">{r.title}</p>
                  <p className="text-xs text-gray-500">{r.type} · {formatDate(r.createdAt)}</p>
                </div>
                <span className="text-xs px-2 py-1 rounded bg-industrial-neon/10 text-industrial-neon">{r.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">Activity Logs</h3>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search logs..."
              className="input-field pl-9 py-2 w-48"
            />
          </div>
        </div>
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {logs.map((log) => (
            <div key={log._id} className="flex items-center gap-4 p-3 rounded-lg hover:bg-white/5 text-sm">
              <span className="text-industrial-accent font-mono text-xs w-24">{log.module}</span>
              <span className="flex-1">{log.action} — {log.details}</span>
              <span className="text-gray-500 text-xs">{log.user?.name}</span>
              <span className="text-gray-600 text-xs">{formatDate(log.createdAt)}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-center gap-4 mt-4">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="p-2 rounded hover:bg-white/5 disabled:opacity-30">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-sm text-gray-500">Page {page} of {pagination.pages || 1}</span>
          <button disabled={page >= (pagination.pages || 1)} onClick={() => setPage(page + 1)} className="p-2 rounded hover:bg-white/5 disabled:opacity-30">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
