import React, { useEffect, useState } from 'react';
import { Task, TimeEntry } from '../types';
import { FlipClock } from './FlipClock';
import { Timer, CheckCircle2 } from 'lucide-react';

interface FocusDashboardProps {
  tasks: Task[];
  timeEntries: TimeEntry[];
  activeTaskId: string | null;
}

export const FocusDashboard: React.FC<FocusDashboardProps> = ({ tasks, timeEntries, activeTaskId }) => {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const activeTask = tasks.find(t => t.id === activeTaskId);

  // Calculate elapsed time for active task
  const getElapsedMs = (taskId: string) => {
    return timeEntries
      .filter(e => e.taskId === taskId)
      .reduce((total, entry) => {
        const end = entry.endTime || now.getTime();
        return total + (end - entry.startTime);
      }, 0);
  };

  const formatDuration = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    
    // Format: 01:25:30
    return [h, m, s].map(v => v.toString().padStart(2, '0')).join(':');
  };

  const formatTarget = (hours: number) => {
    if (hours < 1) {
      return `${Math.round(hours * 60)} minutes`;
    }
    return `${hours} hour${hours === 1 ? '' : 's'}`;
  };

  const activeElapsed = activeTaskId ? getElapsedMs(activeTaskId) : 0;
  const activeElapsedString = formatDuration(activeElapsed);

  return (
    <div className="flex flex-col items-center justify-center h-full w-full bg-zinc-50 overflow-y-auto p-8">
      
      {/* Clock Section */}
      <div className="mb-12 transform scale-75 sm:scale-90 md:scale-100 transition-transform duration-500">
        <FlipClock time={now} />
      </div>

      {/* Task Status Section */}
      <div className="w-full max-w-4xl px-4">
        {activeTask ? (
          <div className="bg-white rounded-xl shadow-xl shadow-zinc-200/50 border border-zinc-100 overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
            {/* Header */}
            <div className="bg-zinc-900 px-6 py-2 flex justify-between items-center text-white">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Current Focus</span>
              </div>
              <Timer className="w-4 h-4 text-zinc-500" />
            </div>

            {/* Content - Horizontal Layout */}
            <div className="p-6 flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8">
              
              {/* Left Side: Title and Target */}
              <div className="flex-grow flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-4 text-center md:text-left min-w-0 w-full md:w-auto">
                <h2 className="text-2xl md:text-3xl font-bold text-zinc-900 truncate leading-tight">
                  {activeTask.title}
                </h2>
                <span className="text-zinc-500 text-sm font-medium whitespace-nowrap">
                  Target: {formatTarget(activeTask.estimatedHours)}
                </span>
              </div>

              {/* Vertical Divider (Hidden on mobile) */}
              <div className="hidden md:block w-px h-16 bg-zinc-100 flex-shrink-0"></div>
              {/* Horizontal Divider (Visible on mobile) */}
              <div className="block md:hidden w-16 h-px bg-zinc-100 flex-shrink-0"></div>

              {/* Right Side: Elapsed Time */}
              <div className="flex-shrink-0 flex flex-col items-center md:items-end">
                <div className="text-[10px] text-zinc-400 font-semibold uppercase tracking-widest mb-1">Time Elapsed</div>
                <div className="text-5xl font-mono font-medium text-zinc-800 tracking-tight leading-none">
                  {activeElapsedString}
                </div>
              </div>

            </div>
          </div>
        ) : (
          <div className="text-center space-y-4 opacity-50 py-8">
             <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-zinc-200 text-zinc-400 mb-2">
                <CheckCircle2 className="w-6 h-6" />
             </div>
             <p className="text-zinc-400 font-medium text-lg">No active task. Select one to focus.</p>
          </div>
        )}
      </div>
    </div>
  );
};