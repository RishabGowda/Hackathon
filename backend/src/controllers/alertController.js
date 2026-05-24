import Alert from '../models/Alert.js';
import { logActivity } from '../utils/activityLogger.js';

export const getAlerts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const isAdmin = req.user.role === 'admin';

    const filter = isAdmin ? {} : { user: req.user._id };
    if (req.query.severity) filter.severity = req.query.severity;
    if (req.query.isResolved !== undefined) {
      filter.isResolved = req.query.isResolved === 'true';
    }

    const [alerts, total] = await Promise.all([
      Alert.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('detection', 'fileName sourceType')
        .populate('user', 'name email'),
      Alert.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: alerts,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

export const resolveAlert = async (req, res, next) => {
  try {
    const alert = await Alert.findById(req.params.id);
    if (!alert) {
      return res.status(404).json({ success: false, message: 'Alert not found' });
    }

    if (req.user.role !== 'admin' && alert.user?.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    alert.isResolved = true;
    alert.resolvedAt = new Date();
    alert.resolvedBy = req.user._id;
    await alert.save();

    await logActivity(req.user._id, 'resolve_alert', 'alerts', `Resolved alert: ${alert.title}`);

    res.json({ success: true, data: alert });
  } catch (error) {
    next(error);
  }
};

export const getAlertStats = async (req, res, next) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const match = isAdmin ? {} : { user: req.user._id };

    const [total, unresolved, high] = await Promise.all([
      Alert.countDocuments(match),
      Alert.countDocuments({ ...match, isResolved: false }),
      Alert.countDocuments({ ...match, isResolved: false, severity: 'high' }),
    ]);

    res.json({
      success: true,
      data: { total, unresolved, high },
    });
  } catch (error) {
    next(error);
  }
};
