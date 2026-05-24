import ActivityLog from '../models/ActivityLog.js';

export const logActivity = async (userId, action, module, details = '', metadata = {}) => {
  try {
    await ActivityLog.create({
      user: userId,
      action,
      module,
      details,
      metadata,
    });
  } catch (err) {
    console.error('Activity log error:', err.message);
  }
};
