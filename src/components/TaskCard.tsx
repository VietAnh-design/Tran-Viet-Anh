import React from 'react';
import { Task, TaskPriority } from '../types';

export interface TaskCardProps {
  key?: React.Key;
  task: Task;
  onUpdateStatus: (id: string, newStatus: Task['status']) => void;
  onDelete: (id: string) => void;
}

export default function TaskCard({ task, onUpdateStatus, onDelete }: TaskCardProps) {
  const getPriorityStyles = (priority: TaskPriority) => {
    switch (priority) {
      case 'High':
        return 'bg-error-container text-on-error-container';
      case 'Medium':
        return 'bg-[#fef08a] text-[#854d0e]';
      case 'Low':
        return 'bg-[#dcfce7] text-[#166534]';
      default:
        return 'bg-surface-container-high text-on-surface-variant';
    }
  };

  const nextStatusMap: Record<Task['status'], Task['status'] | null> = {
    'todo': 'doing',
    'doing': 'done',
    'done': null
  };

  const prevStatusMap: Record<Task['status'], Task['status'] | null> = {
    'todo': null,
    'doing': 'todo',
    'done': 'doing'
  };

  const nextStatus = nextStatusMap[task.status];
  const prevStatus = prevStatusMap[task.status];

  return (
    <div className="bg-surface-container-lowest p-6 rounded-xl group transition-all hover:bg-surface-container shadow-sm hover:shadow-md">
      <div className="flex justify-between items-start mb-4">
        <span className={`px-3 py-1 text-[10px] font-bold tracking-wider rounded uppercase ${getPriorityStyles(task.priority)}`}>
          {task.priority}
        </span>
        <div className="flex items-center gap-1">
          {prevStatus && (
            <button 
              onClick={() => onUpdateStatus(task.id, prevStatus)}
              className="material-symbols-outlined text-on-surface-variant opacity-0 group-hover:opacity-100 hover:text-primary transition-all text-lg"
            >
              arrow_back
            </button>
          )}
          {nextStatus && (
            <button 
              onClick={() => onUpdateStatus(task.id, nextStatus)}
              className="material-symbols-outlined text-on-surface-variant opacity-0 group-hover:opacity-100 hover:text-primary transition-all text-lg"
            >
              arrow_forward
            </button>
          )}
          <button 
            onClick={() => onDelete(task.id)}
            className="material-symbols-outlined text-on-surface-variant opacity-0 group-hover:opacity-100 hover:text-error transition-all"
          >
            delete
          </button>
        </div>
      </div>
      
      <h3 className="font-manrope font-extrabold text-lg text-primary mb-2 leading-tight">
        {task.title}
      </h3>
      <p className="font-inter text-sm text-on-surface-variant leading-relaxed mb-6">
        {task.description}
      </p>

      <div className="flex items-center justify-between pt-4 border-t border-outline-variant/10">
        <div className="flex -space-x-2">
          <div className="w-8 h-8 rounded-full border-2 border-surface bg-surface-container-high overflow-hidden">
            <img 
              className="w-full h-full object-cover" 
              src={`https://picsum.photos/seed/${task.id}/32/32`} 
              alt="Assignee" 
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
        <span className="text-[10px] font-bold text-on-surface-variant/60 flex items-center gap-1">
          <span className="material-symbols-outlined text-xs">calendar_today</span>
          {new Date(task.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }).toUpperCase()}
        </span>
      </div>
    </div>
  );
}
