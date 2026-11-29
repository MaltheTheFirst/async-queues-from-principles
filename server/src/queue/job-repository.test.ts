import { describe, it, expect, beforeEach, afterAll } from "vitest"
import { enqueue, getJob } from "./job-repository.js"
import { pool } from "../db.js"
import { randomUUID } from "node:crypto"
import type { CreateJobInput } from "./types.js"

describe('Job repository', () => {
    beforeEach(async () => {
        await pool.query(`TRUNCATE TABLE jobs;`)
    })

    afterAll(async () => {
        await pool.end()
    })

    it('creates a pending job with database-generated defaults', async () => {
        const input: CreateJobInput = {
            type: 'csv-export'
        }

        const job = await enqueue(input)

        expect(typeof job.id).toBe('string')
        expect(job.id.length).toBeGreaterThan(0)
        expect(job.type).toBe(input.type)
        expect(job.status).toBe('pending')
        expect(job.createdAt).toBeInstanceOf(Date)
        expect(job.startedAt).toBeNull()
        expect(job.finishedAt).toBeNull()
    })

    it('retrieves a persisted job by its ID', async () => {
        const input: CreateJobInput = {
            type: 'csv-export'
        }

        const job = await enqueue(input)

        const retrievedJob = await getJob(job.id)

        expect(retrievedJob).toEqual(job)
    })

    it('returns undefined when no job exists for the supplied UUID', async () => {
        const id = randomUUID()

        const retrievedJob = await getJob(id)

        expect(retrievedJob).toBeUndefined()
    })

    it('generates unique IDs for jobs with identical inputs', async () => {
        const input: CreateJobInput = {
            type: 'csv-export'
        }

        const jobA = await enqueue(input)
        const jobB = await enqueue(input)

        expect(jobA.id).not.toBe(jobB.id)
    })
})