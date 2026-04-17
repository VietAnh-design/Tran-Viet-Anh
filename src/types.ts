export type TaskStatus = 'todo' | 'doing' | 'done';
export type TaskPriority = 'Low' | 'Medium' | 'High';

export interface Task {
  id: string;
  created_at: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
}
