import Groq from 'groq-sdk'

const openai = new Groq({ apiKey: process.env.GROQ_API_KEY })

export interface GeneratedQuestion {
  text: string
  options: string[]
  correctAnswer: number
  explanation: string
  category: string
  difficulty: 'EASY' | 'MEDIUM' | 'HARD'
}

export interface QuestionGenerationConfig {
  jobTitle: string
  skills: string[]
  experienceLevel: string
  count?: number
  difficultyMix?: { easy: number; medium: number; hard: number }
  focusTopics?: string[]
  candidateContext?: {
    matchingSkills?: string[]
    missingSkills?: string[]
    yearsExperience?: number
  }
}

// Difficulty presets based on experience level
const DIFFICULTY_PRESETS: Record<string, { easy: number; medium: number; hard: number }> = {
  INTERN:       { easy: 0.6, medium: 0.3, hard: 0.1 },
  JUNIOR:       { easy: 0.5, medium: 0.35, hard: 0.15 },
  MID:          { easy: 0.3, medium: 0.45, hard: 0.25 },
  SENIOR:       { easy: 0.15, medium: 0.4, hard: 0.45 },
  LEAD:         { easy: 0.1, medium: 0.3, hard: 0.6 },
  ENTRY:        { easy: 0.5, medium: 0.35, hard: 0.15 },
  EXPERT:       { easy: 0.1, medium: 0.3, hard: 0.6 },
}

function getDifficultyDistribution(
  experienceLevel: string,
  count: number,
  customMix?: { easy: number; medium: number; hard: number }
) {
  if (customMix) {
    const total = customMix.easy + customMix.medium + customMix.hard
    return {
      easy: Math.round(count * (customMix.easy / total)),
      medium: Math.round(count * (customMix.medium / total)),
      hard: count - Math.round(count * (customMix.easy / total)) - Math.round(count * (customMix.medium / total)),
    }
  }
  const preset = DIFFICULTY_PRESETS[experienceLevel.toUpperCase()] || DIFFICULTY_PRESETS.MID
  const easy = Math.round(count * preset.easy)
  const medium = Math.round(count * preset.medium)
  const hard = count - easy - medium
  return { easy, medium, hard }
}

export async function generateQuestions(
  jobTitleOrConfig: string | QuestionGenerationConfig,
  skills?: string[],
  experienceLevel?: string,
  count?: number
): Promise<GeneratedQuestion[]> {
  // Support both old signature and new config object
  let config: QuestionGenerationConfig
  if (typeof jobTitleOrConfig === 'string') {
    config = {
      jobTitle: jobTitleOrConfig,
      skills: skills || [],
      experienceLevel: experienceLevel || 'MID',
      count: count || 20,
    }
  } else {
    config = jobTitleOrConfig
  }

  const totalCount = config.count || 20
  const dist = getDifficultyDistribution(config.experienceLevel, totalCount, config.difficultyMix)

  // Build dynamic skill focus
  const skillsToAssess = config.focusTopics && config.focusTopics.length > 0
    ? config.focusTopics
    : config.skills

  // Build candidate-aware context for smarter question generation
  let candidateSection = ''
  if (config.candidateContext) {
    const ctx = config.candidateContext
    const parts: string[] = []
    if (ctx.matchingSkills?.length) {
      parts.push(`Candidate's STRONG skills: ${ctx.matchingSkills.join(', ')}. Include advanced questions on these to verify depth.`)
    }
    if (ctx.missingSkills?.length) {
      parts.push(`Candidate's WEAK/MISSING skills: ${ctx.missingSkills.join(', ')}. Include foundational questions on these to assess baseline knowledge.`)
    }
    if (ctx.yearsExperience) {
      parts.push(`Candidate has ${ctx.yearsExperience} years of experience.`)
    }
    if (parts.length > 0) {
      candidateSection = `\n\nCandidate Profile (tailor questions accordingly):\n${parts.join('\n')}`
    }
  }

  const response = await openai.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      {
        role: 'system',
        content: `You are an expert technical interviewer creating dynamic, AI-powered MCQ assessments.
Generate practical, scenario-based questions that test real-world knowledge.
Questions MUST be unique — never repeat patterns or rephrase the same concept.
Each question must have exactly 4 options with ONE correct answer.
Adapt question complexity to the candidate's experience level and skill profile.
Return valid JSON only — no markdown, no explanation outside JSON.`,
      },
      {
        role: 'user',
        content: `Generate ${totalCount} unique MCQ questions for a ${config.experienceLevel} ${config.jobTitle}.

Skills to assess: ${skillsToAssess.join(', ')}

Difficulty Distribution:
- ${dist.easy} EASY (fundamentals, definitions, basic concepts)
- ${dist.medium} MEDIUM (practical application, common patterns, debugging)
- ${dist.hard} HARD (advanced concepts, system design, edge cases, architecture)
${candidateSection}

Requirements:
- Each question MUST be scenario-based or practical where possible
- Distribute questions evenly across the listed skills
- Include real-world code snippets or scenarios when relevant
- Avoid trivial or textbook-only questions — test applied knowledge
- For HARD questions, include system design, performance, or architectural thinking

Return a JSON object with a "questions" array:
{
  "questions": [
    {
      "text": "Scenario-based question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "Why option A (index 0) is correct",
      "category": "React",
      "difficulty": "MEDIUM"
    }
  ]
}

Make sure:
- correctAnswer is the 0-based index (0, 1, 2, or 3)
- Options are distinct and plausible (realistic distractors)
- category matches the skill being tested
- difficulty is exactly "EASY", "MEDIUM", or "HARD"`,
      },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.85,
    max_tokens: 8000,
  })

  try {
    const result = JSON.parse(response.choices[0].message.content!)
    const questions: GeneratedQuestion[] = result.questions || result

    return questions.filter(
      (q: any) =>
        q.text &&
        Array.isArray(q.options) &&
        q.options.length === 4 &&
        typeof q.correctAnswer === 'number' &&
        q.correctAnswer >= 0 &&
        q.correctAnswer <= 3 &&
        q.category &&
        ['EASY', 'MEDIUM', 'HARD'].includes(q.difficulty)
    )
  } catch {
    throw new Error('Failed to generate questions: Invalid AI response')
  }
}
