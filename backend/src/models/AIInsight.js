import mongoose from 'mongoose';

const aiInsightSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['prediction', 'maintenance', 'root_cause', 'recommendation', 'forecast'],
      required: true,
    },
    title: { type: String, required: true },
    description: { type: String, required: true },
    confidence: { type: Number, default: 0 },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    data: { type: mongoose.Schema.Types.Mixed, default: {} },
    validUntil: { type: Date },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('AIInsight', aiInsightSchema);
