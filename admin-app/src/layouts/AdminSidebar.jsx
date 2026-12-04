import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  Cpu,
  CreditCard,
  BarChart3,
  LifeBuoy,
  History,
  UserCog,
  Settings,
  LogOut,
  X,
} from 'lucide-react';
import { useAdminAuth } from '../contexts/AdminAuthContext';
import { Badge } from '../components/common/Badge';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/users', label: 'User Management', icon: Users },
  { to: '/login-analytics', label: 'Login & Sessions', icon: ShieldCheck },
  { to: '/ai-monitoring', label: 'AI Usage & Telemetry', icon: Cpu },
  { to: '/payments', label: 'Payments & Ledger', icon: CreditCard },
  { to: '/analytics', label: 'Analytics & Reports', icon: BarChart3 },
  { to: '/support', label: 'Support & Feedback', icon: LifeBuoy },
  { to: '/audit-logs', label: 'Audit Logs & Security', icon: History },
  { to: '/roles', label: 'Admin Roles & Access', icon: UserCog, superAdminOnly: true },
  { to: '/settings', label: 'System Settings', icon: Settings },
];

export const AdminSidebar = ({ isCollapsed, toggleCollapsed, isMobileOpen, closeMobile }) => {
  const { user, adminRole, logout } = useAdminAuth();

  const visibleNavItems = NAV_ITEMS.filter(
    (item) => !item.superAdminOnly || adminRole === 'super_admin'
  );

  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-[#17221B]/40 dark:bg-black/60 backdrop-blur-sm z-40 md:hidden"
          onClick={closeMobile}
        />
      )}
      <aside
        className={`fixed top-0 left-0 h-screen bg-[#FFFFFF] dark:bg-[#0A0A0A] text-[#171615] dark:text-[#F5F3F0] flex flex-col z-50 transition-all duration-300 ease-in-out border-r border-[#DDE3DD] dark:border-white/10 shadow-[4px_0_24px_rgba(23,34,27,0.02)] dark:shadow-[4px_0_24px_rgba(0,0,0,0.6)] ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 w-72 max-w-[85vw] ${isCollapsed ? 'md:w-16' : 'md:w-64'}`}
      >
        {/* Brand Header (Matched with User App SidebarNavigation) */}
        <div className={`flex items-center px-4 pt-5 pb-4 border-b border-[#DDE3DD] dark:border-white/10 ${isCollapsed ? 'justify-center flex-col gap-3 px-2' : 'justify-between'}`}>
          <div className={`flex items-center gap-2.5 ${isCollapsed ? 'justify-center' : ''}`}>
            <svg viewBox="0 0 32 32" className="w-6 h-6 flex-shrink-0" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M16 3L28 9.5V22.5L16 29L4 22.5V9.5L16 3Z" stroke="#17221B" strokeWidth="1.25" strokeLinejoin="round" className="opacity-40 dark:stroke-white dark:opacity-60" />
              <path d="M16 3V16M16 16L28 22.5M16 16L4 22.5" stroke="#2F6B4F" strokeWidth="1.5" strokeLinecap="round" className="dark:stroke-[#FF7028]" />
              <polygon points="16,3 28,9.5 16,16" fill="#2F6B4F" fillOpacity="0.12" className="dark:fill-[#FF7028]" />
              <polygon points="4,9.5 16,16 4,22.5" fill="#D8E8DC" fillOpacity="0.45" className="dark:fill-[#FF9B32]/20" />
              <circle cx="16" cy="16" r="2.2" fill="#E7B65A" className="dark:fill-[#FFD078]" />
            </svg>
            {!isCollapsed && (
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-sm text-[#17221B] dark:text-[#F5F3F0] tracking-tight">
                    Nav<span className="text-[#2F6B4F] dark:text-[#FF7028]">AI</span>
                  </span>
                  <span className="text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded-full bg-[#D8E8DC] dark:bg-[#171514] text-[#2F6B4F] dark:text-[#FFD078] border border-[#2F6B4F]/20 dark:border-[#FF7028]/30">
                    Admin
                  </span>
                </div>
                <p className="text-[10px] text-[#66615C] dark:text-[#8E8B85] font-mono">Mission Control</p>
              </div>
            )}
          </div>

          {/* Mobile Close Button */}
          <button
            onClick={closeMobile}
            className="md:hidden p-1.5 rounded-xl text-[#667168] dark:text-[#8E8B85] hover:text-[#17221B] dark:hover:text-[#F5F3F0] hover:bg-[#D8E8DC]/40 dark:hover:bg-white/10 transition-colors"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Desktop Collapse / Expand Toggle Button (ChatGPT style matching User App) */}
          <button
            onClick={toggleCollapsed}
            className="hidden md:flex items-center justify-center p-1.5 rounded-lg text-[#667168] dark:text-[#8E8B85] hover:text-[#17221B] dark:hover:text-[#F5F3F0] hover:bg-[#D8E8DC]/40 dark:hover:bg-white/10 transition-colors"
            title={isCollapsed ? 'Open sidebar' : 'Close sidebar'}
          >
            {isCollapsed ? (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M9 3v18" />
                <path d="M13 15l3-3-3-3" />
              </svg>
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M9 3v18" />
                <path d="M14 9l-3 3 3 3" />
              </svg>
            )}
          </button>
        </div>

        {/* Navigation List */}
        <nav className={`flex-1 overflow-y-auto py-3 space-y-1 no-scrollbar ${isCollapsed ? 'px-2' : 'px-3'}`}>
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={closeMobile}
                title={isCollapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl text-xs font-medium transition-all ${
                    isCollapsed ? 'md:justify-center md:p-2.5 px-3 py-2.5' : 'px-3 py-2.5'
                  } ${
                    isActive
                      ? 'bg-[#D8E8DC] dark:bg-[#171514] text-[#2F6B4F] dark:text-[#FFD078] border border-[#2F6B4F]/20 dark:border-[#FF7028]/30 font-semibold shadow-sm'
                      : 'text-[#667168] dark:text-[#8E8B85] hover:bg-[#F7F8F3] dark:hover:bg-white/5 hover:text-[#17221B] dark:hover:text-[#F5F3F0] border border-transparent'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`w-4 h-4 flex-shrink-0 ${
                        isActive
                          ? 'text-[#2F6B4F] dark:text-[#FF7028]'
                          : 'text-[#667168] dark:text-[#8E8B85]'
                      }`}
                    />
                    {!isCollapsed && <span className="truncate">{item.label}</span>}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Admin User Profile Pill & Logout */}
        <div className="p-3 border-t border-[#DDE3DD] dark:border-white/10 bg-[#FAF9F7]/70 dark:bg-[#0A0A0A]">
          {!isCollapsed ? (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 overflow-hidden">
                <div className="w-8 h-8 rounded-full bg-[#D8E8DC] dark:bg-[#171514] border border-[#2F6B4F]/25 dark:border-[#FF7028]/30 flex items-center justify-center text-xs font-bold text-[#2F6B4F] dark:text-[#FFD078] flex-shrink-0">
                  {user?.email?.charAt(0).toUpperCase() || 'A'}
                </div>
                <div className="overflow-hidden">
                  <p className="text-xs font-medium text-[#171615] dark:text-[#F5F3F0] truncate" title={user?.email}>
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
                className="p-2 rounded-xl text-[#667168] dark:text-[#8E8B85] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 border border-transparent hover:border-rose-200 dark:hover:border-rose-800/60 transition-colors flex-shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={logout}
              title="Logout"
              className="w-full flex justify-center p-2.5 rounded-xl text-[#667168] dark:text-[#8E8B85] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 border border-[#DDE3DD] dark:border-white/10 hover:border-rose-200 dark:hover:border-rose-800 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>
    </>
  );
};
