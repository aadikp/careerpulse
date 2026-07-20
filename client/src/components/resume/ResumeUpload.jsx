import { useRef, useState } from 'react';
import api from '../../services/api';
import Spinner from '../ui/Spinner';
import { UploadCloud, FileText, CheckCircle2, AlertCircle } from 'lucide-react';

export default function ResumeUpload({ currentResume, onUploadSuccess }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');

  function handleDragOver(e) {
    e.preventDefault();
    setDragging(true);
  }

  function handleDragLeave() {
    setDragging(false);
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }

  function handleInputChange(e) {
    const file = e.target.files[0];
    if (file) processFile(file);
    e.target.value = '';
  }

  async function processFile(file) {
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setStatus('error');
      setMessage('Only PDF files are accepted');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setStatus('error');
      setMessage('File is too large — maximum size is 5 MB');
      return;
    }

    setStatus('uploading');
    setMessage('');

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const { data } = await api.post('/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setStatus('success');
      setMessage(`Indexed ${data.chunkCount} sections`);
      onUploadSuccess?.(data);
    } catch (err) {
      setStatus('error');
      setMessage(err.response?.data?.message || 'Upload failed — please try again');
    }
  }

  const isUploading = status === 'uploading';

  return (
    <div className="space-y-3">
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload resume PDF"
        onClick={() => !isUploading && inputRef.current?.click()}
        onKeyDown={(e) => e.key === 'Enter' && !isUploading && inputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`border border-dashed rounded-md p-6 text-center transition-colors select-none ${
          isUploading
            ? 'cursor-not-allowed border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950'
            : dragging
            ? 'border-zinc-500 bg-zinc-100 dark:bg-zinc-900 cursor-pointer'
            : 'border-zinc-300 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-700 bg-zinc-50/50 dark:bg-zinc-950/40 cursor-pointer'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          onChange={handleInputChange}
          id="resume-file-input"
        />

        {isUploading ? (
          <div className="flex flex-col items-center gap-2 py-1">
            <Spinner size="md" />
            <p className="font-mono text-xs font-semibold text-zinc-900 dark:text-white">
              INDEXING_RESUME...
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-sans">
              Extracting text and analyzing skills.
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1.5">
            <div className="w-9 h-9 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 flex items-center justify-center mb-0.5 border border-zinc-200 dark:border-zinc-700">
              {currentResume ? <FileText className="w-4 h-4" /> : <UploadCloud className="w-4 h-4" />}
            </div>
            <p className="font-semibold text-xs text-zinc-900 dark:text-white">
              {currentResume ? 'Replace PDF Document' : 'Upload PDF Document'}
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Drag & drop PDF here, or <span className="text-zinc-900 dark:text-zinc-100 font-medium underline">browse files</span>
            </p>
            <span className="text-[10px] font-mono text-zinc-400 dark:text-zinc-500 mt-0.5">
              MAX_SIZE: 5 MB · FORMAT: PDF
            </span>
          </div>
        )}
      </div>

      {status === 'success' && (
        <div className="flex items-center gap-2 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded p-2.5 text-xs text-zinc-800 dark:text-zinc-200 font-mono">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <p>{message}</p>
        </div>
      )}

      {status === 'error' && (
        <div className="flex items-center gap-2 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 rounded p-2.5 text-xs text-rose-600 dark:text-rose-400 font-mono">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <p>{message}</p>
        </div>
      )}
    </div>
  );
}
