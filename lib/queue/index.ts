import { Queue } from 'bullmq'
import IORedis from 'ioredis'

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379'
const connection = new IORedis(redisUrl, {
  maxRetriesPerRequest: null,
  tls: redisUrl.startsWith('rediss://') ? {} : undefined,
})

export const resumeQueue = new Queue('resume-processing', { connection })
export const emailQueue = new Queue('email-sending', { connection })

export async function queueResumeProcessing(candidateId: string) {
  await resumeQueue.add(
    'process-resume',
    { candidateId },
    {
      attempts: 3,
      backoff: { type: 'exponential', delay: 5000 },
    }
  )
}

export async function queueEmail(type: string, data: Record<string, any>) {
  await emailQueue.add(type, data, {
    attempts: 3,
    backoff: { type: 'exponential', delay: 2000 },
  })
}
