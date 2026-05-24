import Report from '../models/Report.js';
import DetectionLog from '../models/DetectionLog.js';
import Alert from '../models/Alert.js';
import ActivityLog from '../models/ActivityLog.js';
import { logActivity } from '../utils/activityLogger.js';

export const generateReport = async (req, res, next) => {
  try {
    const { type, title, startDate, endDate } = req.body;
    const isAdmin = req.user.role === 'admin';
    const match = isAdmin ? {} : { user: req.user._id };

    const dateFilter = {};
    if (startDate) dateFilter.$gte = new Date(startDate);
    if (endDate) dateFilter.$lte = new Date(endDate);
    if (Object.keys(dateFilter).length) match.createdAt = dateFilter;

    const [detections, alerts, activities] = await Promise.all([
      DetectionLog.find(match).sort({ createdAt: -1 }).limit(500),
      Alert.find(isAdmin ? (dateFilter.createdAt ? { createdAt: dateFilter } : {}) : { user: req.user._id }).limit(200),
      ActivityLog.find(isAdmin ? {} : { user: req.user._id }).sort({ createdAt: -1 }).limit(100),
    ]);

    const summary = {
      totalDetections: detections.length,
      anomalies: detections.filter((d) => d.isAnomaly).length,
      passRate:
        detections.length > 0
          ? (((detections.length - detections.filter((d) => d.isAnomaly).length) / detections.length) * 100).toFixed(1)
          : 100,
      alerts: alerts.length,
      activities: activities.length,
      generatedAt: new Date().toISOString(),
    };

    const report = await Report.create({
      user: req.user._id,
      title: title || `${type} Report`,
      type: type || 'detection',
      dateRange: { start: startDate, end: endDate },
      summary: { ...summary, detections: detections.slice(0, 50), alerts: alerts.slice(0, 20) },
      status: 'ready',
    });

    await logActivity(req.user._id, 'generate_report', 'reports', `Generated ${type} report`);

    res.json({ success: true, data: report });
  } catch (error) {
    next(error);
  }
};

export const getReports = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { user: req.user._id };
    const reports = await Report.find(filter).sort({ createdAt: -1 }).limit(50);
    res.json({ success: true, data: reports });
  } catch (error) {
    next(error);
  }
};

export const exportCSV = async (req, res, next) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const filter = isAdmin ? {} : { user: req.user._id };
    const detections = await DetectionLog.find(filter).sort({ createdAt: -1 }).limit(1000);

    const headers = ['ID', 'Date', 'Source', 'Anomaly', 'Confidence', 'Anomalies Count', 'Processing Ms'];
    const rows = detections.map((d) =>
      [
        d._id,
        d.createdAt.toISOString(),
        d.sourceType,
        d.isAnomaly,
        d.overallConfidence,
        d.anomalies.length,
        d.processingTimeMs,
      ].join(',')
    );

    const csv = [headers.join(','), ...rows].join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=detections.csv');
    res.send(csv);
  } catch (error) {
    next(error);
  }
};

export const getActivityLogs = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 30;
    const skip = (page - 1) * limit;
    const isAdmin = req.user.role === 'admin';

    const filter = isAdmin ? {} : { user: req.user._id };
    if (req.query.search) {
      filter.$or = [
        { action: { $regex: req.query.search, $options: 'i' } },
        { module: { $regex: req.query.search, $options: 'i' } },
        { details: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    const [logs, total] = await Promise.all([
      ActivityLog.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('user', 'name email'),
      ActivityLog.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: logs,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};
