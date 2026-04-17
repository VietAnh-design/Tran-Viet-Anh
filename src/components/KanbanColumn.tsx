import React from 'react';
import { Task } from '../types';
import TaskCard from './TaskCard';

interface KanbanColumnProps {
  title: string;
  status: Task['status'];
  tasks: Task[];
  onUpdateStatus: (id: string, newStatus: Task['status']) => void;
  onDelete: (id: string) => void;
}

export default function KanbanColumn({ title, tasks, onUpdateStatus, onDelete }: KanbanColumnProps) {
  const getDotColor = (title: string) => {
    switch (title.toLowerCase()) {
      case 'to-do': return 'bg-primary';
      case 'doing': return 'bg-primary';
      case 'done': return 'bg-primary opacity-20';
      default: return 'bg-primary';
    }
  };

  return (
    <div className="kanban-column flex-shrink-0 w-80 lg:w-96 flex flex-col h-full">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${getDotColor(title)}`}></span>
          <h2 className="font-manrope font-bold text-xl text-on-surface">{title}</h2>
          <span className="text-on-surface-variant/50 font-semibold ml-1">{tasks.length}</span>
        </div>
        <button className="material-symbols-outlined text-on-surface-variant hover:text-primary transition-colors">
          more_horiz
        </button>
      </div>

      <div className="flex flex-col gap-4 overflow-y-auto custom-scrollbar flex-1 pb-4">
        {tasks.map((task) => (
          <TaskCard 
            key={task.id} 
            task={task} 
            onUpdateStatus={onUpdateStatus}
            onDelete={onDelete}
          />
        ))}
        {tasks.length === 0 && (
          <div className="border-2 border-dashed border-outline-variant/20 rounded-xl p-8 flex flex-col items-center justify-center text-on-surface-variant/30 italic text-sm">
            No tasks here
          </div>
        )}
      </div>
    </div>
  );
}
