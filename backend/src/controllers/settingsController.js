import User from '../models/User.js';
import { logActivity } from '../utils/activityLogger.js';

export const updateProfile = async (req, res, next) => {
  try {
    const { name, avatar } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, avatar },
      { new: true, runValidators: true }
    ).select('-password');

    await logActivity(req.user._id, 'update_profile', 'settings', 'Profile updated');
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

export const updateSettings = async (req, res, next) => {
  try {
    const { theme, notifications, aiSensitivity } = req.body;
    const update = {};

    if (theme) update['settings.theme'] = theme;
    if (notifications) update['settings.notifications'] = notifications;
    if (aiSensitivity !== undefined) update['settings.aiSensitivity'] = aiSensitivity;

    const user = await User.findByIdAndUpdate(req.user._id, update, {
      new: true,
    }).select('-password');

    await logActivity(req.user._id, 'update_settings', 'settings', 'Settings updated');
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

export const getUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
};
