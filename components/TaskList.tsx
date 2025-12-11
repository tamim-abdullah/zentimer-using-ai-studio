import React, { useState } from 'react';
import { Task, TaskStatus } from '../types';
import { Button } from './Button';
import { Plus, Play, Pause, CheckCircle2, Circle, Clock, Trash2 } from 'lucide-react';

interface TaskListProps {
  tasks: Task[];
  activeTaskId: string | null;
  onAddTask: (title: string, hours: number) => void;
  onToggleStatus: (taskId: string) => void;
  onToggleTimer: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
}

export const TaskList: React.FC<TaskListProps> = ({
  tasks,
  activeTaskId,
  onAddTask,
  onToggleStatus,
  onToggleTimer,
  onDeleteTask
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  
  // Time inputs
  const [hours, setHours] = useState<string>('1');
  const [minutes, setMinutes] = useState<string>('0');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTitle.trim()) {
      const h = parseInt(hours) || 0;
      const m = parseInt(minutes) || 0;
      const totalHours = h + (m / 60);

      if (totalHours > 0) {
        onAddTask(newTitle, totalHours);
        setNewTitle('');
        setHours('1');
        setMinutes('0');
        setIsAdding(false);
      }
    }
  };

  const setTimePreset = (h: number, m: number) => {
    setHours(h.toString());
    setMinutes(m.toString());
  };

  return (
    <div className="flex flex-col h-full bg-white border-r border-zinc-100">
      <div className="p-6 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
        <h2 className="text-sm font-semibold tracking-wider uppercase text-zinc-900">Tasks</h2>
        <Button variant="ghost" size="sm" onClick={() => setIsAdding(!isAdding)}>
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      {isAdding && (
        <form onSubmit={handleSubmit} className="p-4 border-b border-zinc-100 bg-zinc-50 animate-in slide-in-from-top-2 duration-200">
          <input
            autoFocus
            type="text"
            placeholder="Task title..."
            className="w-full bg-white border border-zinc-200 rounded px-3 py-2 text-sm focus:ring-1 focus:ring-zinc-900 outline-none mb-3"
            value={newTitle}
            onChange={e => setNewTitle(e.target.value)}
          />
          
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex-1 relative">
                <input
                  type="number"
                  min="0"
                  className="w-full bg-white border border-zinc-200 rounded px-3 py-2 text-sm focus:ring-1 focus:ring-zinc-900 outline-none"
                  value={hours}
                  onChange={e => setHours(e.target.value)}
                />
                <span className="absolute right-3 top-2 text-xs text-zinc-400 pointer-events-none">hr</span>
              </div>
              <div className="flex-1 relative">
                <input
                  type="number"
                  min="0"
                  max="59"
                  className="w-full bg-white border border-zinc-200 rounded px-3 py-2 text-sm focus:ring-1 focus:ring-zinc-900 outline-none"
                  value={minutes}
                  onChange={e => setMinutes(e.target.value)}
                />
                <span className="absolute right-3 top-2 text-xs text-zinc-400 pointer-events-none">min</span>
              </div>
            </div>

            {/* Presets */}
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setTimePreset(0, 25)} className="px-2 py-1 text-xs bg-zinc-200 hover:bg-zinc-300 rounded text-zinc-700 transition-colors">25m</button>
              <button type="button" onClick={() => setTimePreset(0, 30)} className="px-2 py-1 text-xs bg-zinc-200 hover:bg-zinc-300 rounded text-zinc-700 transition-colors">30m</button>
              <button type="button" onClick={() => setTimePreset(0, 45)} className="px-2 py-1 text-xs bg-zinc-200 hover:bg-zinc-300 rounded text-zinc-700 transition-colors">45m</button>
              <button type="button" onClick={() => setTimePreset(1, 0)} className="px-2 py-1 text-xs bg-zinc-200 hover:bg-zinc-300 rounded text-zinc-700 transition-colors">1hr</button>
            </div>

            <Button type="submit" size="sm" className="w-full">Create Task</Button>
          </div>
        </form>
      )}

      <div className="flex-grow overflow-y-auto p-4 space-y-3">
        {tasks.map(task => (
          <div 
            key={task.id} 
            className={`
              relative p-4 rounded-lg border transition-all duration-200 group
              ${activeTaskId === task.id ? 'border-zinc-900 shadow-sm bg-white ring-1 ring-zinc-900' : 'border-zinc-100 bg-white hover:border-zinc-300'}
              ${task.status === TaskStatus.DONE ? 'opacity-60 bg-zinc-50' : ''}
            `}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-3">
                <button onClick={() => onToggleStatus(task.id)} className="text-zinc-400 hover:text-zinc-900 transition-colors flex-shrink-0">
                  {task.status === TaskStatus.DONE ? <CheckCircle2 className="w-5 h-5 text-zinc-900" /> : <Circle className="w-5 h-5" />}
                </button>
                <div className="flex flex-col min-w-0">
                  <h3 className={`text-sm font-medium truncate ${task.status === TaskStatus.DONE ? 'line-through text-zinc-500' : 'text-zinc-900'}`}>{task.title}</h3>
                </div>
              </div>
              
              {task.status !== TaskStatus.DONE && (
                <button
                  onClick={() => onToggleTimer(task.id)}
                  className={`
                    flex items-center justify-center w-8 h-8 rounded-full transition-all flex-shrink-0 ml-2
                    ${activeTaskId === task.id ? 'bg-zinc-900 text-white shadow-md scale-110' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'}
                  `}
                >
                  {activeTaskId === task.id ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </button>
              )}
            </div>

            <div className="flex items-center justify-between text-xs text-zinc-500 mt-3 pt-2 border-t border-zinc-50/50">
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>
                  {task.estimatedHours < 1 
                    ? `${Math.round(task.estimatedHours * 60)}m` 
                    : `${task.estimatedHours.toFixed(1)}h`}
                </span>
              </div>
              <button 
                onClick={() => onDeleteTask(task.id)} 
                className="opacity-0 group-hover:opacity-100 text-zinc-400 hover:text-red-600 transition-all p-1 hover:bg-red-50 rounded"
                title="Delete task"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}

        {tasks.length === 0 && !isAdding && (
          <div className="flex flex-col items-center justify-center h-40 text-center text-zinc-400 text-sm">
            <div className="w-12 h-12 bg-zinc-50 rounded-full flex items-center justify-center mb-3">
              <Plus className="w-6 h-6 text-zinc-300" />
            </div>
            <p>No tasks yet.</p>
            <p className="text-xs mt-1 text-zinc-300">Add a task to start tracking.</p>
          </div>
        )}
      </div>
    </div>
  );
};