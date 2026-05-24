import { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Scan,
  BarChart3,
  Bell,
  Brain,
  FileText,
  Settings,
  LogOut,
  Menu,
  X,
  Activity,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useAppStore } from '../store/appStore';
import { useRealtime } from '../hooks/useRealtime';
import Toast from '../components/ui/Toast';
import { formatTime } from '../utils/format';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/detection', icon: Scan, label: 'Detection' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/alerts', icon: Bell, label: 'Alerts' },
  { to: '/insights', icon: Brain, label: 'AI Insights' },
  { to: '/reports', icon: FileText, label: 'Reports' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function DashboardLayout() {
  const { user, logout, fetchMe } = useAuthStore();
  const { sidebarOpen, toggleSidebar, notifications, unreadCount } = useAppStore();
  const [time, setTime] = useState(new Date());
  const [notifOpen, setNotifOpen] = useState(false);
  const navigate = useNavigate();

  useRealtime(12000);

  useEffect(() => {
    fetchMe();
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, [fetchMe]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-industrial-950">
      <Toast />

      <AnimatePresence>
        {(sidebarOpen || window.innerWidth >= 1024) && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            className={`fixed lg:static inset-y-0 left-0 z-50 w-64 glass-card border-r border-white/5 flex flex-col ${
              !sidebarOpen && 'lg:flex hidden'
            }`}
          >
            <div className="p-5 border-b border-white/5">
              <div className="flex items-center gap-2">
                <Activity className="w-8 h-8 text-industrial-accent" />
                <div>
                  <h1 className="font-display font-bold text-lg neon-text">ConveyorAI</h1>
                  <p className="text-[10px] text-gray-500 uppercase tracking-widest">Industrial Monitor</p>
                </div>
              </div>
            </div>

            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {navItems.map(({ to, icon: Icon, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) => (isActive ? 'sidebar-link-active' : 'sidebar-link')}
                >
                  <Icon className="w-5 h-5" />
                  {label}
                </NavLink>
              ))}
            </nav>

            <div className="p-4 border-t border-white/5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-industrial-accent to-industrial-neon flex items-center justify-center font-bold text-industrial-950">
                  {user?.name?.[0] || 'U'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{user?.name}</p>
                  <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
                </div>
              </div>
              <button onClick={handleLogout} className="sidebar-link w-full text-industrial-danger">
                <LogOut className="w-5 h-5" />
                Logout
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-40 glass-card border-b border-white/5 px-4 lg:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button onClick={toggleSidebar} className="lg:hidden p-2 rounded-lg hover:bg-white/5">
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-industrial-neon/10 border border-industrial-neon/20">
              <span className="w-2 h-2 rounded-full bg-industrial-neon animate-pulse" />
              <span className="text-xs text-industrial-neon font-medium">AI Online</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden md:block font-mono text-sm text-gray-400">{formatTime(time)}</span>

            <div className="relative">
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative p-2 rounded-xl hover:bg-white/5 transition-colors"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-industrial-danger rounded-full text-[10px] flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 glass-card shadow-2xl z-50 max-h-96 overflow-y-auto">
                  <div className="p-3 border-b border-white/5 font-semibold text-sm">Notifications</div>
                  {notifications.length === 0 ? (
                    <p className="p-4 text-sm text-gray-500">No notifications</p>
                  ) : (
                    notifications.slice(0, 8).map((n) => (
                      <div key={n._id} className={`p-3 border-b border-white/5 text-sm ${!n.isRead ? 'bg-white/5' : ''}`}>
                        <p className="font-medium">{n.title}</p>
                        <p className="text-xs text-gray-500 mt-1">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          <Outlet />
        </main>
      </div>

      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={toggleSidebar} />
      )}
    </div>
  );
}
