import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    type: {
      type: String,
      enum: ['detection', 'production', 'operator', 'ai_performance', 'custom'],
      required: true,
    },
    dateRange: {
      start: { type: Date },
      end: { type: Date },
    },
    summary: { type: mongoose.Schema.Types.Mixed, default: {} },
    filePath: { type: String, default: '' },
    status: { type: String, enum: ['generating', 'ready', 'failed'], default: 'generating' },
  },
  { timestamps: true }
);

export default mongoose.model('Report', reportSchema);
