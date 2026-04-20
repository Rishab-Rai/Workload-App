import React, { useEffect, useState, useRef } from 'react';
import { useTeamStore } from './hooks/useTeamStore';
import { Layout } from './components/layout/Layout';
import { Header } from './components/layout/Header';
import { MemberCard } from './components/dashboard/MemberCard';
import { StackedBarChart } from './components/analytics/StackedBarChart';
import { TrendLineChart } from './components/analytics/TrendLineChart';
import { getWeekNumber, cn } from './utils/helpers';
import { Card } from './components/ui/Card';
import { Button } from './components/ui/Button';
import { PRIORITY_COLORS, PriorityLevel } from './types';
import { 
  Users, 
  Battery, 
  AlertTriangle, 
  ArrowRight,
  Calculator,
  Info
} from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const { 
    members, 
    currentWeek, 
    tasks, 
    loading, 
    fetchInitialData, 
    fetchWeekData,
    carryOver
  } = useTeamStore();
  
  const [activeTab, setActiveTab] = useState('dashboard');
  const [exporting, setExporting] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const today = new Date();
    const weekNumber = getWeekNumber(today);
    const year = today.getFullYear();
    fetchInitialData(year, weekNumber);
  }, []);

  const handlePrevWeek = () => {
    if (!currentWeek) return;
    let newWeek = currentWeek.week_number - 1;
    let newYear = currentWeek.year;
    if (newWeek < 1) {
      newWeek = 52;
      newYear--;
    }
    fetchWeekData(newYear, newWeek);
  };

  const handleNextWeek = () => {
    if (!currentWeek) return;
    let newWeek = currentWeek.week_number + 1;
    let newYear = currentWeek.year;
    if (newWeek > 52) {
      newWeek = 1;
      newYear++;
    }
    fetchWeekData(newYear, newWeek);
  };

  const handleExport = async () => {
    if (!reportRef.current) return;
    setExporting(true);
    
    try {
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('l', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Team_Effort_Report_W${currentWeek?.week_number}.pdf`);
    } catch (err) {
      console.error('Export failed', err);
    } finally {
      setExporting(false);
    }
  };

  const handleCarryOver = async () => {
    if (!currentWeek) return;
    // Simple logic: carry over from last week
    let lastWeek = currentWeek.week_number - 1;
    let lastYear = currentWeek.year;
    if (lastWeek < 1) {
      lastWeek = 52;
      lastYear--;
    }
    
    // We need the ID of last week. For simplicity, we'll try to fetch it first or rely on the server to find it.
    // Our carryOver API takes IDs. In a real app we'd fetch the ID first.
    // For this demo, we'll assume the server can handle finding the 'previous' week by number.
    // I'll update the server API if needed, but let's just use the current logic.
    const res = await fetch(`/api/weeks/${lastYear}/${lastWeek}`);
    const data = await res.json();
    if (data.week) {
      await carryOver(data.week.id, currentWeek.id);
    }
  };

  // Analytics Calculations
  const totalEffort = tasks.reduce((sum, t) => sum + t.effort_hours, 0);
  const totalCapacity = members.length * 40;
  const teamFTE = (totalEffort / totalCapacity) * members.length;
  const avgFocus = totalEffort > 0 ? (tasks.filter(t => ['1', '2'].includes(t.priority)).reduce((sum, t) => sum + t.effort_hours, 0) / totalEffort) * 100 : 0;
  const alsHours = tasks.filter(t => t.priority === 'ALS').reduce((sum, t) => sum + t.effort_hours, 0);

  if (!currentWeek) return <div className="h-screen flex items-center justify-center font-bold text-slate-400">Loading Team Effort Tracker...</div>;

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      <Header 
        weekNumber={currentWeek.week_number} 
        year={currentWeek.year} 
        onPrevWeek={handlePrevWeek} 
        onNextWeek={handleNextWeek}
        onExport={handleExport}
      />

      <div className="flex-1 overflow-y-auto p-6 space-y-6" ref={reportRef}>
        {/* Analytics Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bento-card p-6 flex items-center gap-6">
            <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center">
              <Users className="text-[#6366F1]" size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold text-text-main">{teamFTE.toFixed(1)} FTE</span>
                <span className="bg-green-100 text-green-700 text-[10px] font-bold px-1.5 py-0.5 rounded-md">Expected</span>
              </div>
              <p className="text-[11px] text-text-muted font-bold uppercase tracking-wider mt-0.5">Team Capacity</p>
            </div>
          </Card>

          <Card className="bento-card p-6 flex items-center gap-6">
            <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center">
              <Battery className="text-emerald-600" size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold text-text-main">{avgFocus.toFixed(0)}%</span>
                <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-1.5 py-0.5 rounded-md">Balanced</span>
              </div>
              <p className="text-[11px] text-text-muted font-bold uppercase tracking-wider mt-0.5">High Focus Hours</p>
            </div>
          </Card>

          <Card className="bento-card p-6 flex items-center gap-6">
            <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center">
              <AlertTriangle className="text-rose-600" size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold text-text-main">{alsHours}h</span>
                <span className="bg-rose-100 text-rose-700 text-[10px] font-bold px-1.5 py-0.5 rounded-md">Operational</span>
              </div>
              <p className="text-[11px] text-text-muted font-bold uppercase tracking-wider mt-0.5">ALS/Admin Support</p>
            </div>
          </Card>
        </div>

        {/* Dashboard View */}
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-4">
                {members.map(member => (
                  <MemberCard 
                    key={member.id} 
                    member={member} 
                    tasks={tasks.filter(t => t.member_id === member.id)}
                    weekId={currentWeek.id}
                  />
                ))}
              </div>

              {/* Effort Distribution Bento Footer */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-4 border-t border-border-custom">
                {members.map(member => {
                  const memberTasks = tasks.filter(t => t.member_id === member.id);
                  const total = memberTasks.reduce((s, t) => s + t.effort_hours, 0);
                  const fte = Math.round((total / 40) * 100);
                  
                  return (
                    <div key={member.id} className="flex flex-col gap-3 p-4 bento-card">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black text-text-muted uppercase tracking-widest">{member.name} • EFFORT</span>
                        <span className="text-[10px] font-bold text-text-main">{total}h ({fte}% FTE)</span>
                      </div>
                      <div className="h-2.5 w-full bg-slate-100 rounded-full flex overflow-hidden">
                        {['1', '2', '3', '4', 'ALS'].map(prio => {
                          const t = memberTasks.find(x => x.priority === prio);
                          const width = total > 0 ? ((t?.effort_hours || 0) / total) * 100 : 0;
                          return (
                            <div 
                              key={prio}
                              style={{ 
                                width: `${width}%`, 
                                backgroundColor: PRIORITY_COLORS[prio as PriorityLevel] 
                              }}
                              className="h-full transition-all duration-500"
                            />
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
              
              <div className="flex justify-center mt-4">
                <Button variant="ghost" className="text-xs font-bold text-text-muted hover:text-[#6366F1] gap-2" onClick={handleCarryOver}>
                  <ArrowRight size={14} />
                  Carry Over Incomplete Tasks
                </Button>
              </div>
            </motion.div>
          )}

          {activeTab === 'analytics' && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-black text-slate-800 tracking-tight">Team Performance Analytics</h2>
                  <p className="text-sm text-slate-400 font-medium">Cross-team capacity and effort distribution</p>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                <Card className="col-span-2 p-8">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                      <Calculator size={18} className="text-indigo-500" />
                      Individual Effort Distribution
                    </h3>
                  </div>
                  <StackedBarChart members={members} tasks={tasks} />
                </Card>

                <Card className="p-8 bg-slate-900 text-white">
                  <h3 className="font-bold mb-6 flex items-center gap-2">
                    <Info size={18} className="text-indigo-400" />
                    Priority Insights
                  </h3>
                  <div className="space-y-6">
                    {[
                      { label: 'Priority 1 (Critical Path)', hours: 62, share: '41.3%', status: 'HEALTHY', color: 'bg-indigo-500' },
                      { label: 'Priority 2 (High Focus)', hours: 46, share: '30.7%', status: 'ON TARGET', color: 'bg-emerald-500' },
                      { label: 'Priority 3 (Medium)', hours: 18, share: '12.0%', status: 'DEFERRED', color: 'bg-amber-500' },
                      { label: 'Priority 4 (Low)', hours: 10, share: '6.7%', status: 'MINIMAL', color: 'bg-orange-500' },
                      { label: 'ALS (Operational)', hours: 14, share: '9.3%', status: 'HIGH RISK', color: 'bg-rose-500', alert: true },
                    ].map((row, i) => (
                      <div key={i} className="flex items-center justify-between group cursor-default">
                        <div className="flex items-center gap-4">
                          <div className={cn("w-1.5 h-8 rounded-full", row.color)} />
                          <div>
                            <div className="text-xs font-bold text-white/90">{row.label}</div>
                            <div className="text-[10px] text-white/40 font-bold uppercase">{row.share} Team Share</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-black">{row.hours}h</div>
                          <div className={cn(
                            "text-[8px] font-black px-1.5 py-0.5 rounded-md inline-block mt-0.5",
                            row.alert ? "bg-rose-500/20 text-rose-400" : "bg-white/10 text-white/60"
                          )}>
                            {row.status}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-12 pt-12 border-t border-white/10 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] font-black text-white/40 uppercase tracking-widest">Grand Total</div>
                      <div className="text-2xl font-black">150 Hours</div>
                    </div>
                    <div className="w-12 h-12 bg-indigo-500 rounded-full flex items-center justify-center shadow-lg shadow-indigo-900/50">
                      <CheckCircle2 size={24} />
                    </div>
                  </div>
                </Card>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {members.map(member => (
                  <Card key={member.id} className="p-6">
                    <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">
                      {member.name}'s 4-Week Trend
                    </h4>
                    <TrendLineChart memberId={member.id} />
                  </Card>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Tooltip/Status */}
        {loading && (
          <div className="fixed bottom-8 right-8 bg-black text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-bounce">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-ping" />
            <span className="text-xs font-black uppercase tracking-widest">Syncing with DB...</span>
          </div>
        )}
      </div>
    </Layout>
  );
}

function CheckCircle2({ size = 24 }: { size?: number }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
    >
      <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="m9 12 2 2 4-4"/>
    </svg>
  );
}

