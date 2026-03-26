import { Worker } from 'bullmq'
import IORedis from 'ioredis'
import { processResume } from '@/lib/ai/process-resume'
import {
  sendEmail,
  assessmentInviteHtml,
  assessmentCompletedHtml,
  applicationReceivedHtml,
} from '@/lib/email'

const connection = new IORedis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
})

new Worker(
  'resume-processing',
  async (job) => {
    console.log(`[Worker] Processing resume for candidate: ${job.data.candidateId}`)
    await processResume(job.data.candidateId)
    console.log(`[Worker] Resume processed: ${job.data.candidateId}`)
  },
  { connection }
)

new Worker(
  'email-sending',
  async (job) => {
    console.log(`[Worker] Sending email: ${job.name}`)

    switch (job.name) {
      case 'assessment-invite': {
        const { to, candidateName, jobTitle, companyName, assessmentUrl, duration, expiresAt, customMessage } = job.data
        await sendEmail({
          to,
          subject: `Assessment Invitation: ${jobTitle} at ${companyName}`,
          html: assessmentInviteHtml({
            candidateName,
            jobTitle,
            companyName,
            assessmentUrl,
            duration,
            expiresAt: new Date(expiresAt),
            customMessage,
          }),
        })
        break
      }

      case 'assessment-completed': {
        const { to, recruiterName, candidateName, jobTitle, score, passed, resultsUrl } = job.data
        await sendEmail({
          to,
          subject: `Assessment Completed: ${candidateName} scored ${score}%`,
          html: assessmentCompletedHtml({
            recruiterName,
            candidateName,
            jobTitle,
            score,
            passed,
            resultsUrl,
          }),
        })
        break
      }

      case 'application-received': {
        const { to, candidateName, jobTitle, companyName } = job.data
        await sendEmail({
          to,
          subject: `Application Received — ${jobTitle}`,
          html: applicationReceivedHtml({ candidateName, jobTitle, companyName }),
        })
        break
      }

      default:
        console.warn(`[Worker] Unknown email job: ${job.name}`)
    }
  },
  { connection }
)

console.log('[Workers] Resume and email workers started')
