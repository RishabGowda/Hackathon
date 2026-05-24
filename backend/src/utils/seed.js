import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import DetectionLog from '../models/DetectionLog.js';
import Alert from '../models/Alert.js';
import AIInsight from '../models/AIInsight.js';
import ActivityLog from '../models/ActivityLog.js';
import Notification from '../models/Notification.js';

dotenv.config();

const ANOMALY_TYPES = [
  { label: 'Broken Product', category: 'broken', severity: 'high' },
  { label: 'Missing Product', category: 'missing', severity: 'medium' },
  { label: 'Surface Crack', category: 'crack', severity: 'high' },
  { label: 'Wrong Shape', category: 'wrong_shape', severity: 'medium' },
  { label: 'Foreign Object', category: 'foreign_object', severity: 'high' },
  { label: 'Surface Damage', category: 'surface_damage', severity: 'medium' },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/conveyor_anomaly');
    console.log('Connected to MongoDB');

    await Promise.all([
      User.deleteMany({}),
      DetectionLog.deleteMany({}),
      Alert.deleteMany({}),
      AIInsight.deleteMany({}),
      ActivityLog.deleteMany({}),
      Notification.deleteMany({}),
    ]);

    const admin = await User.create({
      name: 'System Admin',
      email: 'admin@conveyor.ai',
      password: 'admin123',
      role: 'admin',
    });

    const operator = await User.create({
      name: 'Line Operator',
      email: 'operator@conveyor.ai',
      password: 'operator123',
      role: 'operator',
    });

    const users = [admin, operator];

    for (let i = 0; i < 80; i++) {
      const user = users[i % 2];
      const isAnomaly = Math.random() > 0.65;
      const anomalyCount = isAnomaly ? Math.floor(Math.random() * 2) + 1 : 0;
      const anomalies = [];

      for (let j = 0; j < anomalyCount; j++) {
        const type = ANOMALY_TYPES[Math.floor(Math.random() * ANOMALY_TYPES.length)];
        anomalies.push({
          ...type,
          confidence: 0.7 + Math.random() * 0.28,
          bbox: { x: 100, y: 80, width: 120, height: 90 },
        });
      }

      const daysAgo = Math.floor(Math.random() * 30);
      const createdAt = new Date();
      createdAt.setDate(createdAt.getDate() - daysAgo);

      const detection = await DetectionLog.create({
        user: user._id,
        sourceType: ['image', 'video', 'live'][Math.floor(Math.random() * 3)],
        fileName: `sample_${i}.jpg`,
        status: 'completed',
        isAnomaly,
        anomalies,
        overallConfidence: isAnomaly ? 0.75 + Math.random() * 0.2 : 0.92 + Math.random() * 0.07,
        processingTimeMs: 150 + Math.floor(Math.random() * 350),
        createdAt,
      });

      if (isAnomaly && Math.random() > 0.3) {
        await Alert.create({
          user: user._id,
          detection: detection._id,
          title: `Anomaly: ${anomalies[0]?.label}`,
          message: `Detected with ${(detection.overallConfidence * 100).toFixed(0)}% confidence`,
          severity: anomalies[0]?.severity || 'medium',
          category: anomalies[0]?.category,
          isResolved: Math.random() > 0.6,
        });
      }
    }

    const insights = [
      {
        type: 'prediction',
        title: 'Defect Rate Forecast',
        description: 'Expected 18% increase in surface damage defects over the next 7 days based on historical patterns.',
        confidence: 0.87,
        priority: 'high',
        data: { trend: 'up', percentage: 18 },
      },
      {
        type: 'maintenance',
        title: 'Belt Tension Calibration',
        description: 'Recommend belt tension adjustment within 48 hours. Current vibration patterns indicate wear.',
        confidence: 0.91,
        priority: 'high',
        data: { component: 'belt', urgency: '48h' },
      },
      {
        type: 'root_cause',
        title: 'Lighting Variance Impact',
        description: 'Camera zone 3 shows 23% higher false positives during shift changes due to lighting changes.',
        confidence: 0.78,
        priority: 'medium',
        data: { zone: 3, factor: 'lighting' },
      },
      {
        type: 'recommendation',
        title: 'AI Sensitivity Optimization',
        description: 'Lowering sensitivity to 68% could reduce false positives by 12% while maintaining 96% recall.',
        confidence: 0.84,
        priority: 'medium',
        data: { suggestedSensitivity: 68 },
      },
      {
        type: 'forecast',
        title: 'Production Volume Projection',
        description: 'Projected 2,400 units/day next week with current conveyor speed settings.',
        confidence: 0.89,
        priority: 'low',
        data: { units: 2400 },
      },
    ];

    await AIInsight.insertMany(insights);

    await ActivityLog.insertMany([
      { user: admin._id, action: 'login', module: 'auth', details: 'Admin logged in' },
      { user: operator._id, action: 'detection', module: 'detection', details: 'Processed batch upload' },
      { user: operator._id, action: 'resolve_alert', module: 'alerts', details: 'Resolved belt anomaly alert' },
    ]);

    console.log('Seed completed!');
    console.log('Admin: admin@conveyor.ai / admin123');
    console.log('Operator: operator@conveyor.ai / operator123');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();
