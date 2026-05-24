import AIInsight from '../models/AIInsight.js';

export const getInsights = async (req, res, next) => {
  try {
    const insights = await AIInsight.find({ isActive: true }).sort({ createdAt: -1 }).limit(20);
    res.json({ success: true, data: insights });
  } catch (error) {
    next(error);
  }
};

export const getPredictions = async (req, res, next) => {
  try {
    const predictions = {
      nextWeekDefects: Math.floor(15 + Math.random() * 25),
      trend: Math.random() > 0.5 ? 'increasing' : 'decreasing',
      confidence: 0.82 + Math.random() * 0.12,
      forecast: Array.from({ length: 7 }, (_, i) => ({
        day: `Day ${i + 1}`,
        predicted: Math.floor(10 + Math.random() * 20),
        actual: i < 3 ? Math.floor(8 + Math.random() * 18) : null,
      })),
      maintenanceScore: Math.floor(60 + Math.random() * 35),
      riskLevel: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)],
    };

    res.json({ success: true, data: predictions });
  } catch (error) {
    next(error);
  }
};
