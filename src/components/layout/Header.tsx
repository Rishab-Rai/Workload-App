import React from 'react';
import { ChevronLeft, ChevronRight, Calendar, Download, Share2 } from 'lucide-react';
import { Button } from '../ui/Button';

interface HeaderProps {
  weekNumber: number;
  year: number;
  onPrevWeek: () => void;
  onNextWeek: () => void;
  onExport: () => void;
}

export const Header = ({ 
  weekNumber, 
  year, 
  onPrevWeek, 
  onNextWeek, 
  onExport 
}: HeaderProps) => {
  return (
    <header className="h-[72px] bg-white border-b border-border-custom px-8 flex items-center justify-between shrink-0">
      <div className="flex items-baseline gap-3">
        <h1 className="text-xl font-extrabold text-[#6366F1] tracking-tight">Team Effort Tracker</h1>
        <span className="text-text-muted text-sm font-medium">Data Science & Governance</span>
      </div>

      <div className="flex items-center gap-4">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onPrevWeek}
          className="w-9 h-9 p-0 border border-border-custom rounded-lg hover:bg-bg-main"
        >
          <ChevronLeft size={18} className="text-text-muted" />
        </Button>
        <div className="text-lg font-bold text-text-main">
          Week {weekNumber}, {year}
        </div>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onNextWeek}
          className="w-9 h-9 p-0 border border-border-custom rounded-lg hover:bg-bg-main"
        >
          <ChevronRight size={18} className="text-text-muted" />
        </Button>
      </div>

      <div className="flex items-center gap-3">
        <Button 
          variant="ghost" 
          size="sm" 
          className="w-9 h-9 p-0 border border-border-custom rounded-lg hover:bg-bg-main"
        >
          <Download size={18} className="text-text-muted" />
        </Button>
        <Button 
          size="sm" 
          className="bg-[#6366F1] hover:bg-[#5558E3] h-10 px-5 rounded-lg font-bold text-sm shadow-sm"
          onClick={onExport}
        >
          Export Report
        </Button>
      </div>
    </header>
  );
};
