import { useEffect, useState } from 'react';
import api from '../services/api';
import ResumeUpload from '../components/resume/ResumeUpload';
import { FileText, CheckCircle2 } from 'lucide-react';

export default function ResumePage() {
  const [resume, setResume]   = useState(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/resume')
      .then(({ data }) => setResume(data.resume))
      .catch(() => setResume(null))
      .finally(() => setLoading(false));
  }, []);

  function handleUploadSuccess(data) {
    setResume({
      resumeId:   data.resumeId,
      fileName:   data.fileName,
      chunkCount: data.chunkCount,
      updatedAt:  data.updatedAt,
    });
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5 pb-10">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white mb-1">
          My Resume
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
          Upload your resume PDF — skills and context will be indexed for all job description match analyses.
        </p>
      </div>

      {loading ? (
        <div className="cp-card p-5 animate-pulse">
          <div className="h-3.5 bg-zinc-200 dark:bg-zinc-800 rounded w-1/2 mb-2" />
          <div className="h-3 bg-zinc-200 dark:bg-zinc-800 rounded w-1/3" />
        </div>
      ) : resume ? (
        <div className="cp-card p-4 border-l-2 border-l-emerald-600 dark:border-l-emerald-400 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 flex items-center justify-center shrink-0 border border-zinc-200 dark:border-zinc-700">
              <FileText className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-xs text-zinc-900 dark:text-white truncate">
                {resume.fileName}
              </p>
              <p className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 mt-0.5">
                {resume.chunkCount} sections indexed · Updated {new Date(resume.updatedAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 px-2 py-0.5 rounded shrink-0">
            <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" /> ACTIVE
          </span>
        </div>
      ) : (
        <div className="cp-card p-4 text-xs font-mono text-zinc-500 dark:text-zinc-400">
          No resume uploaded yet
        </div>
      )}

      <div className="cp-card p-5">
        <h2 className="text-xs font-mono font-semibold uppercase tracking-wider text-zinc-900 dark:text-white mb-3">
          {resume ? 'Replace Resume' : 'Upload Document'}
        </h2>
        <ResumeUpload currentResume={resume} onUploadSuccess={handleUploadSuccess} />
      </div>
    </div>
  );
}
