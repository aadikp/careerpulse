import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Spinner from '../components/ui/Spinner';
import { Activity, Building2, Briefcase, FileText, AlertCircle } from 'lucide-react';

export default function NewApplicationPage() {
  const [formData, setFormData] = useState({ companyName: '', roleTitle: '', jdText: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/applications', formData);
      navigate(`/applications/${res.data.data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create application.');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-center">
        <Spinner size="lg" />
        <h2 className="text-sm font-mono font-bold text-zinc-900 dark:text-white mt-2">Analyzing Skill Requirements...</h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm font-sans">
          Comparing job requirements against your resume chunks. This usually takes 5-10 seconds.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5 pb-10">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white mb-1">
          Analyze New Job Description
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Paste the job description below to analyze skill alignment against your resume.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="cp-card p-6 sm:p-8 space-y-4">
        {error && (
          <div className="flex items-center gap-2 p-3 rounded bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 text-xs font-mono font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        <div>
          <label className="cp-label flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-zinc-400" /> Company Name
          </label>
          <input
            type="text"
            name="companyName"
            className="cp-input"
            value={formData.companyName}
            onChange={handleChange}
            placeholder="e.g. Stripe, Google, Linear"
            required
          />
        </div>

        <div>
          <label className="cp-label flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5 text-zinc-400" /> Role Title
          </label>
          <input
            type="text"
            name="roleTitle"
            className="cp-input"
            value={formData.roleTitle}
            onChange={handleChange}
            placeholder="e.g. Senior Frontend Engineer"
            required
          />
        </div>

        <div>
          <label className="cp-label flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-zinc-400" /> Job Description (Full Text)
          </label>
          <textarea
            name="jdText"
            className="cp-input min-h-[240px] resize-y"
            value={formData.jdText}
            onChange={handleChange}
            placeholder="Paste the target job description requirements, responsibilities, and qualifications..."
            required
          />
        </div>

        <button 
          type="submit" 
          className="cp-btn-primary w-full py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5"
          disabled={loading}
        >
          <Activity className="w-3.5 h-3.5" /> Run Skill Analysis
        </button>
      </form>
    </div>
  );
}
