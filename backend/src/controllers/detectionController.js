import DetectionLog from '../models/DetectionLog.js';
import Alert from '../models/Alert.js';
import Notification from '../models/Notification.js';
import { callAIService, callLiveSimulation } from '../services/aiService.js';
import { logActivity } from '../utils/activityLogger.js';

const mapAIResponse = (aiResult) => ({
  isAnomaly: aiResult.is_anomaly ?? aiResult.isAnomaly ?? false,
  anomalies: (aiResult.anomalies || []).map((a) => ({
    label: a.label,
    category: a.category,
    confidence: a.confidence,
    bbox: a.bbox,
    severity: a.severity || 'medium',
  })),
  overallConfidence: aiResult.overall_confidence ?? aiResult.overallConfidence ?? 0,
  processingTimeMs: aiResult.processing_time_ms ?? aiResult.processingTimeMs ?? 0,
  heatmapData: aiResult.heatmap ?? aiResult.heatmapData ?? null,
  frameCount: aiResult.frame_count ?? aiResult.frameCount ?? 1,
});

const createAlertFromDetection = async (detection, userId) => {
  if (!detection.isAnomaly) return;

  const topAnomaly = detection.anomalies[0];
  const severity = topAnomaly?.severity || 'medium';

  const alert = await Alert.create({
    user: userId,
    detection: detection._id,
    title: `Anomaly Detected: ${topAnomaly?.label || 'Unknown'}`,
    message: `Confidence: ${(detection.overallConfidence * 100).toFixed(1)}% - ${detection.anomalies.length} issue(s) found`,
    severity,
    category: topAnomaly?.category || 'anomaly',
  });

  await Notification.create({
    user: userId,
    title: alert.title,
    message: alert.message,
    type: severity === 'high' ? 'error' : 'warning',
    link: `/alerts`,
  });

  return alert;
};

export const uploadAndDetect = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const sourceType = req.body.sourceType || (req.file.mimetype.startsWith('video') ? 'video' : 'image');
    const sensitivity = req.user.settings?.aiSensitivity ?? 75;

    const detection = await DetectionLog.create({
      user: req.user._id,
      sourceType,
      fileName: req.file.originalname,
      filePath: req.file.path,
      status: 'processing',
    });

    const aiResult = await callAIService(req.file.path, sourceType, sensitivity);
    const mapped = mapAIResponse(aiResult);

    Object.assign(detection, {
      ...mapped,
      status: 'completed',
    });
    await detection.save();

    await createAlertFromDetection(detection, req.user._id);
    await logActivity(req.user._id, 'detection', 'detection', `Processed ${sourceType}: ${req.file.originalname}`);

    res.json({ success: true, data: detection });
  } catch (error) {
    next(error);
  }
};

export const liveDetect = async (req, res, next) => {
  try {
    const sensitivity = req.user.settings?.aiSensitivity ?? 75;

    const detection = await DetectionLog.create({
      user: req.user._id,
      sourceType: 'live',
      fileName: 'live-simulation',
      status: 'processing',
    });

    const aiResult = await callLiveSimulation(sensitivity);
    const mapped = mapAIResponse(aiResult);

    Object.assign(detection, {
      ...mapped,
      status: 'completed',
    });
    await detection.save();

    if (detection.isAnomaly) {
      await createAlertFromDetection(detection, req.user._id);
    }

    res.json({ success: true, data: detection });
  } catch (error) {
    next(error);
  }
};

export const getDetections = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const isAdmin = req.user.role === 'admin';

    const filter = isAdmin ? {} : { user: req.user._id };
    if (req.query.isAnomaly !== undefined) {
      filter.isAnomaly = req.query.isAnomaly === 'true';
    }
    if (req.query.sourceType) filter.sourceType = req.query.sourceType;

    const [detections, total] = await Promise.all([
      DetectionLog.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('user', 'name email'),
      DetectionLog.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: detections,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

export const getDetectionById = async (req, res, next) => {
  try {
    const detection = await DetectionLog.findById(req.params.id).populate('user', 'name email');
    if (!detection) {
      return res.status(404).json({ success: false, message: 'Detection not found' });
    }

    if (req.user.role !== 'admin' && detection.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.json({ success: true, data: detection });
  } catch (error) {
    next(error);
  }
};
