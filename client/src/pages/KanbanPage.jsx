import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import KanbanColumn from '../components/kanban/KanbanColumn';
import Spinner from '../components/ui/Spinner';
import { Plus, Kanban, AlertCircle } from 'lucide-react';

export default function KanbanPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    
    const fetchApplications = async () => {
      try {
        const res = await api.get('/applications');
        if (isMounted) {
          setApplications(res.data.data);
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setError('Failed to load applications. Please try again later.');
          setLoading(false);
        }
      }
    };

    fetchApplications();
    
    return () => {
      isMounted = false;
    };
  }, []);

  const handleStageChange = async (applicationId, newStage) => {
    const previousApplications = [...applications];
    setApplications(apps => 
      apps.map(app => app._id === applicationId ? { ...app, stage: newStage } : app)
    );

    try {
      await api.patch(`/applications/${applicationId}`, { stage: newStage });
    } catch (err) {
      console.error('Failed to update stage:', err);
      setApplications(previousApplications);
    }
  };

  const handleDelete = async (applicationId) => {
    if (!window.confirm('Are you sure you want to delete this application?')) return;

    const previousApplications = [...applications];
    setApplications(apps => apps.filter(app => app._id !== applicationId));

    try {
      await api.delete(`/applications/${applicationId}`);
    } catch (err) {
      console.error('Failed to delete application:', err);
      setApplications(previousApplications);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <Spinner size="lg" />
        <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">Fetching board state...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-[calc(100vh-140px)]">
      {/* Header */}
      <div className="flex justify-between items-center flex-wrap gap-4 mb-5">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">Applications</h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Drag and drop cards across pipeline stages.</p>
        </div>
        <Link to="/applications/new">
          <button className="cp-btn-primary text-xs flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" /> Analyze New JD
          </button>
        </Link>
      </div>

      {error && (
        <div className="cp-card p-3.5 mb-5 border-rose-200 dark:border-rose-900/50 bg-rose-50/20 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 text-xs font-mono flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {applications.length === 0 && !error ? (
        <div className="cp-card p-10 text-center max-w-lg mx-auto my-6">
          <div className="w-10 h-10 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 flex items-center justify-center mx-auto mb-3 border border-zinc-200 dark:border-zinc-700">
            <Kanban className="w-5 h-5" />
          </div>
          <h2 className="text-sm font-bold text-zinc-900 dark:text-white mb-1">Board Empty</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-5 leading-relaxed">
            Analyze a job description to add your first position entry to the board.
          </p>
          <Link to="/applications/new">
            <button className="cp-btn-primary text-xs inline-flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5" /> Analyze New JD
            </button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 w-full pb-6 flex-1 items-start">
          <KanbanColumn 
            title="Applied" 
            stage="applied" 
            applications={applications.filter(a => a.stage === 'applied')} 
            onDrop={handleStageChange}
            onStageChange={handleStageChange}
            onDelete={handleDelete}
          />
          <KanbanColumn 
            title="Interviewing" 
            stage="interviewing" 
            applications={applications.filter(a => a.stage === 'interviewing')} 
            onDrop={handleStageChange}
            onStageChange={handleStageChange}
            onDelete={handleDelete}
          />
          <KanbanColumn 
            title="Offered" 
            stage="offered" 
            applications={applications.filter(a => a.stage === 'offered')} 
            onDrop={handleStageChange}
            onStageChange={handleStageChange}
            onDelete={handleDelete}
          />
          <KanbanColumn 
            title="Rejected" 
            stage="rejected" 
            applications={applications.filter(a => a.stage === 'rejected')} 
            onDrop={handleStageChange}
            onStageChange={handleStageChange}
            onDelete={handleDelete}
          />
        </div>
      )}
    </div>
  );
}
