import { useState } from 'react';
import { User, Bell, Palette, Sliders, Lock, Shield } from 'lucide-react';
import api from '../services/api';
import { useAuthStore } from '../store/authStore';
import { useAppStore } from '../store/appStore';

export default function SettingsPage() {
  const { user, updateUser } = useAuthStore();
  const { soundEnabled, setSoundEnabled } = useAppStore();
  const [profile, setProfile] = useState({ name: user?.name || '', avatar: user?.avatar || '' });
  const [settings, setSettings] = useState({
    theme: user?.settings?.theme || 'dark',
    aiSensitivity: user?.settings?.aiSensitivity ?? 75,
    notifications: user?.settings?.notifications || { email: true, sound: true, push: true },
  });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [message, setMessage] = useState('');
  const [users, setUsers] = useState([]);

  const saveProfile = async () => {
    const { data } = await api.put('/settings/profile', profile);
    updateUser(data.data);
    setMessage('Profile updated');
  };

  const saveSettings = async () => {
    const { data } = await api.put('/settings/preferences', settings);
    updateUser(data.data);
    setSoundEnabled(settings.notifications.sound);
    setMessage('Settings saved');
  };

  const updatePassword = async () => {
    await api.put('/auth/password', passwords);
    setPasswords({ currentPassword: '', newPassword: '' });
    setMessage('Password updated');
  };

  const loadUsers = async () => {
    if (user?.role !== 'admin') return;
    const { data } = await api.get('/settings/users');
    setUsers(data.data);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold font-display">Settings</h1>
        <p className="text-gray-500 text-sm">Manage your account and preferences</p>
      </div>

      {message && (
        <div className="p-3 rounded-lg bg-industrial-neon/10 border border-industrial-neon/30 text-industrial-neon text-sm">
          {message}
        </div>
      )}

      <div className="glass-card p-6 space-y-4">
        <h3 className="font-semibold flex items-center gap-2"><User className="w-5 h-5 text-industrial-accent" /> Profile</h3>
        <div>
          <label className="text-sm text-gray-400">Name</label>
          <input className="input-field mt-1" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
        </div>
        <div>
          <label className="text-sm text-gray-400">Email</label>
          <input className="input-field mt-1 opacity-60" value={user?.email || ''} disabled />
        </div>
        <button onClick={saveProfile} className="btn-primary">Save Profile</button>
      </div>

      <div className="glass-card p-6 space-y-4">
        <h3 className="font-semibold flex items-center gap-2"><Sliders className="w-5 h-5 text-industrial-accent" /> AI Sensitivity</h3>
        <input
          type="range"
          min="0"
          max="100"
          value={settings.aiSensitivity}
          onChange={(e) => setSettings({ ...settings, aiSensitivity: Number(e.target.value) })}
          className="w-full accent-industrial-accent"
        />
        <p className="text-sm text-gray-400">Current: {settings.aiSensitivity}% — Higher = more detections</p>
      </div>

      <div className="glass-card p-6 space-y-4">
        <h3 className="font-semibold flex items-center gap-2"><Bell className="w-5 h-5 text-industrial-accent" /> Notifications</h3>
        {['email', 'sound', 'push'].map((key) => (
          <label key={key} className="flex items-center justify-between">
            <span className="capitalize">{key} notifications</span>
            <input
              type="checkbox"
              checked={settings.notifications[key]}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  notifications: { ...settings.notifications, [key]: e.target.checked },
                })
              }
              className="w-5 h-5 accent-industrial-accent"
            />
          </label>
        ))}
      </div>

      <div className="glass-card p-6 space-y-4">
        <h3 className="font-semibold flex items-center gap-2"><Palette className="w-5 h-5 text-industrial-accent" /> Theme</h3>
        <select
          value={settings.theme}
          onChange={(e) => setSettings({ ...settings, theme: e.target.value })}
          className="input-field"
        >
          <option value="dark">Dark (Industrial)</option>
          <option value="light">Light</option>
        </select>
        <button onClick={saveSettings} className="btn-primary">Save Preferences</button>
      </div>

      <div className="glass-card p-6 space-y-4">
        <h3 className="font-semibold flex items-center gap-2"><Lock className="w-5 h-5 text-industrial-accent" /> Password</h3>
        <input
          type="password"
          placeholder="Current password"
          className="input-field"
          value={passwords.currentPassword}
          onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
        />
        <input
          type="password"
          placeholder="New password"
          className="input-field"
          value={passwords.newPassword}
          onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
        />
        <button onClick={updatePassword} className="btn-secondary">Update Password</button>
      </div>

      {user?.role === 'admin' && (
        <div className="glass-card p-6 space-y-4">
          <h3 className="font-semibold flex items-center gap-2">
            <Shield className="w-5 h-5 text-industrial-accent" /> User Management
          </h3>
          <button onClick={loadUsers} className="btn-secondary text-sm">Load Users</button>
          {users.map((u) => (
            <div key={u._id} className="flex justify-between p-3 rounded-lg bg-white/5 text-sm">
              <span>{u.name} ({u.email})</span>
              <span className="capitalize text-industrial-accent">{u.role}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
