import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import Spinner from '../components/ui/Spinner';
import { 
  FileText, 
  Target, 
  Mic, 
  Plus, 
  ArrowRight, 
  Activity, 
  TrendingUp, 
  Briefcase,
  AlertCircle,
  RefreshCw,
  Kanban
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

export default function DashboardPage() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isDark = theme === 'dark';

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/applications/stats');
        setStats(res.data.data);
      } catch (err) {
        console.error(err);
        setError('Failed to load dashboard data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <Spinner size="lg" />
        <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">Loading metrics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="cp-card p-6 text-center max-w-lg mx-auto border-rose-200 dark:border-rose-900/50 bg-rose-50/20 dark:bg-rose-950/20">
        <AlertCircle className="w-8 h-8 text-rose-500 mx-auto mb-2" />
        <p className="text-rose-600 dark:text-rose-400 font-mono text-xs mb-4">{error}</p>
        <button 
          onClick={() => window.location.reload()} 
          className="cp-btn-ghost text-xs inline-flex items-center gap-2"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Retry
        </button>
      </div>
    );
  }

  const { totalApplications, stageCounts, averageScore, trendData } = stats;

  // Empty state for new users
  if (totalApplications === 0) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center flex-wrap gap-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">Overview</h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Application metrics & skill alignment analysis.</p>
          </div>
        </div>
        
        <div className="cp-card p-10 text-center max-w-xl mx-auto">
          <div className="w-12 h-12 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 flex items-center justify-center mx-auto mb-4 border border-zinc-200 dark:border-zinc-700">
            <Activity className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white mb-2">No Application Records Found</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-md mx-auto mb-6 leading-relaxed">
            Upload your resume and analyze job descriptions to generate match scores and AI interview evaluation sessions.
          </p>
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <Link to="/resume">
              <button className="cp-btn-ghost text-xs flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-zinc-400" /> 1. Upload Resume
              </button>
            </Link>
            <Link to="/applications/new">
              <button className="cp-btn-primary text-xs flex items-center gap-2">
                <Plus className="w-3.5 h-3.5" /> 2. Analyze JD
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const chartData = trendData.map((item, index) => ({
    ...item,
    chartId: `${index}-${item.company}`
  }));

  return (
    <div className="space-y-5 pb-10">
      {/* Page Header */}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">Overview</h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Application pipeline and skill alignment metrics.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/resume">
            <button className="cp-btn-ghost text-xs flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-zinc-400" /> Resume
            </button>
          </Link>
          <Link to="/applications/new">
            <button className="cp-btn-primary text-xs flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5" /> Analyze New JD
            </button>
          </Link>
        </div>
      </div>

      {/* Top Row: Developer Tool Flat Metric Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricWidget 
          title="Total Applications" 
          value={totalApplications} 
          icon={Briefcase}
        />
        <MetricWidget 
          title="Avg Match Score" 
          value={`${averageScore}%`} 
          icon={Target}
        />
        <MetricWidget 
          title="Interview Stage" 
          value={stageCounts.interviewing} 
          icon={Mic}
        />
      </div>

      {/* Pipeline Visualizer */}
      <div className="cp-card p-5">
        <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-mono">
            Pipeline Distribution
          </h2>
          <Link 
            to="/applications" 
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 text-xs font-mono font-semibold text-zinc-900 dark:text-white hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
          >
            <Kanban className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
            Kanban Board
            <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
          </Link>
        </div>
        
        <div className="flex items-center justify-between flex-nowrap gap-2 overflow-x-auto pb-1">
          <PipelineStep label="Applied" count={stageCounts.applied} />
          <PipelineSeparator />
          <PipelineStep label="Interviewing" count={stageCounts.interviewing} />
          <PipelineSeparator />
          <PipelineStep label="Offered" count={stageCounts.offered} />
          <PipelineSeparator />
          <PipelineStep label="Rejected" count={stageCounts.rejected} />
        </div>
      </div>

      {/* Match Score History Chart */}
      <div className="cp-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-zinc-500" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-mono">
              Match Score History
            </h2>
          </div>
          <span className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500">Score Trend</span>
        </div>
        
        {chartData.length > 1 ? (
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 30, left: -20, bottom: 25 }}>
                <CartesianGrid 
                  strokeDasharray="2 2" 
                  vertical={false} 
                  stroke={isDark ? '#27272A' : '#E4E4E7'} 
                />
                <XAxis 
                  dataKey="chartId" 
                  tick={{ fill: isDark ? '#A1A1AA' : '#71717A', fontSize: 11, fontFamily: 'JetBrains Mono' }} 
                  axisLine={false} 
                  tickLine={false} 
                  dy={12}
                  tickFormatter={(val) => {
                    const company = val.split('-').slice(1).join('-');
                    return company.length > 12 ? company.substring(0, 12) + '...' : company;
                  }}
                />
                <YAxis 
                  domain={[0, 100]} 
                  tick={{ fill: isDark ? '#A1A1AA' : '#71717A', fontSize: 11, fontFamily: 'JetBrains Mono' }} 
                  axisLine={false} 
                  tickLine={false} 
                />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '4px', 
                    backgroundColor: isDark ? '#121215' : '#FFFFFF',
                    borderColor: isDark ? '#27272A' : '#E4E4E7',
                    boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
                    color: isDark ? '#FAFAFA' : '#09090B',
                    fontFamily: 'JetBrains Mono',
                    fontSize: '12px'
                  }}
                  labelStyle={{ color: isDark ? '#A1A1AA' : '#71717A', marginBottom: '4px' }}
                  itemStyle={{ color: isDark ? '#FAFAFA' : '#09090B', fontWeight: 600 }}
                  formatter={(value) => [`${value}%`, 'Match Score']}
                  labelFormatter={(label, payload) => {
                    if (payload && payload.length > 0) {
                      return `${payload[0].payload.company} (${payload[0].payload.date})`;
                    }
                    return label;
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="score" 
                  stroke={isDark ? '#FAFAFA' : '#18181B'} 
                  strokeWidth={2}
                  activeDot={{ r: 5, fill: isDark ? '#FAFAFA' : '#18181B', stroke: isDark ? '#09090B' : '#FFFFFF', strokeWidth: 2 }} 
                  dot={{ r: 3, fill: isDark ? '#09090B' : '#FFFFFF', stroke: isDark ? '#FAFAFA' : '#18181B', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-40 flex items-center justify-center bg-zinc-50 dark:bg-zinc-950/40 rounded border border-dashed border-zinc-200 dark:border-zinc-800">
            <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">Analyze at least 2 job descriptions to render your match score trend.</p>
          </div>
        )}
      </div>

    </div>
  );
}

// ── Developer Tool Flat Metric Widget ─────────────────────────────────────────

function MetricWidget({ title, value, icon: Icon }) {
  return (
    <div className="cp-card p-4 flex items-center gap-3.5">
      <div className="w-9 h-9 rounded bg-zinc-100 dark:bg-zinc-800/80 text-zinc-500 dark:text-zinc-400 flex items-center justify-center shrink-0 border border-zinc-200/80 dark:border-zinc-700/80">
        <Icon className="w-4 h-4" />
      </div>
      <div className="overflow-hidden">
        <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 truncate">
          {title}
        </p>
        <p className="text-xl font-bold font-mono text-zinc-900 dark:text-white mt-0.5 tracking-tight">
          {value}
        </p>
      </div>
    </div>
  );
}

function PipelineStep({ label, count }) {
  return (
    <div className="text-center flex-1 min-w-[70px]">
      <div className="text-lg font-bold font-mono text-zinc-900 dark:text-white mb-0.5">
        {count}
      </div>
      <div className="text-[10px] font-mono font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
        {label}
      </div>
    </div>
  );
}

function PipelineSeparator() {
  return (
    <div className="text-zinc-300 dark:text-zinc-700 text-xs shrink-0 font-mono">
      /
    </div>
  );
}
