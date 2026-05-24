import { useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAppStore } from '../store/appStore';

export const useRealtime = (interval = 15000) => {
  const { showToast, soundEnabled } = useAppStore();

  const fetchUpdates = useCallback(async () => {
    try {
      const [alertsRes, notifRes] = await Promise.all([
        api.get('/alerts?isResolved=false&limit=5'),
        api.get('/notifications'),
      ]);

      const alerts = alertsRes.data.data || [];
      const { data: notifications, unreadCount } = notifRes.data;

      useAppStore.getState().setAlerts(alerts);
      useAppStore.getState().setNotifications(notifications, unreadCount);

      const newHigh = alerts.find((a) => a.severity === 'high' && !a._notified);
      if (newHigh) {
        showToast({ type: 'error', title: newHigh.title, message: newHigh.message });
        if (soundEnabled) {
          try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.frequency.value = 800;
            gain.gain.value = 0.1;
            osc.start();
            osc.stop(ctx.currentTime + 0.15);
          } catch {
            /* audio not available */
          }
        }
      }
    } catch {
      /* silent fail for polling */
    }
  }, [showToast, soundEnabled]);

  useEffect(() => {
    fetchUpdates();
    const id = setInterval(fetchUpdates, interval);
    return () => clearInterval(id);
  }, [fetchUpdates, interval]);
};
