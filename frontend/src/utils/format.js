export const formatNumber = (num) => {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num?.toLocaleString() ?? '0';
};

export const formatPercent = (val) => `${(val ?? 0).toFixed(1)}%`;

export const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

export const formatTime = (date) =>
  new Date(date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

export const severityColor = (severity) => {
  const map = {
    low: 'text-blue-400 bg-blue-400/10 border-blue-400/30',
    medium: 'text-industrial-warning bg-industrial-warning/10 border-industrial-warning/30',
    high: 'text-industrial-danger bg-industrial-danger/10 border-industrial-danger/30',
  };
  return map[severity] || map.medium;
};

export const categoryLabel = (cat) => {
  const labels = {
    broken: 'Broken',
    missing: 'Missing',
    crack: 'Crack',
    wrong_shape: 'Wrong Shape',
    foreign_object: 'Foreign Object',
    surface_damage: 'Surface Damage',
  };
  return labels[cat] || cat;
};
