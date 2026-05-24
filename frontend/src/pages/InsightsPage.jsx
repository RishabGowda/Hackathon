import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Brain, TrendingUp, Wrench, Lightbulb, AlertCircle } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../services/api';
import Skeleton from '../components/ui/Skeleton';

const typeIcons = {
  prediction: TrendingUp,
  maintenance: Wrench,
  root_cause: AlertCircle,
  recommendation: Lightbulb,
  forecast: Brain,
};

export default function InsightsPage() {
  const [insights, setInsights] = useState([]);
  const [predictions, setPredictions] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/insights'), api.get('/insights/predictions')])
      .then(([insRes, predRes]) => {
        setInsights(insRes.data.data || []);
        setPredictions(predRes.data.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-40" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display">AI Insights</h1>
        <p className="text-gray-500 text-sm">Predictive analytics and smart recommendations</p>
      </div>

      {predictions && (
        <div className="grid md:grid-cols-4 gap-4">
          <div className="glass-card p-4">
            <p className="text-sm text-gray-500">Next Week Defects</p>
            <p className="text-3xl font-bold font-display text-industrial-danger">{predictions.nextWeekDefects}</p>
            <p className="text-xs text-gray-500 capitalize mt-1">Trend: {predictions.trend}</p>
          </div>
          <div className="glass-card p-4">
            <p className="text-sm text-gray-500">Forecast Confidence</p>
            <p className="text-3xl font-bold font-display text-industrial-accent">{(predictions.confidence * 100).toFixed(0)}%</p>
          </div>
          <div className="glass-card p-4">
            <p className="text-sm text-gray-500">Maintenance Score</p>
            <p className="text-3xl font-bold font-display text-industrial-neon">{predictions.maintenanceScore}</p>
          </div>
          <div className="glass-card p-4">
            <p className="text-sm text-gray-500">Risk Level</p>
            <p className={`text-3xl font-bold font-display capitalize ${
              predictions.riskLevel === 'high' ? 'text-industrial-danger' : predictions.riskLevel === 'medium' ? 'text-industrial-warning' : 'text-industrial-neon'
            }`}>{predictions.riskLevel}</p>
          </div>
        </div>
      )}

      {predictions?.forecast && (
        <div className="glass-card p-5">
          <h3 className="font-semibold mb-4">Defect Forecast</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={predictions.forecast}>
                <XAxis dataKey="day" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip contentStyle={{ background: '#111827', border: '1px solid rgba(255,255,255,0.1)' }} />
                <Line type="monotone" dataKey="predicted" stroke="#00d4ff" strokeWidth={2} name="Predicted" strokeDasharray="5 5" />
                <Line type="monotone" dataKey="actual" stroke="#00ff9d" strokeWidth={2} name="Actual" connectNulls={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        {insights.map((insight, i) => {
          const Icon = typeIcons[insight.type] || Brain;
          return (
            <motion.div
              key={insight._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card-hover p-5"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-industrial-accent/10">
                  <Icon className="w-6 h-6 text-industrial-accent" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold">{insight.title}</h3>
                    <span className="text-xs px-2 py-0.5 rounded bg-white/5 capitalize">{insight.priority}</span>
                  </div>
                  <p className="text-sm text-gray-400">{insight.description}</p>
                  <div className="mt-3 flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-industrial-accent to-industrial-neon rounded-full"
                        style={{ width: `${(insight.confidence || 0) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-500">{((insight.confidence || 0) * 100).toFixed(0)}%</span>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
