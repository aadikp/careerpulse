import { useState } from 'react';
import KanbanCard from './KanbanCard';

export default function KanbanColumn({ title, stage, applications, onDrop, onStageChange, onDelete }) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    if (e.dataTransfer.types.includes('applicationid')) {
      e.dataTransfer.dropEffect = 'move';
      if (!isDragOver) setIsDragOver(true);
    }
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const applicationId = e.dataTransfer.getData('applicationId');
    const sourceStage = e.dataTransfer.getData('sourceStage');
    
    if (applicationId && sourceStage !== stage) {
      onDrop(applicationId, stage);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`w-full rounded-md p-3.5 flex flex-col gap-2.5 transition-colors duration-150 border ${
        isDragOver
          ? 'bg-zinc-200/50 dark:bg-zinc-800/40 border-dashed border-zinc-400 dark:border-zinc-600'
          : 'bg-zinc-100/50 dark:bg-zinc-950/40 border-zinc-200 dark:border-zinc-800'
      }`}
    >
      <div className="pb-2.5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
        <h2 className="text-xs font-mono font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
          {title}
        </h2>
        <span className="bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-mono rounded px-2 py-0.5 text-[11px] font-semibold">
          {applications.length}
        </span>
      </div>

      <div className="flex flex-col gap-2.5 flex-1 min-w-0">
        {applications.map(app => (
          <KanbanCard 
            key={app._id} 
            application={app} 
            onStageChange={onStageChange} 
            onDelete={onDelete}
          />
        ))}
        {applications.length === 0 && (
          <div className="flex-1 flex items-center justify-center text-zinc-400 dark:text-zinc-600 text-xs text-center p-6 border border-dashed border-zinc-200 dark:border-zinc-800/80 rounded">
            No applications
          </div>
        )}
      </div>
    </div>
  );
}
