import mongoose from 'mongoose';

const anomalySchema = new mongoose.Schema({
  label: { type: String, required: true },
  category: {
    type: String,
    enum: ['broken', 'missing', 'crack', 'wrong_shape', 'foreign_object', 'surface_damage', 'normal'],
    required: true,
  },
  confidence: { type: Number, required: true },
  bbox: { x: Number, y: Number, width: Number, height: Number },
  severity: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
});

const detectionLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    sourceType: { type: String, enum: ['image', 'video', 'live'], required: true },
    fileName: { type: String, default: '' },
    filePath: { type: String, default: '' },
    status: { type: String, enum: ['processing', 'completed', 'failed'], default: 'processing' },
    isAnomaly: { type: Boolean, default: false },
    anomalies: [anomalySchema],
    overallConfidence: { type: Number, default: 0 },
    processingTimeMs: { type: Number, default: 0 },
    heatmapData: { type: mongoose.Schema.Types.Mixed, default: null },
    frameCount: { type: Number, default: 1 },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

detectionLogSchema.index({ createdAt: -1 });
detectionLogSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model('DetectionLog', detectionLogSchema);
