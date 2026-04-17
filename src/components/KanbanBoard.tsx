import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { Task, TaskPriority } from '../types';
import KanbanColumn from './KanbanColumn';
import AddTaskModal from './AddTaskModal';

export default function KanbanBoard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'All'>('All');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Fetch initial data
  useEffect(() => {
    fetchTasks();

    // Set up real-time subscription
    // IMPORTANT: Real-time must be enabled for the 'tasks' table in Supabase Dashboard
    const channel = supabase
      .channel('tasks-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tasks' },
        (payload) => {
          console.log('Change received!', payload);
          setErrorMsg(null); // Clear error if we're getting updates
          if (payload.eventType === 'INSERT') {
            setTasks((prev) => {
              // Avoid duplicates if manual fetch or insert already added it
              if (prev.find(t => t.id === payload.new.id)) return prev;
              return [payload.new as Task, ...prev];
            });
          } else if (payload.eventType === 'UPDATE') {
            setTasks((prev) => prev.map(t => t.id === payload.new.id ? payload.new as Task : t));
          } else if (payload.eventType === 'DELETE') {
            setTasks((prev) => prev.filter(t => (payload.old as any).id ? t.id !== (payload.old as any).id : true));
          }
        }
      )
      .subscribe((status) => {
        if (status === 'CHANNEL_ERROR') {
          console.error('Real-time subscription error. Make sure Realtime is enabled for "tasks" table.');
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchTasks = async () => {
    try {
      setIsLoading(true);
      setErrorMsg(null);
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        if (error.code === '42P01') {
          throw new Error('Table "tasks" does not exist. Please create it in your Supabase SQL Editor.');
        }
        throw error;
      }
      setTasks(data || []);
    } catch (err: any) {
      console.error('Error fetching tasks:', err);
      setErrorMsg(err.message || 'Failed to fetch tasks');
    } finally {
      setIsLoading(false);
    }
  };

  const addTask = async (taskData: { title: string; description: string; priority: TaskPriority }) => {
    try {
      setErrorMsg(null);
      const { data, error } = await supabase
        .from('tasks')
        .insert([{ ...taskData, status: 'todo' }])
        .select();
      
      if (error) throw error;
      
      // Fallback: If real-time isn't updating fast enough or at all
      if (data && data[0]) {
        setTasks((prev) => {
          if (prev.find(t => t.id === data[0].id)) return prev;
          return [data[0] as Task, ...prev];
        });
      }
    } catch (err: any) {
      console.error('Error adding task:', err);
      setErrorMsg(err.message || 'Failed to add task. Check table permissions/RLS.');
    }
  };

  const updateTaskStatus = async (id: string, newStatus: Task['status']) => {
    try {
      const { error } = await supabase
        .from('tasks')
        .update({ status: newStatus })
        .eq('id', id);
      if (error) throw error;
    } catch (err) {
      console.error('Error updating task:', err);
    }
  };

  const deleteTask = async (id: string) => {
    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id);
      if (error) throw error;
    } catch (err) {
      console.error('Error deleting task:', err);
    }
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           task.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesPriority = priorityFilter === 'All' || task.priority === priorityFilter;
      return matchesSearch && matchesPriority;
    });
  }, [tasks, searchTerm, priorityFilter]);

  const tasksByStatus = useMemo(() => {
    return {
      todo: filteredTasks.filter(t => t.status === 'todo'),
      doing: filteredTasks.filter(t => t.status === 'doing'),
      done: filteredTasks.filter(t => t.status === 'done')
    };
  }, [filteredTasks]);

  return (
    <div className="flex-1 flex flex-col">
      {/* Error Display */}
      {errorMsg && (
        <div className="mb-6 p-4 bg-error-container text-on-error-container rounded-xl flex items-center justify-between animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined">report</span>
            <span className="text-sm font-bold">{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg(null)} className="material-symbols-outlined text-lg">close</button>
        </div>
      )}

      {/* Search and Filter Bar */}
      <div className="mb-10 flex flex-col md:flex-row gap-4 items-center">
        <div className="relative w-full max-w-md">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant font-medium">search</span>
          <input 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-surface-container-high rounded-xl border-none focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest transition-all placeholder:text-on-surface-variant/50" 
            placeholder="Search architectural tasks..." 
            type="text"
          />
        </div>
        <div className="flex gap-2 w-full md:w-auto overflow-x-auto custom-scrollbar flex-1">
          <button 
            onClick={() => setPriorityFilter('All')}
            className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${priorityFilter === 'All' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'}`}
          >
            All Priority
          </button>
          {(['High', 'Medium', 'Low'] as TaskPriority[]).map((p) => (
            <button 
              key={p}
              onClick={() => setPriorityFilter(p)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${priorityFilter === p ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'}`}
            >
              {p}
            </button>
          ))}
          <div className="flex-1"></div>
          <button 
            onClick={fetchTasks}
            disabled={isLoading}
            className="p-2 bg-white border border-gray-100 rounded-full text-on-surface-variant hover:text-primary transition-all disabled:opacity-50"
            title="Refresh tasks"
          >
            <span className={`material-symbols-outlined leading-none ${isLoading ? 'animate-spin' : ''}`}>refresh</span>
          </button>
        </div>
      </div>

      {/* Kanban Board Layout */}
      <div className="flex gap-8 overflow-x-auto custom-scrollbar snap-x pb-8 flex-1 items-start">
        <KanbanColumn 
          title="To-do" 
          status="todo" 
          tasks={tasksByStatus.todo} 
          onUpdateStatus={updateTaskStatus}
          onDelete={deleteTask}
        />
        <KanbanColumn 
          title="Doing" 
          status="doing" 
          tasks={tasksByStatus.doing} 
          onUpdateStatus={updateTaskStatus}
          onDelete={deleteTask}
        />
        <KanbanColumn 
          title="Done" 
          status="done" 
          tasks={tasksByStatus.done} 
          onUpdateStatus={updateTaskStatus}
          onDelete={deleteTask}
        />
      </div>

      <AddTaskButton onClick={() => setIsModalOpen(true)} />
      
      <AddTaskModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onAdd={addTask} 
      />
    </div>
  );
}

function AddTaskButton({ onClick }: { onClick: () => void }) {
  return (
    <div className="fixed bottom-8 right-8 z-50">
      <button 
        onClick={onClick}
        className="bg-gradient-to-br from-primary to-primary-container text-white font-inter font-bold text-sm px-8 py-4 rounded-full hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-primary/40 flex items-center gap-2 group"
      >
        <span className="material-symbols-outlined group-hover:rotate-90 transition-transform">add</span>
        Add Task
      </button>
    </div>
  );
}
