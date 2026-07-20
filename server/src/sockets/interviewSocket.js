import jwt from 'jsonwebtoken';
import Interview from '../models/Interview.js';
import Application from '../models/Application.js';
import { generateInterviewQuestions, evaluateAnswer } from '../services/interviewService.js';

/**
 * Streams text to the client character-by-character for smooth typing output.
 */
function streamText(socket, event, text, delayMs = 15) {
  return new Promise((resolve) => {
    let i = 0;
    const interval = setInterval(() => {
      if (i < text.length) {
        const chunk = text.substring(i, Math.min(i + 3, text.length));
        socket.emit(event, { chunk });
        i += 3;
      } else {
        clearInterval(interval);
        resolve();
      }
    }, delayMs);
  });
}

/**
 * Registers /interview namespace socket handlers and JWT authentication.
 */
export function registerInterviewSocket(io) {
  const interviewNs = io.of('/interview');

  // Socket JWT Authentication Middleware
  interviewNs.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error('Authentication required'));
    }
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      socket.userEmail = decoded.email;
      next();
    } catch (err) {
      return next(new Error('Invalid or expired token'));
    }
  });

  interviewNs.on('connection', (socket) => {
    console.log(`[Socket.io] Interview client connected: ${socket.userEmail}`);

    const originalEmit = socket.emit.bind(socket);
    socket.emit = (ev, ...args) => {
      if (!ev.includes('chunk')) {
        console.log(`[Socket.io] Emitting '${ev}'`);
      }
      return originalEmit(ev, ...args);
    };

    socket.on('start-interview', async ({ applicationId }) => {
      try {
        const application = await Application.findOne({
          _id: applicationId,
          userId: socket.userId,
        });
        if (!application) {
          socket.emit('error-message', { message: 'Application not found or access denied' });
          return;
        }

        let interview = await Interview.findOne({
          applicationId,
          userId: socket.userId,
          status: 'in_progress',
        });

        if (interview) {
          const answeredCount = interview.questions.filter(q => q.userAnswer).length;
          socket.join(`interview:${interview._id}`);
          
          socket.emit('interview-resumed', {
            interviewId: interview._id.toString(),
            questions: interview.questions,
            currentQuestionIndex: answeredCount,
            totalQuestions: interview.questions.length,
          });

          if (answeredCount < interview.questions.length) {
            await streamText(socket, 'question-chunk', interview.questions[answeredCount].questionText);
            socket.emit('question-complete', {
              questionIndex: answeredCount,
              questionText: interview.questions[answeredCount].questionText,
            });
          }
          return;
        }

        socket.emit('status', { message: 'Generating interview questions...' });

        const questionTexts = await generateInterviewQuestions(application);

        interview = await Interview.create({
          applicationId,
          userId: socket.userId,
          questions: questionTexts.map(q => ({ questionText: q })),
          status: 'in_progress',
        });

        socket.join(`interview:${interview._id}`);

        socket.emit('interview-started', {
          interviewId: interview._id.toString(),
          totalQuestions: interview.questions.length,
        });

        await streamText(socket, 'question-chunk', interview.questions[0].questionText);
        socket.emit('question-complete', {
          questionIndex: 0,
          questionText: interview.questions[0].questionText,
        });

      } catch (err) {
        console.error('[Socket.io] start-interview error:', err.message);
        socket.emit('error-message', { message: `Failed to start interview: ${err.message}` });
      }
    });

    socket.on('submit-answer', async ({ interviewId, questionIndex, answer }) => {
      try {
        const interview = await Interview.findOne({
          _id: interviewId,
          userId: socket.userId,
          status: 'in_progress',
        });
        if (!interview) {
          socket.emit('error-message', { message: 'Interview not found or already completed' });
          return;
        }

        if (questionIndex < 0 || questionIndex >= interview.questions.length) {
          socket.emit('error-message', { message: 'Invalid question index' });
          return;
        }

        interview.questions[questionIndex].userAnswer = answer;
        await interview.save();

        socket.emit('status', { message: 'Evaluating your answer...' });

        const application = await Application.findById(interview.applicationId);

        const evaluation = await evaluateAnswer(
          interview.questions[questionIndex].questionText,
          answer,
          application?.jdText || ''
        );

        interview.questions[questionIndex].aiEvaluation = evaluation;
        await interview.save();

        const evalText = `**Strengths:** ${evaluation.strengths}\n\n**Gaps:** ${evaluation.gaps}\n\n**Suggestion:** ${evaluation.suggestion}`;
        await streamText(socket, 'evaluation-chunk', evalText, 12);

        socket.emit('evaluation-complete', {
          questionIndex,
          evaluation,
        });

        const nextIndex = questionIndex + 1;
        if (nextIndex < interview.questions.length) {
          await new Promise(resolve => setTimeout(resolve, 500));

          await streamText(socket, 'question-chunk', interview.questions[nextIndex].questionText);
          socket.emit('question-complete', {
            questionIndex: nextIndex,
            questionText: interview.questions[nextIndex].questionText,
          });
        } else {
          interview.status = 'completed';
          interview.completedAt = new Date();
          await interview.save();

          socket.emit('interview-complete', {
            interviewId: interview._id.toString(),
            message: 'Interview completed! All questions answered.',
          });
        }

      } catch (err) {
        console.error('[Socket.io] submit-answer error:', err.message);
        socket.emit('error-message', { message: `Failed to process answer: ${err.message}` });
      }
    });

    socket.on('end-interview', async ({ interviewId }) => {
      try {
        const interview = await Interview.findOneAndUpdate(
          { _id: interviewId, userId: socket.userId, status: 'in_progress' },
          { status: 'completed', completedAt: new Date() },
          { new: true }
        );
        if (interview) {
          socket.emit('interview-complete', {
            interviewId: interview._id.toString(),
            message: 'Interview ended early.',
          });
        }
      } catch (err) {
        console.error('[Socket.io] end-interview error:', err.message);
      }
    });

    socket.on('disconnect', () => {
      console.log(`[Socket.io] Interview client disconnected: ${socket.userEmail}`);
    });
  });
}
