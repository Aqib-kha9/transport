import React from 'react';
import { 
  FileText, 
  Truck, 
  CalendarRange, 
  Users, 
  ShieldCheck, 
  MapPin, 
  Settings, 
  FileSpreadsheet,
  X
} from 'lucide-react';
import { ActiveTab } from '../../types';

interface SidebarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  biltyCount: number;
  challanCount: number;
  unassignedBiltyCount: number;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  biltyCount,
  challanCount,
  unassignedBiltyCount,
  isMobileOpen,
  onCloseMobile,
}) => {
  const handleItemClick = (tab: ActiveTab) => {
    onTabChange(tab);
    if (isMobileOpen) {
      onCloseMobile();
    }
  };

  const navContent = (
    <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
      {/* Operations Section */}
      <div>
        <div className="px-2 pb-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
          Operations
        </div>
        <nav className="space-y-0.5">
          <button
            onClick={() => handleItemClick('bilties')}
            className={`w-full flex items-center justify-between px-2.5 py-2 sm:py-1.5 rounded-md text-xs transition-colors ${
              activeTab === 'bilties'
                ? 'bg-slate-100 text-slate-900 font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
            }`}
          >
            <div className="flex items-center space-x-2.5">
              <FileText className="w-4 h-4 text-slate-400" />
              <span>Bilty (LR) Register</span>
            </div>
            <span className="text-[11px] font-mono text-slate-400">
              {biltyCount}
            </span>
          </button>

          <button
            onClick={() => handleItemClick('challans')}
            className={`w-full flex items-center justify-between px-2.5 py-2 sm:py-1.5 rounded-md text-xs transition-colors ${
              activeTab === 'challans'
                ? 'bg-slate-100 text-slate-900 font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
            }`}
          >
            <div className="flex items-center space-x-2.5">
              <Truck className="w-4 h-4 text-slate-400" />
              <span>Challan Register</span>
            </div>
            <span className="text-[11px] font-mono text-slate-400">
              {challanCount}
            </span>
          </button>

          <button
            onClick={() => handleItemClick('booking-records')}
            className={`w-full flex items-center justify-between px-2.5 py-2 sm:py-1.5 rounded-md text-xs transition-colors ${
              activeTab === 'booking-records'
                ? 'bg-slate-100 text-slate-900 font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
            }`}
          >
            <div className="flex items-center space-x-2.5">
              <CalendarRange className="w-4 h-4 text-slate-400" />
              <span>Monthly Bookings</span>
            </div>
            {unassignedBiltyCount > 0 && (
              <span className="text-[10px] font-mono text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200">
                {unassignedBiltyCount}
              </span>
            )}
          </button>
        </nav>
      </div>

      {/* Compliance Section */}
      <div>
        <div className="px-2 pb-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
          Compliance
        </div>
        <nav className="space-y-0.5">
          <button
            onClick={() => handleItemClick('gst-reports')}
            className={`w-full flex items-center space-x-2.5 px-2.5 py-2 sm:py-1.5 rounded-md text-xs transition-colors ${
              activeTab === 'gst-reports'
                ? 'bg-slate-100 text-slate-900 font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4 text-slate-400" />
            <span>GST Reports (9965)</span>
          </button>
        </nav>
      </div>

      {/* Master Directory Section */}
      <div>
        <div className="px-2 pb-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
          Masters & Settings
        </div>
        <nav className="space-y-0.5">
          <button
            onClick={() => handleItemClick('parties')}
            className={`w-full flex items-center space-x-2.5 px-2.5 py-2 sm:py-1.5 rounded-md text-xs transition-colors ${
              activeTab === 'parties'
                ? 'bg-slate-100 text-slate-900 font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
            }`}
          >
            <Users className="w-4 h-4 text-slate-400" />
            <span>Parties Directory</span>
          </button>

          <button
            onClick={() => handleItemClick('trucks')}
            className={`w-full flex items-center space-x-2.5 px-2.5 py-2 sm:py-1.5 rounded-md text-xs transition-colors ${
              activeTab === 'trucks'
                ? 'bg-slate-100 text-slate-900 font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-slate-400" />
            <span>Fleet & Drivers</span>
          </button>

          <button
            onClick={() => handleItemClick('routes')}
            className={`w-full flex items-center space-x-2.5 px-2.5 py-2 sm:py-1.5 rounded-md text-xs transition-colors ${
              activeTab === 'routes'
                ? 'bg-slate-100 text-slate-900 font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
            }`}
          >
            <MapPin className="w-4 h-4 text-slate-400" />
            <span>Routes & Stations</span>
          </button>

          <button
            onClick={() => handleItemClick('settings')}
            className={`w-full flex items-center space-x-2.5 px-2.5 py-2 sm:py-1.5 rounded-md text-xs transition-colors ${
              activeTab === 'settings'
                ? 'bg-slate-100 text-slate-900 font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
            }`}
          >
            <Settings className="w-4 h-4 text-slate-400" />
            <span>System Settings</span>
          </button>
        </nav>
      </div>
    </div>
  );

  const footerContent = (
    <div className="px-4 py-3 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between flex-shrink-0 bg-white">
      <span>Transport ERP</span>
      <div className="flex items-center space-x-1.5 text-slate-400 text-[10px]">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
        <span>Online</span>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="no-print hidden md:flex w-60 bg-white border-r border-slate-200 flex-col flex-shrink-0 h-full select-none overflow-hidden">
        {navContent}
        {footerContent}
      </aside>

      {/* Mobile Slide-Over Drawer with Backdrop */}
      {isMobileOpen && (
        <div className="no-print fixed inset-0 z-50 md:hidden flex">
          {/* Backdrop overlay */}
          <div 
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity animate-in fade-in duration-150"
            onClick={onCloseMobile}
          />

          {/* Drawer content */}
          <div className="relative w-64 max-w-[80vw] bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-200">
            {/* Drawer Header */}
            <div className="h-14 px-4 border-b border-slate-200 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center space-x-2">
                <div className="w-7 h-7 rounded-md bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
                  FTL
                </div>
                <span className="font-semibold text-xs text-slate-900">Transport Menu</span>
              </div>
              <button 
                onClick={onCloseMobile}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {navContent}
            {footerContent}
          </div>
        </div>
      )}
    </>
  );
};
