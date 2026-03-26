import Groq from 'groq-sdk'

const openai = new Groq({ apiKey: process.env.GROQ_API_KEY })

export interface ParsedResume {
  name: string
  email: string
  phone?: string
  linkedIn?: string
  portfolio?: string
  location?: string
  summary?: string
  skills: string[]
  experience: Array<{
    company: string
    title: string
    startDate?: string
    endDate?: string
    isCurrent?: boolean
    description?: string
  }>
  education: Array<{
    institution: string
    degree: string
    field?: string
    graduationYear?: number
    gpa?: number
  }>
  totalYearsExperience?: number
}

export async function parseResume(resumeText: string): Promise<ParsedResume> {
  const response = await openai.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      {
        role: 'system',
        content: `You are an expert resume parser. Extract structured information from resumes.
Return valid JSON only. No markdown, no explanation, no code blocks.
For dates use "YYYY-MM" format or just year. Calculate total years of experience from work history.
If information is not available, use null for optional fields.`,
      },
      {
        role: 'user',
        content: `Parse this resume and return a JSON object with these exact fields:
{
  "name": "string",
  "email": "string",
  "phone": "string or null",
  "linkedIn": "string or null",
  "portfolio": "string or null",
  "location": "string or null",
  "summary": "2-3 sentence professional summary",
  "skills": ["array", "of", "skill", "strings"],
  "experience": [
    {
      "company": "string",
      "title": "string",
      "startDate": "YYYY-MM or null",
      "endDate": "YYYY-MM or null",
      "isCurrent": false,
      "description": "string or null"
    }
  ],
  "education": [
    {
      "institution": "string",
      "degree": "string",
      "field": "string or null",
      "graduationYear": 2020,
      "gpa": 3.5
    }
  ],
  "totalYearsExperience": 5
}

Resume text:
${resumeText.slice(0, 8000)}`,
      },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.1,
    max_tokens: 2000,
  })

  try {
    return JSON.parse(response.choices[0].message.content!) as ParsedResume
  } catch {
    throw new Error('Failed to parse resume: Invalid JSON from AI')
  }
}
