import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import Spinner from '../components/ui/Spinner';
import { 
  CheckCircle2, 
  XCircle, 
  Activity, 
  Mic, 
  ArrowLeft, 
  Trash2, 
  AlertCircle,
  Lightbulb,
  Building2,
  Briefcase
} from 'lucide-react';

export default function ApplicationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchApplication = async () => {
      try {
        const res = await api.get(`/applications/${id}`);
        setApplication(res.data.data);
      } catch (err) {
        setError('Failed to load application details. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    fetchApplication();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <Spinner size="lg" />
        <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">Computing skill matrix...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="cp-card p-6 text-center max-w-lg mx-auto border-rose-200 dark:border-rose-900/50 bg-rose-50/20 dark:bg-rose-950/20">
        <AlertCircle className="w-8 h-8 text-rose-500 mx-auto mb-2" />
        <p className="text-rose-600 dark:text-rose-400 font-mono text-xs mb-4">{error}</p>
        <div className="flex justify-center gap-3">
          <button onClick={() => window.location.reload()} className="cp-btn-primary text-xs">Retry</button>
          <Link to="/applications">
            <button className="cp-btn-ghost text-xs">Back to Board</button>
          </Link>
        </div>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="cp-card p-6 text-center max-w-lg mx-auto">
        <p className="text-zinc-500 dark:text-zinc-400 text-xs font-mono">ENTRY_NOT_FOUND</p>
      </div>
    );
  }

  const { gapAnalysis } = application;

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this application entry?')) return;
    try {
      await api.delete(`/applications/${application._id}`);
      navigate('/applications');
    } catch (err) {
      alert('Failed to delete application entry.');
    }
  };

  return (
    <div className="space-y-5 pb-10">
      {/* Top Bar */}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <Link 
          to="/applications" 
          className="text-xs font-mono text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Applications
        </Link>
        <button 
          onClick={handleDelete}
          className="cp-btn-ghost text-xs text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900/50 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-1.5"
        >
          <Trash2 className="w-3.5 h-3.5" /> Delete Entry
        </button>
      </div>

      {/* Role Card */}
      <div className="cp-card p-5 border-l-2 border-l-zinc-900 dark:border-l-zinc-100">
        <div className="flex justify-between items-start flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 text-[11px] font-mono uppercase tracking-wider mb-1">
              <Briefcase className="w-3 h-3" /> Position Requirement
            </div>
            <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
              {application.roleTitle}
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5 mt-1 font-mono">
              <Building2 className="w-3.5 h-3.5" /> {application.companyName}
            </p>
          </div>

          <div className="px-3.5 py-1.5 rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-center font-mono">
            <div className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
              {gapAnalysis.matchScore}%
            </div>
            <div className="text-[10px] text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
              Match Score
            </div>
          </div>
        </div>
      </div>

      {/* Section Header */}
      <div className="flex items-center gap-2">
        <Activity className="w-4 h-4 text-zinc-500" />
        <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-900 dark:text-white">Skill Matrix Breakdown</h2>
      </div>

      {/* Two Column Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Matched Skills */}
        <div className="cp-card p-5">
          <div className="flex items-center gap-2 text-zinc-900 dark:text-white font-mono font-semibold text-xs mb-3">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <h3>Matched Skills ({gapAnalysis.matchedSkills?.length || 0})</h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {gapAnalysis.matchedSkills?.length > 0 ? (
              gapAnalysis.matchedSkills.map((skill, i) => (
                <span 
                  key={i} 
                  className="font-mono text-[11px] bg-zinc-100 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 px-2.5 py-1 rounded"
                >
                  {skill}
                </span>
              ))
            ) : (
              <span className="text-xs font-mono text-zinc-400 dark:text-zinc-500">No matched skills</span>
            )}
          </div>
        </div>

        {/* Missing Skills */}
        <div className="cp-card p-5">
          <div className="flex items-center gap-2 text-zinc-900 dark:text-white font-mono font-semibold text-xs mb-3">
            <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            <h3>Identified Skill Gaps ({gapAnalysis.missingSkills?.length || 0})</h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {gapAnalysis.missingSkills?.length > 0 ? (
              gapAnalysis.missingSkills.map((skill, i) => (
                <span 
                  key={i} 
                  className="font-mono text-[11px] bg-zinc-100 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 px-2.5 py-1 rounded"
                >
                  {skill}
                </span>
              ))
            ) : (
              <span className="text-xs font-mono text-zinc-400 dark:text-zinc-500">No skill gaps</span>
            )}
          </div>
        </div>
      </div>

      {/* Suggestions */}
      <div className="cp-card p-5">
        <div className="flex items-center gap-2 text-zinc-900 dark:text-white font-mono font-semibold text-xs mb-3">
          <Lightbulb className="w-3.5 h-3.5 text-zinc-500" />
          <h3>Recommendations</h3>
        </div>
        {gapAnalysis.suggestions?.length > 0 ? (
          <div className="space-y-2.5">
            {gapAnalysis.suggestions.map((sugg, i) => (
              <div key={i} className="flex items-start gap-2.5 p-3 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed font-sans">
                <span className="font-mono font-bold text-[11px] text-zinc-500 shrink-0 mt-0.5">
                  0{i + 1}.
                </span>
                <p className="flex-1">{sugg}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs font-mono text-zinc-400 dark:text-zinc-500">No recommendations</p>
        )}
      </div>

      {/* Start Mock Interview Action */}
      <div className="pt-2 flex justify-center">
        <Link to={`/interview/${application._id}`}>
          <button className="cp-btn-primary py-2.5 px-5 text-xs font-semibold flex items-center gap-2">
            <Mic className="w-3.5 h-3.5" /> Launch AI Mock Interview
          </button>
        </Link>
      </div>
    </div>
  );
}
