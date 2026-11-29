export type JobStatus = 'pending' | 'running' | 'completed' | 'failed'

export type JobProcesser = (job: Job) => Promise<void>

export type Job = {
    id: string,
    type: 'csv-export',
    status: JobStatus
}

export type CreateJobInput = Pick<Job, 'type'>

export type PersistedJob = Job & {
    createdAt: Date,
    startedAt: Date | null,
    finishedAt: Date | null
}