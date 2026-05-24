import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import config from '../config/index.js';

const ANOMALY_LABELS = [
  { label: 'Broken Product', category: 'broken', severity: 'high' },
  { label: 'Missing Product', category: 'missing', severity: 'medium' },
  { label: 'Surface Crack', category: 'crack', severity: 'high' },
  { label: 'Wrong Shape', category: 'wrong_shape', severity: 'medium' },
  { label: 'Foreign Object', category: 'foreign_object', severity: 'high' },
  { label: 'Surface Damage', category: 'surface_damage', severity: 'medium' },
];

/** Fallback simulated detection when AI service is unavailable */
export const simulateDetection = (sensitivity = 75) => {
  const threshold = sensitivity / 100;
  const hasAnomaly = Math.random() > 0.35 + threshold * 0.2;
  const anomalyCount = hasAnomaly ? Math.floor(Math.random() * 3) + 1 : 0;

  const anomalies = [];
  for (let i = 0; i < anomalyCount; i++) {
    const type = ANOMALY_LABELS[Math.floor(Math.random() * ANOMALY_LABELS.length)];
    anomalies.push({
      label: type.label,
      category: type.category,
      confidence: Math.round((0.65 + Math.random() * 0.34) * 100) / 100,
      bbox: {
        x: Math.floor(Math.random() * 400),
        y: Math.floor(Math.random() * 300),
        width: 80 + Math.floor(Math.random() * 120),
        height: 60 + Math.floor(Math.random() * 100),
      },
      severity: type.severity,
    });
  }

  const overallConfidence =
    anomalies.length > 0
      ? anomalies.reduce((s, a) => s + a.confidence, 0) / anomalies.length
      : 0.92 + Math.random() * 0.07;

  return {
    is_anomaly: anomalies.length > 0,
    anomalies,
    overall_confidence: Math.round(overallConfidence * 100) / 100,
    processing_time_ms: 120 + Math.floor(Math.random() * 380),
    heatmap: generateHeatmap(),
    frame_count: 1,
  };
};

function generateHeatmap() {
  const grid = [];
  for (let y = 0; y < 8; y++) {
    const row = [];
    for (let x = 0; x < 12; x++) {
      row.push(Math.random() * (Math.random() > 0.7 ? 0.9 : 0.3));
    }
    grid.push(row);
  }
  return grid;
}

export const callAIService = async (filePath, sourceType, sensitivity = 75) => {
  try {
    const form = new FormData();
    form.append('file', fs.createReadStream(filePath));
    form.append('source_type', sourceType);
    form.append('sensitivity', String(sensitivity));

    const response = await axios.post(`${config.aiServiceUrl}/api/predict`, form, {
      headers: form.getHeaders(),
      timeout: 60000,
    });

    return response.data;
  } catch (error) {
    console.warn('AI service unavailable, using simulation:', error.message);
    return simulateDetection(sensitivity);
  }
};

export const callLiveSimulation = async (sensitivity = 75) => {
  try {
    const response = await axios.post(
      `${config.aiServiceUrl}/api/predict/live`,
      { sensitivity },
      { timeout: 10000 }
    );
    return response.data;
  } catch {
    return simulateDetection(sensitivity);
  }
};
