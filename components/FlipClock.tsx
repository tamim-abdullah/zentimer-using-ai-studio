import React from 'react';

interface FlipClockProps {
  time: Date;
  is24Hour: boolean;
}

const FlipCard: React.FC<{ value: number | string; label: string; dimmed?: boolean }> = ({ value, label, dimmed }) => {
  const formattedValue = value.toString().padStart(2, '0');

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative bg-zinc-900 rounded-xl p-4 sm:p-6 shadow-2xl border border-zinc-800 ring-1 ring-zinc-900/50">
        {/* Top/Bottom gloss effect/split line */}
        <div className="absolute top-1/2 left-0 right-0 h-px bg-black/40 z-10 shadow-[0_1px_0_rgba(255,255,255,0.05)]"></div>
        
        <span className={`font-mono text-5xl sm:text-7xl md:text-8xl font-bold tracking-wider leading-none relative z-0 drop-shadow-lg transition-opacity duration-300 ${dimmed ? 'text-zinc-100/30' : 'text-zinc-100'}`}>
          {formattedValue}
        </span>
      </div>
    </div>
  );
};

export const FlipClock: React.FC<FlipClockProps> = ({ time, is24Hour }) => {
  const hours = is24Hour ? time.getHours() : (time.getHours() % 12 || 12);
  
  return (
    <div className="flex flex-col items-center">
      <div className="flex gap-3 sm:gap-6 items-center justify-center p-4 select-none">
        <FlipCard value={hours} label="Hours" />
        <div className="text-4xl sm:text-6xl text-zinc-700 font-light -mt-4 pb-4 animate-pulse">:</div>
        <FlipCard value={time.getMinutes()} label="Minutes" />
        <div className="text-4xl sm:text-6xl text-zinc-700 font-light hidden sm:block -mt-4 pb-4 animate-pulse">:</div>
        <FlipCard value={time.getSeconds()} label="Seconds" dimmed={true} />
      </div>
    </div>
  );
};