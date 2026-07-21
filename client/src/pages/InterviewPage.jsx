import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { getInterviewSocket, disconnectInterviewSocket } from '../services/socket';
import Spinner from '../components/ui/Spinner';
import { 
  Terminal, 
  User, 
  Send, 
  CheckCircle2, 
  StopCircle, 
  ArrowLeft, 
  Activity,
  Award,
  AlertCircle
} from 'lucide-react';

export default function InterviewPage() {
  const { applicationId } = useParams();

  // Interview state
  const [interviewId, setInterviewId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [currentStreamingText, setCurrentStreamingText] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingType, setStreamingType] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [canAnswer, setCanAnswer] = useState(false);
  const [answer, setAnswer] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [completionMessage, setCompletionMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const chatEndRef = useRef(null);
  const textareaRef = useRef(null);
  const socketRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, currentStreamingText]);

  useEffect(() => {
    let isMounted = true;

    const init = async () => {
      try {
        const res = await api.post(`/interview/${applicationId}/start`);
        const { interviewId: id } = res.data.data;

        if (!isMounted) return;
        setInterviewId(id);
        setLoading(false);

        const socket = getInterviewSocket();
        socketRef.current = socket;

        socket.on('connect_error', (err) => {
          if (!isMounted) return;
          console.error('[InterviewSocket Error]', err);
          setError(`Real-time WebSocket connection error: ${err.message}`);
        });

        socket.on('interview-started', ({ totalQuestions: total }) => {
          if (!isMounted) return;
          setTotalQuestions(total);
          setIsStreaming(true);
          setStreamingType('question');
          setCurrentStreamingText('');
        });

        socket.on('interview-resumed', ({ questions, currentQuestionIndex: idx, totalQuestions: total }) => {
          if (!isMounted) return;
          setTotalQuestions(total);
          setCurrentQuestionIndex(idx);

          const history = [];
          for (let i = 0; i < idx; i++) {
            history.push({ role: 'ai', text: questions[i].questionText });
            if (questions[i].userAnswer) {
              history.push({ role: 'user', text: questions[i].userAnswer });
            }
            if (questions[i].aiEvaluation?.strengths) {
              history.push({
                role: 'evaluation',
                text: `**Strengths:** ${questions[i].aiEvaluation.strengths}\n\n**Gaps:** ${questions[i].aiEvaluation.gaps}\n\n**Suggestion:** ${questions[i].aiEvaluation.suggestion}`,
              });
            }
          }
          setMessages(history);
          setIsStreaming(true);
          setStreamingType('question');
          setCurrentStreamingText('');
        });

        socket.on('question-chunk', ({ chunk }) => {
          if (!isMounted) return;
          setCurrentStreamingText(prev => prev + chunk);
        });

        socket.on('question-complete', ({ questionIndex, questionText }) => {
          if (!isMounted) return;
          setMessages(prev => [...prev, { role: 'ai', text: questionText }]);
          setCurrentStreamingText('');
          setIsStreaming(false);
          setStreamingType(null);
          setCurrentQuestionIndex(questionIndex);
          setCanAnswer(true);
          setTimeout(() => textareaRef.current?.focus(), 100);
        });

        socket.on('evaluation-chunk', ({ chunk }) => {
          if (!isMounted) return;
          setCurrentStreamingText(prev => prev + chunk);
        });

        socket.on('evaluation-complete', ({ evaluation }) => {
          if (!isMounted) return;
          const evalText = `**Strengths:** ${evaluation.strengths}\n\n**Gaps:** ${evaluation.gaps}\n\n**Suggestion:** ${evaluation.suggestion}`;
          setMessages(prev => [...prev, { role: 'evaluation', text: evalText }]);
          setCurrentStreamingText('');
          setIsStreaming(false);
          setStreamingType(null);
          setIsSubmitting(false);
          setIsStreaming(true);
          setStreamingType('question');
        });

        socket.on('interview-complete', ({ message }) => {
          if (!isMounted) return;
          setIsComplete(true);
          setCompletionMessage(message);
          setIsStreaming(false);
          setCanAnswer(false);
          setIsSubmitting(false);
        });

        socket.on('status', ({ message }) => {
          if (!isMounted) return;
          setMessages(prev => [...prev, { role: 'status', text: message }]);
        });

        socket.on('error-message', ({ message }) => {
          if (!isMounted) return;
          setError(message);
          setIsStreaming(false);
          setIsSubmitting(false);
        });

        // Trigger session start emit
        const startSession = () => {
          socket.emit('start-interview', { applicationId });
        };

        if (socket.connected) {
          startSession();
        } else {
          socket.once('connect', startSession);
        }

      } catch (err) {
        if (!isMounted) return;
        setError(err.response?.data?.message || err.message || 'Failed to start interview session');
        setLoading(false);
      }
    };

    init();

    return () => {
      isMounted = false;
      disconnectInterviewSocket();
    };
  }, [applicationId]);

  const handleSubmit = useCallback(() => {
    if (!answer.trim() || !socketRef.current || isSubmitting) return;

    setMessages(prev => [...prev, { role: 'user', text: answer }]);
    setCanAnswer(false);
    setIsSubmitting(true);
    setIsStreaming(true);
    setStreamingType('evaluation');
    setCurrentStreamingText('');

    socketRef.current.emit('submit-answer', {
      interviewId,
      questionIndex: currentQuestionIndex,
      answer,
    });

    setAnswer('');
  }, [answer, interviewId, currentQuestionIndex, isSubmitting]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleEndInterview = () => {
    if (socketRef.current && interviewId) {
      socketRef.current.emit('end-interview', { interviewId });
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Spinner size="lg" />
        <h2 className="text-sm font-mono font-bold text-zinc-900 dark:text-white uppercase tracking-wider">INIT_SESSION...</h2>
        <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">Synthesizing interview query set.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto pb-32">
      {/* Header Bar */}
      <div className="flex justify-between items-center mb-5 pb-3 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <Link 
            to={`/applications/${applicationId}`} 
            className="text-xs font-mono text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white flex items-center gap-1.5 transition-colors mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Entry
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-white">AI Interview Session</h1>
            {totalQuestions > 0 && (
              <span className="font-mono bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 px-2 py-0.5 rounded text-[11px] font-semibold">
                Q{Math.min(currentQuestionIndex + 1, totalQuestions)}/{totalQuestions}
              </span>
            )}
          </div>
        </div>

        {!isComplete && (
          <button 
            onClick={handleEndInterview} 
            className="cp-btn-ghost text-xs text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900/50 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-1.5"
          >
            <StopCircle className="w-3.5 h-3.5" /> End Session
          </button>
        )}
      </div>

      {error && (
        <div className="cp-card p-3.5 mb-5 border-rose-200 dark:border-rose-900/50 bg-rose-50/20 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 text-xs font-mono flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Developer Console Style Thread */}
      <div className="space-y-4">
        {messages.map((msg, i) => (
          <ChatBubble key={i} role={msg.role} text={msg.text} />
        ))}

        {isStreaming && currentStreamingText && (
          <ChatBubble
            role={streamingType === 'question' ? 'ai' : 'evaluation'}
            text={currentStreamingText}
            isStreaming
          />
        )}

        {isStreaming && !currentStreamingText && (
          <div className="flex items-center gap-2.5 p-3 rounded-md bg-zinc-100/60 dark:bg-zinc-900/60 border border-zinc-200/60 dark:border-zinc-800/60 max-w-xs font-mono text-xs text-zinc-500">
            <Terminal className="w-3.5 h-3.5 text-zinc-400 animate-pulse" />
            <span>{streamingType === 'question' ? 'AI_GENERATING_QUERY...' : 'EVALUATING_RESPONSE...'}</span>
          </div>
        )}

        {isComplete && (
          <div className="cp-card p-6 text-center border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 my-6">
            <div className="w-10 h-10 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white flex items-center justify-center mx-auto mb-3 border border-zinc-200 dark:border-zinc-700">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold font-mono text-zinc-900 dark:text-white uppercase tracking-wider mb-1">SESSION_COMPLETED</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-md mx-auto mb-5 font-sans">
              {completionMessage || `All ${totalQuestions} question evaluation cycles completed. Session transcript recorded.`}
            </p>
            <Link to={`/applications/${applicationId}`}>
              <button className="cp-btn-primary text-xs inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> Return to Application
              </button>
            </Link>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input Bar */}
      {canAnswer && !isComplete && (
        <div className="fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-zinc-950/95 border-t border-zinc-200 dark:border-zinc-800 p-3 z-30 backdrop-blur-md">
          <div className="max-w-4xl mx-auto flex gap-2.5 items-end">
            <textarea
              ref={textareaRef}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your response... (Enter to send, Shift+Enter for newline)"
              className="cp-input flex-1 resize-none py-2.5 px-3.5 text-xs font-sans dark:bg-zinc-900 rounded-md"
              rows={2}
              disabled={isSubmitting}
            />
            <button
              onClick={handleSubmit}
              className="cp-btn-primary h-11 px-4 text-xs font-semibold shrink-0 flex items-center gap-1.5 rounded-md"
              disabled={!answer.trim() || isSubmitting}
            >
              {isSubmitting ? (
                <Spinner size="sm" color="#ffffff" />
              ) : (
                <>
                  Send <Send className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ChatBubble({ role, text, isStreaming = false }) {
  const isAI = role === 'ai';
  const isEval = role === 'evaluation';
  const isUser = role === 'user';
  const isStatus = role === 'status';

  if (isStatus) {
    return (
      <div className="text-center py-1.5 font-mono text-[11px] text-zinc-400 dark:text-zinc-600">
        // {text}
      </div>
    );
  }

  return (
    <div className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className={`w-7 h-7 rounded flex items-center justify-center shrink-0 mt-0.5 border ${
          isEval 
            ? 'bg-zinc-100 dark:bg-zinc-900 border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300' 
            : 'bg-zinc-900 dark:bg-zinc-100 border-zinc-900 dark:border-zinc-100 text-white dark:text-zinc-950'
        }`}>
          {isEval ? <Activity className="w-3.5 h-3.5" /> : <Terminal className="w-3.5 h-3.5" />}
        </div>
      )}

      <div className={`max-w-[80%] rounded-md p-3.5 text-xs leading-relaxed ${
        isUser
          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 shadow-xs'
          : isEval
          ? 'bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100'
          : 'bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100'
      }`}>
        <div className="flex items-center justify-between mb-1 pb-1 border-b border-black/5 dark:border-white/5 font-mono text-[10px] uppercase">
          <span className={isUser ? 'text-zinc-300 dark:text-zinc-600 font-bold' : 'text-zinc-500 font-bold'}>
            {isUser ? 'Candidate' : isEval ? 'Evaluation Feedback' : 'Interviewer Query'}
          </span>
        </div>

        <div className="whitespace-pre-wrap word-break-words font-sans">
          {renderMarkdownText(text)}
          {isStreaming && <span className="inline-block w-1.5 h-3 bg-zinc-400 ml-1 animate-pulse align-middle" />}
        </div>
      </div>

      {isUser && (
        <div className="w-7 h-7 rounded bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 flex items-center justify-center shrink-0 mt-0.5 border border-zinc-900 dark:border-zinc-100">
          <User className="w-3.5 h-3.5" />
        </div>
      )}
    </div>
  );
}

function renderMarkdownText(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="font-semibold text-zinc-900 dark:text-white">{part.slice(2, -2)}</strong>;
    }
    return <span key={i}>{part}</span>;
  });
}
