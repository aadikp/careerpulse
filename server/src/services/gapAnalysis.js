import { generateEmbedding, generateCompletion } from './ai/aiService.js';
import { findSimilarChunks } from './vectorSearch.js';

/**
 * Generates skill gap analysis and deterministic match score.
 * 1. Embeds job description text.
 * 2. Retrieves top K semantically matching resume chunks via cosine similarity.
 * 3. Prompts LLM for JSON breakdown of matched vs missing skills and recommendations.
 * 4. Calculates deterministic match score from top chunk similarity averages.
 */
export async function generateGapAnalysis(jdText, resumeChunks) {
  const jdEmbedding = await generateEmbedding({ text: jdText });
  const topChunks = findSimilarChunks(jdEmbedding, resumeChunks, 5);
  const combinedResumeText = topChunks.map(c => c.text).join('\n\n---\n\n');

  const systemPrompt = `You are an expert technical recruiter and career coach.
Your task is to compare a Job Description against a candidate's resume (provided as extracted text chunks).
Identify the matched skills (things the candidate has that the job requires), missing skills (things the job requires but the candidate lacks), and provide brief, actionable suggestions on how the candidate can address the missing skills or frame their existing experience.

IMPORTANT: You MUST respond with ONLY a valid, raw JSON object. Do not include markdown code blocks or any conversational text.
The JSON must strictly match this schema:
{
  "matchedSkills": ["Skill 1", "Skill 2"],
  "missingSkills": ["Skill 3"],
  "suggestions": ["Suggestion 1", "Suggestion 2"]
}`;

  const userPrompt = `
JOB DESCRIPTION:
${jdText}

CANDIDATE RESUME CHUNKS (Most Relevant):
${combinedResumeText}
`;

  const aiResponse = await generateCompletion({
    systemPrompt,
    userPrompt,
    stream: false,
    jsonMode: true,
  });

  try {
    let cleanedResponse = aiResponse.trim();
    if (cleanedResponse.startsWith('```json')) {
      cleanedResponse = cleanedResponse.replace(/^```json\n/, '').replace(/\n```$/, '');
    } else if (cleanedResponse.startsWith('```')) {
      cleanedResponse = cleanedResponse.replace(/^```\n/, '').replace(/\n```$/, '');
    }

    const parsed = JSON.parse(cleanedResponse);

    // Calculate deterministic match score using average vector similarity of top 3 chunks
    const chunksToAverage = topChunks.slice(0, 3);
    const avgSimilarity = chunksToAverage.reduce((sum, chunk) => sum + chunk.similarity, 0) / (chunksToAverage.length || 1);
    const calculatedScore = Math.min(Math.max(Math.round(avgSimilarity * 100), 0), 100);

    return {
      matchedSkills: Array.isArray(parsed.matchedSkills) ? parsed.matchedSkills : [],
      missingSkills: Array.isArray(parsed.missingSkills) ? parsed.missingSkills : [],
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
      matchScore: calculatedScore,
    };
  } catch (err) {
    console.error('[gapAnalysis] Failed to parse AI JSON response:', aiResponse);
    throw new Error('AI returned malformed JSON data.');
  }
}
