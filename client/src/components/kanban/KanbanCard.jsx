import { Link } from 'react-router-dom';
import { Trash2, ExternalLink } from 'lucide-react';

const stageBorders = {
  applied: 'border-l-zinc-400 dark:border-l-zinc-500',
  interviewing: 'border-l-zinc-900 dark:border-l-zinc-100',
  offered: 'border-l-emerald-600 dark:border-l-emerald-400',
  rejected: 'border-l-rose-600 dark:border-l-rose-500',
};

const stageLabels = {
  applied: 'Applied',
  interviewing: 'Interviewing',
  offered: 'Offered',
  rejected: 'Rejected',
};

export default function KanbanCard({ application, onDragStart, onStageChange, onDelete }) {
  const score = application.gapAnalysis?.matchScore || 0;

  const handleDragStart = (e) => {
    e.dataTransfer.setData('applicationId', application._id);
    e.dataTransfer.setData('sourceStage', application.stage);
    e.dataTransfer.effectAllowed = 'move';
    if (onDragStart) onDragStart();
  };

  const handleStageSelect = (e) => {
    e.stopPropagation();
    const newStage = e.target.value;
    if (newStage !== application.stage) {
      onStageChange(application._id, newStage);
    }
  };

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    onDelete(application._id);
  };

  return (
    <div
      draggable="true"
      onDragStart={handleDragStart}
      className={`cp-card p-3.5 border-l-2 ${stageBorders[application.stage]} cursor-grab active:cursor-grabbing hover:border-zinc-400 dark:hover:border-zinc-600 transition-all select-none relative group rounded-md`}
    >
      <div className="flex justify-between items-start gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-xs text-zinc-900 dark:text-white truncate">
            {application.roleTitle}
          </h3>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
            {application.companyName}
          </p>
        </div>
        
        <div className="flex items-center gap-1.5 shrink-0">
          <button 
            onClick={handleDeleteClick}
            className="p-1 rounded text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity"
            title="Delete Entry"
          >
            <Trash2 className="w-3 h-3" />
          </button>
          
          {/* Monospace Match Score Badge */}
          <div className="px-1.5 py-0.5 rounded border border-zinc-200 dark:border-zinc-800 text-[11px] font-mono font-semibold text-zinc-700 dark:text-zinc-300 bg-zinc-50 dark:bg-zinc-950">
            {score}%
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-zinc-100 dark:border-zinc-800/80">
        <Link 
          to={`/applications/${application._id}`}
          className="text-[11px] font-mono text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white flex items-center gap-1"
          draggable="false"
        >
          Details <ExternalLink className="w-2.5 h-2.5" />
        </Link>

        {/* Accessibility Stage Selector */}
        <div onClick={e => e.stopPropagation()}>
          <select
            value={application.stage}
            onChange={handleStageSelect}
            className="text-[10px] font-mono py-0.5 px-1.5 rounded bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 cursor-pointer outline-none"
            aria-label={`Change stage for ${application.roleTitle} at ${application.companyName}`}
          >
            {Object.entries(stageLabels).map(([val, label]) => (
              <option key={val} value={val}>{label}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
