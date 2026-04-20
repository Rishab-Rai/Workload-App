export interface TeamMember {
  id: number;
  name: string;
  role: string;
  avatar_color: string;
  is_active: number;
}

export interface Week {
  id: number;
  week_number: number;
  year: number;
  created_at: string;
}

export interface Task {
  id: number;
  week_id: number;
  member_id: number;
  priority: string;
  task_name: string;
  effort_hours: number;
  updated_at: string;
}

export type PriorityLevel = '1' | '2' | '3' | '4' | 'ALS';

export const PRIORITY_COLORS: Record<PriorityLevel, string> = {
  '1': '#3B82F6', // Blue
  '2': '#10B981', // Green
  '3': '#F59E0B', // Amber
  '4': '#F97316', // Orange
  'ALS': '#EF4444', // Red
};

export const PRIORITY_LABELS: Record<PriorityLevel, string> = {
  '1': 'Priority 1',
  '2': 'Priority 2',
  '3': 'Priority 3',
  '4': 'Priority 4',
  'ALS': 'Admin/Learning/Social',
};
