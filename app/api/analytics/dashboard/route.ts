import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const companyId = user.companyId
    const { searchParams } = new URL(req.url)
    const rangeDaysParam = parseInt(searchParams.get('rangeDays') || '30')
    const rangeDays = [7, 30, 90].includes(rangeDaysParam) ? rangeDaysParam : 30

    const now = new Date()
    const rangeStart = new Date(now.getTime() - rangeDays * 24 * 60 * 60 * 1000)
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

    const [
      totalJobs,
      jobsInRange,
      activeJobs,
      totalCandidates,
      candidatesInRange,
      newCandidatesThisWeek,
      assessmentsSent,
      assessmentsInRange,
      assessmentsCompleted,
      hiredCount,
      offersInRange,
      avgScore,
      stageBreakdown,
      topJobs,
      recentActivities,
      candidatesData,
    ] = await Promise.all([
      prisma.job.count({ where: { companyId } }),
      prisma.job.count({ where: { companyId, createdAt: { gte: rangeStart } } }),
      prisma.job.count({ where: { companyId, status: 'ACTIVE' } }),
      prisma.candidate.count({ where: { job: { companyId }, isArchived: false } }),
      prisma.candidate.count({
        where: { job: { companyId }, isArchived: false, createdAt: { gte: rangeStart } },
      }),
      prisma.candidate.count({
        where: { job: { companyId }, isArchived: false, createdAt: { gte: sevenDaysAgo } },
      }),
      prisma.assessment.count({ where: { job: { companyId } } }),
      prisma.assessment.count({ where: { job: { companyId }, createdAt: { gte: rangeStart } } }),
      prisma.assessment.count({ where: { job: { companyId }, status: 'COMPLETED' } }),
      prisma.candidate.count({ where: { job: { companyId }, stage: 'HIRED' } }),
      prisma.candidate.count({
        where: { job: { companyId }, stage: 'HIRED', updatedAt: { gte: rangeStart } },
      }),
      prisma.assessment.aggregate({
        where: { job: { companyId }, status: 'COMPLETED', score: { not: null } },
        _avg: { score: true },
      }),
      prisma.candidate.groupBy({
        by: ['stage'],
        where: { job: { companyId }, isArchived: false },
        _count: true,
      }),
      prisma.job.findMany({
        where: { companyId, status: 'ACTIVE' },
        select: {
          id: true,
          title: true,
          department: true,
          totalApplications: true,
          _count: { select: { candidates: true } },
        },
        orderBy: { totalApplications: 'desc' },
        take: 5,
      }),
      prisma.activityLog.findMany({
        where: {
          candidate: { job: { companyId } },
          createdAt: { gte: rangeStart },
        },
        include: {
          candidate: { select: { name: true } },
          user: { select: { name: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
      prisma.candidate.findMany({
        where: { job: { companyId } },
        select: {
          createdAt: true,
          job: { select: { department: true } }
        }
      })
    ])

    const pipelineMap: Record<string, number> = {}
    for (const item of stageBreakdown) {
      pipelineMap[item.stage] = item._count
    }

    // Process candidates over time (last 6 months distribution)
    const candidatesOverTimeMap: Record<string, any> = {}
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    
    // Initialize last 6 months to ensure chart has a continuous timeline
    for (let i = 5; i >= 0; i--) {
      const d = new Date()
      d.setMonth(d.getMonth() - i)
      const monthLabel = monthNames[d.getMonth()]
      candidatesOverTimeMap[monthLabel] = { month: monthLabel }
    }

    // Populate data
    for (const c of candidatesData) {
      const monthLabel = monthNames[c.createdAt.getMonth()]
      if (!candidatesOverTimeMap[monthLabel]) continue

      const rawDept = (c.job?.department || 'Other').trim()
      let dept = rawDept
      if (/engineer|tech/i.test(rawDept)) dept = 'Engineering'
      else if (/design/i.test(rawDept)) dept = 'Design'
      else if (/data/i.test(rawDept)) dept = 'Data'
      
      candidatesOverTimeMap[monthLabel][dept] = (candidatesOverTimeMap[monthLabel][dept] || 0) + 1
    }

    const candidatesOverTime = Object.values(candidatesOverTimeMap)
    console.log('CHART DATA:', JSON.stringify(candidatesOverTime, null, 2))

    return NextResponse.json({
      data: {
        overview: {
          rangeDays,
          totalJobs,
          jobsInRange,
          activeJobs,
          totalCandidates,
          candidatesInRange,
          newCandidatesThisWeek,
          assessmentsSent,
          assessmentsInRange,
          assessmentsCompleted,
          assessmentCompletionRate:
            assessmentsSent > 0 ? Math.round((assessmentsCompleted / assessmentsSent) * 100) : 0,
          hiredCount,
          offersInRange,
          avgAssessmentScore: Math.round(avgScore._avg.score || 0),
        },
        pipeline: {
          APPLIED: pipelineMap['APPLIED'] || 0,
          SCREENING: pipelineMap['SCREENING'] || 0,
          SHORTLISTED: pipelineMap['SHORTLISTED'] || 0,
          ASSESSMENT_SENT: pipelineMap['ASSESSMENT_SENT'] || 0,
          ASSESSMENT_DONE: pipelineMap['ASSESSMENT_DONE'] || 0,
          INTERVIEW: pipelineMap['INTERVIEW'] || 0,
          OFFER: pipelineMap['OFFER'] || 0,
          HIRED: pipelineMap['HIRED'] || 0,
          REJECTED: pipelineMap['REJECTED'] || 0,
        },
        topJobs,
        recentActivities,
        candidatesOverTime,
      },
    })
  } catch (error) {
    console.error('Dashboard analytics error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

