import Groq from 'groq-sdk'

const openai = new Groq({ apiKey: process.env.GROQ_API_KEY })

export interface SkillMatchResult {
  score: number
  matchingSkills: string[]
  missingSkills: string[]
  summary: string
}

export async function matchSkills(
  candidateSkills: string[],
  jobSkills: string[],
  jobRequirements: string[],
  resumeText: string
): Promise<SkillMatchResult> {
  const response = await openai.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      {
        role: 'system',
        content: `You are an expert technical recruiter. Analyze how well a candidate matches a job.
Consider both explicit skills and inferred abilities from their experience.
Be fair, precise, and thorough. Return valid JSON only.`,
      },
      {
        role: 'user',
        content: `Analyze this candidate's fit for a job and return JSON.

JOB REQUIRED SKILLS: ${jobSkills.join(', ')}

JOB REQUIREMENTS:
${jobRequirements.slice(0, 10).join('\n')}

CANDIDATE SKILLS: ${candidateSkills.join(', ')}

CANDIDATE RESUME (excerpt):
${resumeText.slice(0, 3000)}

Return JSON with:
{
  "score": 85,
  "matchingSkills": ["skills the candidate has that match"],
  "missingSkills": ["required skills the candidate lacks"],
  "summary": "2-3 sentence professional assessment of the candidate's fit"
}`,
      },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.3,
    max_tokens: 1000,
  })

  try {
    const result = JSON.parse(response.choices[0].message.content!) as SkillMatchResult
    result.score = Math.max(0, Math.min(100, Math.round(result.score)))
    return result
  } catch {
    throw new Error('Failed to parse skill match result')
  }
}
