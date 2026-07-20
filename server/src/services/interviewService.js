import { generateCompletion } from './ai/aiService.js';

/**
 * Generates tailored interview questions based on job description and gap analysis.
 * @param {Object} application - Application document (jdText, gapAnalysis, roleTitle, companyName)
 * @returns {Promise<string[]>} Array of generated question strings
 */
export async function generateInterviewQuestions(application) {
  const { jdText, gapAnalysis, roleTitle, companyName } = application;

  const systemPrompt = `You are a senior technical interviewer at ${companyName} conducting a mock interview for the ${roleTitle} position.

Generate exactly 6 interview questions based on the job description and the candidate's skill gap analysis.

Rules for question generation:
- Mix question types: 2 technical/coding questions, 2 behavioral/situational questions, 1 question probing a missing skill, 1 question about a matched skill (to let the candidate shine)
- Questions should be specific to the job description, not generic
- Each question should be 1-3 sentences
- Order them from easiest to hardest

You MUST respond with ONLY a valid JSON object matching this schema:
{
  "questions": ["Question 1 text", "Question 2 text", ...]
}`;

  const userPrompt = `
JOB DESCRIPTION:
${jdText}

CANDIDATE'S MATCHED SKILLS: ${gapAnalysis.matchedSkills?.join(', ') || 'None identified'}
CANDIDATE'S MISSING SKILLS: ${gapAnalysis.missingSkills?.join(', ') || 'None identified'}
MATCH SCORE: ${gapAnalysis.matchScore || 'N/A'}%
`;

  const aiResponse = await generateCompletion({
    systemPrompt,
    userPrompt,
    stream: false,
    jsonMode: true,
  });

  try {
    let cleaned = aiResponse.trim();
    if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
    }

    const parsed = JSON.parse(cleaned);

    if (!Array.isArray(parsed.questions) || parsed.questions.length === 0) {
      throw new Error('AI returned empty or invalid questions array');
    }

    return parsed.questions;
  } catch (err) {
    console.error('[interviewService] Failed to parse questions JSON:', aiResponse);
    throw new Error(`Failed to generate interview questions: ${err.message}`);
  }
}

/**
 * Evaluates candidate typed answer against question and JD context.
 * @returns {Promise<{strengths: string, gaps: string, suggestion: string}>}
 */
export async function evaluateAnswer(questionText, userAnswer, jdContext) {
  const systemPrompt = `You are an expert technical interviewer evaluating a candidate's answer to an interview question.

Provide a concise evaluation with three parts:
1. strengths — what the candidate did well (1-2 sentences)
2. gaps — what was missing or could be improved (1-2 sentences)  
3. suggestion — a brief, actionable tip for improving the answer (1 sentence)

Be encouraging but honest. If the answer is genuinely good, say so. If it's weak, be constructive.

You MUST respond with ONLY a valid JSON object matching this schema:
{
  "strengths": "What was good...",
  "gaps": "What was missing...",
  "suggestion": "Try to..."
}`;

  const userPrompt = `
INTERVIEW QUESTION: ${questionText}

CANDIDATE'S ANSWER: ${userAnswer}

JOB DESCRIPTION CONTEXT:
${jdContext.substring(0, 1500)}
`;

  const aiResponse = await generateCompletion({
    systemPrompt,
    userPrompt,
    stream: false,
    jsonMode: true,
  });

  try {
    let cleaned = aiResponse.trim();
    if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
    }

    const parsed = JSON.parse(cleaned);
    return {
      strengths: parsed.strengths || '',
      gaps: parsed.gaps || '',
      suggestion: parsed.suggestion || '',
    };
  } catch (err) {
    console.error('[interviewService] Failed to parse evaluation JSON:', aiResponse);
    throw new Error(`Failed to evaluate answer: ${err.message}`);
  }
}
