import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { processResume } from '@/lib/ai/process-resume'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const candidate = await prisma.candidate.findFirst({
      where: { id, job: { companyId: user.companyId } },
    })
    if (!candidate) return NextResponse.json({ error: 'Candidate not found' }, { status: 404 })
    if (!candidate.resumeUrl) {
      return NextResponse.json({ error: 'No resume uploaded yet' }, { status: 400 })
    }

    const result = await processResume(id)

    return NextResponse.json({ success: true, data: result })
  } catch (error) {
    console.error('Parse resume error:', error)
    return NextResponse.json({ error: 'Failed to parse resume' }, { status: 500 })
  }
}
