import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  FileText,
  ScanText,
  Mic,
  HelpCircle,
  Cpu,
  CreditCard,
  BarChart3,
  LifeBuoy,
  History,
  UserCog,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from 'lucide-react';
import { useAdminAuth } from '../contexts/AdminAuthContext';
import { Badge } from '../components/common/Badge';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/users', label: 'User Management', icon: Users },
  { to: '/login-analytics', label: 'Login & Sessions', icon: ShieldCheck },
  { to: '/resumes', label: 'Resume Management', icon: FileText },
  { to: '/screenings', label: 'Resume Screening', icon: ScanText },
  { to: '/interviews', label: 'AI Interviews', icon: Mic },
  { to: '/question-generator', label: 'Question Generator', icon: HelpCircle },
  { to: '/ai-monitoring', label: 'AI Usage & Telemetry', icon: Cpu },
  { to: '/payments', label: 'Payments & Ledger', icon: CreditCard },
  { to: '/analytics', label: 'Analytics & Reports', icon: BarChart3 },
  { to: '/support', label: 'Support & Feedback', icon: LifeBuoy },
  { to: '/audit-logs', label: 'Audit Logs & Security', icon: History },
  { to: '/roles', label: 'Admin Roles & Access', icon: UserCog, superAdminOnly: true },
  { to: '/settings', label: 'System Settings', icon: Settings },
];

export const AdminSidebar = ({ isCollapsed, toggleCollapsed }) => {
  const { user, adminRole, logout } = useAdminAuth();

  return (
    <aside
      className={`fixed top-0 left-0 h-screen bg-[#0B132B] text-slate-300 flex flex-col z-40 transition-all duration-300 border-r border-slate-800/80 shadow-xl ${
        isCollapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800/80">
        {!isCollapsed && (
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm shadow-md">
              N
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-sm text-white tracking-tight">NavAI</span>
                <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-blue-900/60 text-blue-300 border border-blue-700/50">
                  Mission Control
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono">Platform Admin</p>
            </div>
          </div>
        )}

        {isCollapsed && (
          <div className="mx-auto w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
            N
          </div>
        )}

        <button
          onClick={toggleCollapsed}
          className={`p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors ${
            isCollapsed ? 'hidden' : 'block'
          }`}
          title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1 no-scrollbar">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              title={isCollapsed ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm font-semibold'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                } ${isCollapsed ? 'justify-center px-2' : ''}`
              }
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {!isCollapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Admin User Profile Pill & Logout */}
      <div className="p-3 border-t border-slate-800/80 bg-[#080E20]">
        {!isCollapsed ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-semibold text-slate-200">
                {user?.email?.charAt(0).toUpperCase() || 'A'}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-medium text-slate-200 truncate" title={user?.email}>
                  {user?.email || 'Administrator'}
                </p>
                <div className="flex items-center gap-1 mt-0.5">
                  <Badge variant={adminRole || 'admin'} className="text-[10px] py-0 px-1.5">
                    {adminRole || 'admin'}
                  </Badge>
                </div>
              </div>
            </div>

            <button
              onClick={logout}
              title="Logout"
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={logout}
            title="Logout"
            className="w-full flex justify-center p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        )}
      </div>
    </aside>
  );
};
