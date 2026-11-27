import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  Kanban,
  Calendar,
  BellRing,
  FileText,
  BarChart3,
  Settings,
  Layers,
} from 'lucide-react';

const NAV_ITEMS = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Applications', path: '/applications', icon: Briefcase },
  { name: 'Pipeline', path: '/pipeline', icon: Kanban },
  { name: 'Interviews', path: '/interviews', icon: Calendar },
  { name: 'Reminders', path: '/reminders', icon: BellRing },
  { name: 'Resumes', path: '/resumes', icon: FileText },
  { name: 'Analytics', path: '/analytics', icon: BarChart3 },
  { name: 'Settings', path: '/settings', icon: Settings },
];

export const Sidebar: React.FC = () => {
  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col shrink-0 min-h-screen">
      {/* Brand Logo */}
      <div className="h-16 flex items-center px-6 border-b border-gray-100 gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-brand-500 text-white flex items-center justify-center shadow-md shadow-brand-500/20">
          <Layers className="w-5 h-5" />
        </div>
        <div>
          <span className="font-bold text-lg text-gray-900 tracking-tight">JobFlow</span>
          <span className="text-[10px] font-semibold text-brand-600 block uppercase tracking-wider -mt-1">
            Career OS
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="p-4 space-y-1 flex-1">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-brand-50 text-brand-700 shadow-sm font-semibold'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`
            }
          >
            <item.icon className="w-4 h-4 shrink-0" />
            {item.name}
          </NavLink>
        ))}
      </nav>

      {/* Pro Tips / Footer */}
      <div className="p-4 m-4 rounded-xl bg-gradient-to-br from-brand-50 to-indigo-50/50 border border-brand-100">
        <p className="text-xs font-semibold text-brand-900">Career Pro Tip</p>
        <p className="text-[11px] text-gray-600 mt-1 leading-relaxed">
          Follow up within 48 hours after every interview to stand out.
        </p>
      </div>
    </aside>
  );
};
