import { pool } from "../db.js"
import type { CreateJobInput, PersistedJob } from "./types.js"

export async function enqueue(input: CreateJobInput): Promise<PersistedJob> {
    const response = await pool.query<PersistedJob>(`
        INSERT INTO jobs (type)
        VALUES ($1)
        RETURNING id, type, status, created_at AS "createdAt", started_at AS "startedAt", finished_at AS "finishedAt";
    `, [input.type])

    const persistedJob = response.rows[0]

    if (persistedJob === undefined) {
        throw new Error('Job insertion returned no rows')
    }

    return persistedJob
}

export async function getJob(id: string): Promise<PersistedJob | undefined> {
    const response = await pool.query<PersistedJob>(`
        SELECT id, type, status, created_at AS "createdAt", started_at AS "startedAt", finished_at AS "finishedAt"
        FROM jobs
        WHERE id = $1;
    `, [id])

    return response.rows[0]
}