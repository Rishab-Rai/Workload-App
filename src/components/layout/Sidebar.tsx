import React from 'react';
import { 
  Users, 
  LayoutDashboard, 
  Calendar, 
  History, 
  Settings, 
  FileText,
  PlusCircle,
  TrendingUp,
  Bell
} from 'lucide-react';
import { cn, getWeekNumber } from '../../utils/helpers';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar = ({ activeTab, setActiveTab }: SidebarProps) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp },
    { id: 'history', label: 'Archive', icon: History },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-bg-main border-r border-border-custom h-screen flex flex-col sticky top-0">
      <div className="p-8 pb-4">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-8 h-8 rounded-lg bg-[#6366F1] flex items-center justify-center">
            <TrendingUp className="text-white" size={18} />
          </div>
          <h1 className="font-extrabold text-[#1E293B] text-lg tracking-tight">EffortLog</h1>
        </div>
        <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest pl-10">Team Tracker</p>
      </div>

      <nav className="flex-1 px-6 mt-8 space-y-1.5">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all font-bold text-sm",
              activeTab === item.id 
                ? "bg-white text-[#6366F1] shadow-sm border border-border-custom" 
                : "text-text-muted hover:bg-white/50 hover:text-text-main"
            )}
          >
            <item.icon size={18} className={activeTab === item.id ? "text-[#6366F1]" : "text-text-muted"} />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="p-6">
        <div className="bg-white rounded-xl p-4 border border-border-custom shadow-sm mb-4">
          <div className="flex items-center gap-2 mb-1.5">
            <Bell size={12} className="text-[#6366F1]" />
            <span className="text-[10px] font-black text-[#6366F1] uppercase tracking-wider">Reminder</span>
          </div>
          <p className="text-[11px] text-text-muted font-medium leading-relaxed">
            Ensure Week {getWeekNumber(new Date())} updates are finalized by Friday EOD.
          </p>
        </div>

        <button className="w-full flex items-center justify-center gap-2 bg-[#6366F1] text-white rounded-xl py-3 text-sm font-bold shadow-md shadow-indigo-100 hover:bg-[#5558E3] transition-all">
          <PlusCircle size={18} />
          New Status
        </button>
      </div>
      
      <div className="p-8 border-t border-border-custom flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-slate-200 border border-white overflow-hidden shrink-0">
          <img 
            src="https://picsum.photos/seed/user/100/100" 
            alt="User" 
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[11px] font-bold text-text-main truncate">Team Lead</div>
          <div className="text-[9px] text-text-muted font-medium truncate">DS Governance</div>
        </div>
      </div>
    </aside>
  );
};
