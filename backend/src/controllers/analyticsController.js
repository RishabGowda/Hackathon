import * as analyticsService from '../services/analyticsService.js';

const isAdmin = (user) => user.role === 'admin';

export const getDashboard = async (req, res, next) => {
  try {
    const stats = await analyticsService.getDashboardStats(
      req.user._id,
      isAdmin(req.user)
    );
    res.json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
};

export const getDefectTrends = async (req, res, next) => {
  try {
    const days = parseInt(req.query.days) || 7;
    const data = await analyticsService.getDailyDefectTrends(
      days,
      req.user._id,
      isAdmin(req.user)
    );
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getProduction = async (req, res, next) => {
  try {
    const months = parseInt(req.query.months) || 6;
    const data = await analyticsService.getMonthlyProduction(
      months,
      req.user._id,
      isAdmin(req.user)
    );
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getCategories = async (req, res, next) => {
  try {
    const data = await analyticsService.getDefectCategories(
      req.user._id,
      isAdmin(req.user)
    );
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getAccuracy = async (req, res, next) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const data = await analyticsService.getAccuracyTrends(
      days,
      req.user._id,
      isAdmin(req.user)
    );
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getSeverity = async (req, res, next) => {
  try {
    const data = await analyticsService.getSeverityAnalysis(
      req.user._id,
      isAdmin(req.user)
    );
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getAnalyticsSummary = async (req, res, next) => {
  try {
    const admin = isAdmin(req.user);
    const [dashboard, trends, production, categories, accuracy, severity] =
      await Promise.all([
        analyticsService.getDashboardStats(req.user._id, admin),
        analyticsService.getDailyDefectTrends(7, req.user._id, admin),
        analyticsService.getMonthlyProduction(6, req.user._id, admin),
        analyticsService.getDefectCategories(req.user._id, admin),
        analyticsService.getAccuracyTrends(30, req.user._id, admin),
        analyticsService.getSeverityAnalysis(req.user._id, admin),
      ]);

    res.json({
      success: true,
      data: { dashboard, trends, production, categories, accuracy, severity },
    });
  } catch (error) {
    next(error);
  }
};
