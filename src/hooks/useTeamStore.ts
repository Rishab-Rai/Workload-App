import { create } from 'zustand';
import { TeamMember, Week, Task } from '../types';

interface TeamStore {
  members: TeamMember[];
  currentWeek: Week | null;
  tasks: Task[];
  loading: boolean;
  error: string | null;
  
  fetchInitialData: (year: number, weekNumber: number) => Promise<void>;
  fetchWeekData: (year: number, weekNumber: number) => Promise<void>;
  updateTask: (task: Partial<Task> & { week_id: number; member_id: number; priority: string }) => Promise<void>;
  reorderTasks: (weekId: number, memberId: number, newOrder: Task[]) => Promise<void>;
  carryOver: (fromWeekId: number, toWeekId: number) => Promise<void>;
}

export const useTeamStore = create<TeamStore>((set, get) => ({
  members: [],
  currentWeek: null,
  tasks: [],
  loading: false,
  error: null,

  fetchInitialData: async (year, weekNumber) => {
    set({ loading: true });
    try {
      const membersRes = await fetch('/api/team-members');
      const members = await membersRes.json();
      
      const weekRes = await fetch(`/api/weeks/${year}/${weekNumber}`);
      const { week, tasks } = await weekRes.json();
      
      set({ members, currentWeek: week, tasks, loading: false });
    } catch (err) {
      set({ error: 'Failed to fetch initial data', loading: false });
    }
  },

  fetchWeekData: async (year, weekNumber) => {
    set({ loading: true });
    try {
      const weekRes = await fetch(`/api/weeks/${year}/${weekNumber}`);
      const { week, tasks } = await weekRes.json();
      set({ currentWeek: week, tasks, loading: false });
    } catch (err) {
      set({ error: 'Failed to fetch week data', loading: false });
    }
  },

  updateTask: async (taskData) => {
    try {
      const res = await fetch('/api/tasks', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify(taskData),
       });
       const result = await res.json();
      
      // Update local state
      const updatedTasks = [...get().tasks];
      const index = updatedTasks.findIndex(t => 
        t.week_id === taskData.week_id && 
        t.member_id === taskData.member_id && 
        t.priority === taskData.priority
      );
      
      if (index > -1) {
        updatedTasks[index] = { ...updatedTasks[index], ...taskData, id: result.id };
      } else {
        updatedTasks.push({ ...taskData, id: result.id } as Task);
      }
      
      set({ tasks: updatedTasks });
    } catch (err) {
      set({ error: 'Failed to update task' });
    }
  },

  reorderTasks: async (weekId, memberId, newOrder) => {
    try {
      // Optimistically update local state
      const otherTasks = get().tasks.filter(t => t.week_id !== weekId || t.member_id !== memberId);
      set({ tasks: [...otherTasks, ...newOrder] });

      await fetch('/api/tasks/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          week_id: weekId, 
          member_id: memberId, 
          newOrder: newOrder.map(t => ({ 
            priority: t.priority, 
            task_name: t.task_name, 
            effort_hours: t.effort_hours 
          })) 
        }),
      });
    } catch (err) {
      set({ error: 'Failed to reorder tasks' });
    }
  },

  carryOver: async (fromWeekId, toWeekId) => {
    set({ loading: true });
    try {
      await fetch('/api/weeks/carry-over', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ from_week_id: fromWeekId, to_week_id: toWeekId }),
      });
      
      // Re-fetch current week data
      const week = get().currentWeek;
      if (week) {
        await get().fetchWeekData(week.year, week.week_number);
      }
    } catch (err) {
      set({ error: 'Failed to carry over tasks', loading: false });
    }
  }
}));
