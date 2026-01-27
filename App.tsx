import React, { useState, useEffect } from 'react';
import { Task, TimeEntry, TaskStatus } from './types';
import { FlipClock } from './components/FlipClock';
import { Button } from './components/Button';
import { Plus, Play, Pause, Trash2, Clock, CheckCircle2, X, AlertTriangle, RotateCcw, AlertCircle } from 'lucide-react';

export default function App() {
  // --- State ---
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('zen_tasks');
    return saved ? JSON.parse(saved) : [];
  });

  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>(() => {
    const saved = localStorage.getItem('zen_entries');
    return saved ? JSON.parse(saved) : [];
  });

  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [now, setNow] = useState(new Date());
  const [is24Hour, setIs24Hour] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);
  const [showTitleWarning, setShowTitleWarning] = useState(false);
  
  // Task Creation State
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [hours, setHours] = useState<string>('1');
  const [minutes, setMinutes] = useState<string>('0');

  // --- Effects ---
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    localStorage.setItem('zen_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('zen_entries', JSON.stringify(timeEntries));
  }, [timeEntries]);

  useEffect(() => {
    const activeEntry = timeEntries.find(e => e.endTime === null);
    if (activeEntry) {
      setActiveTaskId(activeEntry.taskId);
    }
  }, []);

  // --- Helpers ---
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
    return [h, m, s].map(v => v.toString().padStart(2, '0')).join(':');
  };

  const formatTarget = (hours: number) => {
    if (hours < 1) return `${Math.round(hours * 60)} minutes`;
    return `${hours} hour${hours === 1 ? '' : 's'}`;
  };

  // --- Actions ---
  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      setShowTitleWarning(true);
      return;
    }

    const h = parseInt(hours) || 0;
    const m = parseInt(minutes) || 0;
    const totalHours = h + (m / 60);

    if (totalHours > 0) {
      const newTask: Task = {
        id: crypto.randomUUID(),
        title: newTitle.trim(),
        estimatedHours: totalHours,
        status: TaskStatus.TODO,
        subtasks: [],
        createdAt: Date.now()
      };
      setTasks([newTask, ...tasks]); // Add to top
      setNewTitle('');
      setHours('1');
      setMinutes('0');
      setIsAddingTask(false);
    }
  };

  const startTimer = (taskId: string) => {
    if (activeTaskId) stopTimer();
    
    setActiveTaskId(taskId);
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: TaskStatus.IN_PROGRESS } : t));
    
    const newEntry: TimeEntry = {
      id: crypto.randomUUID(),
      taskId,
      startTime: Date.now(),
      endTime: null
    };
    setTimeEntries([...timeEntries, newEntry]);
  };

  const stopTimer = () => {
    setTimeEntries(prev => prev.map(e => 
      e.endTime === null ? { ...e, endTime: Date.now() } : e
    ));
    setActiveTaskId(null);
  };

  const toggleTimer = (taskId: string) => {
    if (activeTaskId === taskId) {
      stopTimer();
    } else {
      startTimer(taskId);
    }
  };

  const resetTaskTime = (taskId: string) => {
    const wasActive = activeTaskId === taskId;
    if (wasActive) stopTimer();
    setTimeEntries(prev => prev.filter(e => e.taskId !== taskId));
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: TaskStatus.TODO } : t));
  };

  const confirmDelete = () => {
    if (taskToDelete) {
      if (activeTaskId === taskToDelete) stopTimer();
      setTasks(prev => prev.filter(t => t.id !== taskToDelete));
      setTimeEntries(prev => prev.filter(e => e.taskId !== taskToDelete));
      setTaskToDelete(null);
    }
  };

  const setTimePreset = (h: number, m: number) => {
    setHours(h.toString());
    setMinutes(m.toString());
  };

  // Active Task Data
  const activeTask = tasks.find(t => t.id === activeTaskId);
  const activeElapsed = activeTaskId ? getElapsedMs(activeTaskId) : 0;

  return (
    <div className="flex flex-col h-screen w-screen bg-zinc-950 text-zinc-200 overflow-hidden font-sans selection:bg-zinc-700 selection:text-white">
      
      {/* Scrollable Content Area */}
      <div className="flex-grow overflow-y-auto overflow-x-hidden">
        <div className="max-w-3xl mx-auto px-4 py-8 md:py-12 flex flex-col items-center gap-8">
          
          {/* Header & Clock */}
          <div className="w-full flex flex-col items-center gap-2">
            <h1 className="text-zinc-500 font-medium tracking-[0.2em] text-sm uppercase mb-4">ZenTimer</h1>
            <FlipClock time={now} is24Hour={is24Hour} />
            <button 
              onClick={() => setIs24Hour(!is24Hour)}
              className="text-xs text-zinc-600 hover:text-zinc-400 transition-colors uppercase tracking-wider font-semibold mt-2"
            >
              {is24Hour ? '24-Hour' : '12-Hour'} Format
            </button>
          </div>

          {/* Control Bar (Task Input Trigger) */}
          <div className="w-full relative z-20">
            <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-2 flex items-center justify-between shadow-lg backdrop-blur-sm">
              <div className="px-4 text-sm text-zinc-500 font-medium">
                {tasks.length} Task{tasks.length !== 1 ? 's' : ''}
              </div>
              <Button 
                onClick={() => setIsAddingTask(!isAddingTask)}
                className={`gap-2 transition-transform duration-300 ${isAddingTask ? 'rotate-45 bg-zinc-800 text-zinc-300' : ''}`}
                size="sm"
                variant={isAddingTask ? "ghost" : "primary"}
              >
                <Plus className="w-5 h-5" />
                {!isAddingTask && "Add Task"}
              </Button>
            </div>

            {/* Dropdown Add Form */}
            <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isAddingTask ? 'max-h-96 opacity-100 mt-2' : 'max-h-0 opacity-0'}`}>
              <form onSubmit={handleAddTask} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 shadow-xl">
                 <input
                  autoFocus
                  type="text"
                  placeholder="What are you focusing on?"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-zinc-100 placeholder-zinc-600 focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600 outline-none mb-4 transition-all"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                />
                
                <div className="flex flex-col sm:flex-row gap-4 mb-4">
                  <div className="flex items-center gap-2 flex-1">
                    <div className="relative flex-1">
                      <input type="number" min="0" className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-3 pr-8 py-2 text-sm focus:border-zinc-600 outline-none" value={hours} onChange={e => setHours(e.target.value)} />
                      <span className="absolute right-3 top-2 text-xs text-zinc-500 pointer-events-none">h</span>
                    </div>
                    <div className="relative flex-1">
                      <input type="number" min="0" max="59" className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-3 pr-8 py-2 text-sm focus:border-zinc-600 outline-none" value={minutes} onChange={e => setMinutes(e.target.value)} />
                      <span className="absolute right-3 top-2 text-xs text-zinc-500 pointer-events-none">m</span>
                    </div>
                  </div>
                  
                  <div className="flex gap-2 justify-end">
                    {[25, 30, 45, 60].map(m => (
                      <button 
                        key={m}
                        type="button" 
                        onClick={() => setTimePreset(Math.floor(m/60), m%60)} 
                        className="px-3 py-2 text-xs bg-zinc-800 hover:bg-zinc-700 rounded-lg text-zinc-400 transition-colors border border-zinc-800"
                      >
                        {m === 60 ? '1h' : `${m}m`}
                      </button>
                    ))}
                  </div>
                </div>
                <Button type="submit" className="w-full">Add Task</Button>
              </form>
            </div>
          </div>

          {/* Active Task Dashboard (Detailed View) */}
          {activeTask && (
             <div className="w-full animate-in slide-in-from-top-4 duration-500 fade-in">
                <div className="bg-zinc-900/50 rounded-2xl border border-zinc-800 p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl relative overflow-hidden group">
                  {/* Glowing Indicator */}
                  <div className="absolute top-0 left-0 w-1 h-full bg-green-500/80 shadow-[0_0_15px_rgba(34,197,94,0.4)]"></div>
                  
                  <div className="flex-grow flex flex-col sm:flex-row sm:items-baseline gap-3 text-center md:text-left min-w-0 w-full md:w-auto z-10 pl-2">
                    <h2 className="text-2xl md:text-3xl font-bold text-zinc-100 truncate leading-tight">
                      {activeTask.title}
                    </h2>
                    <span className="text-zinc-500 text-sm font-medium whitespace-nowrap">
                      Target: {formatTarget(activeTask.estimatedHours)}
                    </span>
                  </div>

                  <div className="hidden md:block w-px h-12 bg-zinc-800 flex-shrink-0"></div>
                  <div className="block md:hidden w-12 h-px bg-zinc-800 flex-shrink-0"></div>

                  <div className="flex-shrink-0 flex flex-col items-center md:items-end z-10">
                    <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-1">Time Elapsed</div>
                    <div className="text-4xl md:text-5xl font-mono font-medium text-zinc-200 tracking-tight leading-none tabular-nums">
                      {formatDuration(activeElapsed)}
                    </div>
                  </div>
                </div>
             </div>
          )}

          {/* Task List (Pinned Cards) */}
          <div className="w-full space-y-3 pb-20">
             {tasks.length === 0 && !isAddingTask && (
                <div className="text-center text-zinc-600 py-12">
                   <Clock className="w-12 h-12 mx-auto mb-4 opacity-20" />
                   <p className="text-sm">Time is a resource. Assign it wisely.</p>
                </div>
             )}

             {tasks.map(task => {
               const isActive = activeTaskId === task.id;
               const isDone = task.status === TaskStatus.DONE;
               const taskElapsed = getElapsedMs(task.id);
               
               // Dynamic styles based on state
               const containerClass = isActive 
                  ? "bg-zinc-900 border-zinc-700 ring-1 ring-zinc-700 shadow-lg scale-[1.01]" 
                  : "bg-zinc-900/40 border-zinc-800/50 grayscale opacity-60 hover:opacity-100 hover:grayscale-0 hover:border-zinc-700";
               
               return (
                 <div 
                    key={task.id}
                    className={`
                      relative p-5 rounded-xl border transition-all duration-300 ease-out group
                      ${containerClass}
                      ${isDone ? 'opacity-30' : ''}
                    `}
                 >
                    <div className="flex items-center justify-between">
                       <div className="flex items-center gap-4 min-w-0">
                          {/* Play/Pause Button */}
                          <button
                            onClick={() => toggleTimer(task.id)}
                            className={`
                              w-10 h-10 rounded-full flex items-center justify-center transition-all flex-shrink-0
                              ${isActive 
                                ? 'bg-zinc-100 text-zinc-950 shadow-[0_0_15px_rgba(255,255,255,0.2)]' 
                                : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200'}
                            `}
                          >
                            {isActive ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 ml-0.5 fill-current" />}
                          </button>

                          <div className="flex flex-col min-w-0">
                             <h3 className={`font-medium text-lg truncate ${isDone ? 'line-through' : 'text-zinc-200'}`}>
                                {task.title}
                             </h3>
                             <div className="flex items-center gap-3 text-xs text-zinc-500 mt-1">
                                <span>{formatTarget(task.estimatedHours)}</span>
                                {isActive && <span className="text-green-500 flex items-center gap-1"><span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"/> Active Focus</span>}
                             </div>
                          </div>
                       </div>

                       <div className="flex items-center gap-4">
                          {/* Elapsed Time on Right Side */}
                          {taskElapsed > 0 && (
                            <div className={`font-mono text-base font-medium tabular-nums tracking-tight ${isActive ? 'text-zinc-300' : 'text-zinc-500'}`}>
                               {formatDuration(taskElapsed)}
                            </div>
                          )}

                          <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
                              {/* Reset Button */}
                              <button 
                                 onClick={() => resetTaskTime(task.id)}
                                 className="p-2 text-zinc-600 hover:text-zinc-300 hover:bg-zinc-800 rounded-lg transition-colors"
                                 title="Reset tracked time"
                              >
                                 <RotateCcw className="w-4 h-4" />
                              </button>

                              {/* Delete Button */}
                              <button 
                                 onClick={() => setTaskToDelete(task.id)}
                                 className="p-2 text-zinc-600 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-colors"
                                 title="Delete"
                              >
                                 <Trash2 className="w-4 h-4" />
                              </button>
                           </div>
                       </div>
                    </div>
                 </div>
               );
             })}
          </div>
        </div>
      </div>
      
      {/* Delete Confirmation Modal */}
      {taskToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-[2px] p-4 animate-in fade-in duration-200">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl ring-1 ring-zinc-800 animate-in zoom-in-95 duration-200">
             <div className="flex items-start gap-4">
                <div className="p-3 rounded-full bg-red-900/20 text-red-500 flex-shrink-0">
                   <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                   <h3 className="text-lg font-semibold text-zinc-100 mb-2">Delete this task?</h3>
                   <p className="text-zinc-400 text-sm leading-relaxed mb-6">
                     Are you sure you want to remove this task? All tracked time and progress will be permanently lost.
                   </p>
                </div>
             </div>
             <div className="flex gap-3 justify-end pl-14">
               <Button variant="ghost" onClick={() => setTaskToDelete(null)} size="sm" className="text-zinc-300 hover:text-zinc-100">Cancel</Button>
               <Button variant="danger" onClick={confirmDelete} size="sm" className="bg-red-600 hover:bg-red-500 text-white border-none shadow-lg shadow-red-900/20">Delete Task</Button>
             </div>
          </div>
        </div>
      )}

      {/* No Title Warning Modal */}
      {showTitleWarning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-[2px] p-4 animate-in fade-in duration-200">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl ring-1 ring-zinc-800 animate-in zoom-in-95 duration-200">
             <div className="flex items-start gap-4">
                <div className="p-3 rounded-full bg-zinc-800 text-zinc-100 flex-shrink-0">
                   <AlertCircle className="w-6 h-6" />
                </div>
                <div>
                   <h3 className="text-lg font-semibold text-zinc-100 mb-2">Title Required</h3>
                   <p className="text-zinc-400 text-sm leading-relaxed mb-6">
                     Please give your task a name so you can track your focus accurately.
                   </p>
                </div>
             </div>
             <div className="flex gap-3 justify-end pl-14">
               <Button variant="primary" onClick={() => setShowTitleWarning(false)} size="sm" className="w-full sm:w-auto">Understood</Button>
             </div>
          </div>
        </div>
      )}

    </div>
  );
}