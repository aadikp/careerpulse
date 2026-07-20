import SignupForm from '../components/auth/SignupForm';
import { Activity } from 'lucide-react';

export default function SignupPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 p-6 transition-colors">
      <div className="cp-card w-full max-w-md p-8 sm:p-10 border-zinc-200 dark:border-zinc-800 rounded-md">
        {/* Brand Mark Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 mb-3">
            <Activity className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Create Account
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 font-mono">
            CareerPulse.ai
          </p>
        </div>

        <SignupForm />
      </div>
    </div>
  );
}
