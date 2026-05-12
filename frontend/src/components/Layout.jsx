import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, User, Briefcase, BookOpen, BarChart3, LogOut, Zap, Search } from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/profile', icon: User, label: 'My Profile' },
  { to: '/job-finder', icon: Search, label: 'Job Finder', badge: 'NEW' },
  { to: '/jobs', icon: Briefcase, label: 'Job Matches' },
  { to: '/learning', icon: BookOpen, label: 'Learning Plan' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'CP';

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h1>CareerPilot</h1>
          <span>Career Intelligence Platform</span>
        </div>
        <nav className="sidebar-nav">
          {navItems.map(({ to, icon: Icon, label, badge }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              <Icon size={16} />
              <span style={{ flex: 1 }}>{label}</span>
              {badge && <span className="badge-new">{badge}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="avatar">{initials}</div>
            <div className="info">
              <div className="name">{user?.name || 'User'}</div>
              <div className="role">Member</div>
            </div>
            <button className="btn-icon" onClick={() => { logout(); navigate('/login'); }} title="Logout">
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
