import React from 'react';
import { 
  RotateCcw, 
  Plus, 
  Menu, 
  X
} from 'lucide-react';
import { CompanySettings } from '../../types/master';

interface HeaderProps {
  settings: CompanySettings;
  isMobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
  onNewBiltyClick: () => void;
  onNewChallanClick: () => void;
  onResetData: () => void;
  onTabSelect: (tab: any) => void;
}

export const Header: React.FC<HeaderProps> = ({
  settings,
  isMobileMenuOpen,
  onToggleMobileMenu,
  onNewBiltyClick,
  onNewChallanClick,
  onResetData,
  onTabSelect,
}) => {
  const currentDate = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <header className="no-print bg-white text-slate-900 border-b border-slate-200 sticky top-0 z-30 select-none">
      <div className="px-3 sm:px-5 h-14 flex items-center justify-between">
        {/* Brand & Mobile Hamburger */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Mobile Menu Button */}
          <button
            onClick={onToggleMobileMenu}
            className="md:hidden p-1.5 -ml-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
            aria-label="Toggle Navigation"
          >
            {isMobileMenuOpen ? (
              <X className="w-5 h-5 text-slate-800" />
            ) : (
              <Menu className="w-5 h-5 text-slate-800" />
            )}
          </button>

          {/* Logo & Company Name */}
          <div 
            className="flex items-center space-x-2 sm:space-x-2.5 cursor-pointer" 
            onClick={() => onTabSelect('bilties')}
          >
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-slate-900 text-white flex items-center justify-center font-bold text-xs tracking-tight shadow-sm flex-shrink-0">
              FTL
            </div>
            <div className="flex items-center space-x-2">
              <h1 className="font-semibold text-xs sm:text-sm text-slate-900 tracking-tight truncate max-w-[130px] xs:max-w-[180px] sm:max-w-none">
                {settings.companyName}
              </h1>
              <span className="hidden sm:inline-block text-[11px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                {settings.gstin}
              </span>
            </div>
          </div>
        </div>

        {/* Right Action Controls */}
        <div className="flex items-center space-x-1.5 sm:space-x-2.5 text-xs">
          {/* Subtle Date & FY on larger screens */}
          <div className="hidden lg:flex items-center space-x-2 text-slate-500 text-xs px-2 py-1 font-mono">
            <span>{currentDate}</span>
            <span className="text-slate-300">•</span>
            <span className="text-slate-400">FY 2026-27</span>
          </div>

          <div className="h-4 w-px bg-slate-200 hidden lg:block"></div>

          {/* Action Buttons */}
          <button
            onClick={onNewBiltyClick}
            className="flex items-center space-x-1 bg-slate-900 hover:bg-slate-800 text-white font-medium px-2.5 sm:px-3 py-1.5 rounded-md transition-colors text-xs whitespace-nowrap shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Create Bilty</span>
            <span className="sm:hidden font-mono font-bold">+ LR</span>
          </button>

          <button
            onClick={onNewChallanClick}
            className="flex items-center space-x-1 bg-white hover:bg-slate-50 text-slate-700 font-medium px-2.5 sm:px-3 py-1.5 rounded-md border border-slate-300 transition-colors text-xs whitespace-nowrap shadow-sm"
          >
            <Plus className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">New Challan</span>
            <span className="sm:hidden font-mono font-bold">+ Chln</span>
          </button>

          {/* Demo Reset */}
          <button
            onClick={onResetData}
            title="Reset Mock Data to Initial Samples"
            className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1.5 rounded-md transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
