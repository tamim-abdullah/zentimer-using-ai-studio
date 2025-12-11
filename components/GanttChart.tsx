import React, { useEffect, useState, useRef } from 'react';
import { Task, TimeEntry, TaskStatus } from '../types';
import { START_HOUR, END_HOUR, TOTAL_HOURS } from '../constants';

interface GanttChartProps {
  tasks: Task[];
  timeEntries: TimeEntry[];
  activeTaskId: string | null;
}

export const GanttChart: React.FC<GanttChartProps> = ({ tasks, timeEntries, activeTaskId }) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000); // Update every minute
    return () => clearInterval(timer);
  }, []);

  // Helper to calculate percentage position based on time
  const getPositionPercentage = (timestamp: number) => {
    const date = new Date(timestamp);
    const hours = date.getHours();
    const minutes = date.getMinutes();
    
    // Normalize time to start at START_HOUR
    let normalizedHours = hours - START_HOUR;
    
    // Handle day wrap roughly (for simplicity in this prototype, we assume single day view)
    if (normalizedHours < 0) normalizedHours = 0; 

    const totalMinutes = normalizedHours * 60 + minutes;
    const totalDayMinutes = TOTAL_HOURS * 60;
    
    return Math.max(0, Math.min(100, (totalMinutes / totalDayMinutes) * 100));
  };

  const getWidthPercentage = (start: number, end: number | null) => {
    const effectiveEnd = end || Date.now();
    const startPos = getPositionPercentage(start);
    const endPos = getPositionPercentage(effectiveEnd);
    return Math.max(0.5, endPos - startPos); // Minimum visibility 0.5%
  };

  const currentPos = getPositionPercentage(currentTime.getTime());

  // Grid lines generation
  const hourMarkers = Array.from({ length: TOTAL_HOURS + 1 }, (_, i) => START_HOUR + i);

  return (
    <div className="flex flex-col h-full bg-white border rounded-lg shadow-sm border-zinc-100 overflow-hidden relative">
      {/* Header: Timeline Axis */}
      <div className="flex border-b border-zinc-100 h-10 bg-zinc-50/50">
        <div className="w-48 flex-shrink-0 border-r border-zinc-100 px-4 flex items-center text-xs font-semibold text-zinc-400 uppercase tracking-wider">
          Task
        </div>
        <div className="flex-grow relative h-full">
          {hourMarkers.map((hour, i) => (
            <div
              key={hour}
              className="absolute top-0 bottom-0 border-l border-zinc-100 flex flex-col justify-center"
              style={{ left: `${(i / TOTAL_HOURS) * 100}%` }}
            >
              <span className="text-[10px] text-zinc-400 pl-1 -mt-5 bg-transparent">
                {hour}:00
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Body: Tasks & Gantt Bars */}
      <div className="flex-grow overflow-y-auto relative" ref={containerRef}>
        {/* Dynamic Current Time Line (Spans entire height) */}
        {currentPos > 0 && currentPos < 100 && (
          <div 
            className="absolute top-0 bottom-0 w-px bg-red-500 z-30 pointer-events-none"
            style={{ left: `${currentPos}%` }}
          >
            <div className="absolute -top-1 -left-1 w-2 h-2 bg-red-500 rounded-full" />
          </div>
        )}

        {tasks.length === 0 ? (
           <div className="flex flex-col items-center justify-center h-full text-zinc-400 text-sm">
             <p>No tasks yet.</p>
             <p className="text-xs mt-1">Add a task to start tracking.</p>
           </div>
        ) : (
          tasks.map((task) => {
            const taskEntries = timeEntries.filter(e => e.taskId === task.id);
            
            return (
              <div key={task.id} className="flex border-b border-zinc-50 hover:bg-zinc-50/30 transition-colors h-14 group">
                {/* Task Label */}
                <div className="w-48 flex-shrink-0 border-r border-zinc-100 px-4 flex flex-col justify-center">
                  <span className={`text-sm font-medium truncate ${task.status === TaskStatus.DONE ? 'text-zinc-400 line-through' : 'text-zinc-700'}`}>
                    {task.title}
                  </span>
                  <div className="flex items-center gap-2 mt-1">
                     <span className={`w-1.5 h-1.5 rounded-full ${task.status === TaskStatus.IN_PROGRESS ? 'bg-green-500' : 'bg-zinc-200'}`}></span>
                     <span className="text-[10px] text-zinc-400">{task.estimatedHours}h est.</span>
                  </div>
                </div>

                {/* Timeline Lane */}
                <div className="flex-grow relative h-full">
                  {/* Background Grid for this row */}
                  {hourMarkers.map((_, i) => (
                    <div
                      key={i}
                      className="absolute top-0 bottom-0 border-l border-zinc-50"
                      style={{ left: `${(i / TOTAL_HOURS) * 100}%` }}
                    />
                  ))}

                  {/* Time Entry Bars */}
                  {taskEntries.map(entry => (
                    <div
                      key={entry.id}
                      className={`absolute h-6 top-4 rounded-sm transition-all shadow-sm
                        ${entry.endTime === null ? 'bg-zinc-800 animate-pulse' : 'bg-zinc-300 hover:bg-zinc-400'}
                      `}
                      style={{
                        left: `${getPositionPercentage(entry.startTime)}%`,
                        width: `${getWidthPercentage(entry.startTime, entry.endTime)}%`,
                        minWidth: '4px'
                      }}
                      title={`${new Date(entry.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - ${entry.endTime ? new Date(entry.endTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'Now'}`}
                    />
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};