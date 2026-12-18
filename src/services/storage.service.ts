import "server-only"

import { connectDB } from "@/lib/db/mongoose"
import { notifyStorageWarning } from "@/services/push.service"

export const STORAGE_WARNING_PERCENT = 75
export const STORAGE_CRITICAL_PERCENT = 90
const DEFAULT_QUOTA_MB = 512
const CACHE_TTL_MS = 5 * 60 * 1000
const ALERT_COOLDOWN_MS = 24 * 60 * 60 * 1000
const ALERT_STATE_ID = "_system_storage_alert"

export type StorageLevel = "ok" | "warning" | "critical"

export type CollectionStorageRow = {
  name: string
  label: string
  count: number
  dataBytes: number
  storageBytes: number
  indexBytes: number
  totalBytes: number
}

export type DatabaseStorageStats = {
  dbName: string
  collectionsCount: number
  objectsCount: number
  dataBytes: number
  storageBytes: number
  indexBytes: number
  totalUsedBytes: number
  usedMB: number
  quotaMB: number
  percent: number
  level: StorageLevel
  topCollections: CollectionStorageRow[]
  checkedAt: string
}

const COLLECTION_LABELS: Record<string, string> = {
  leads: "Leads",
  onlineapplications: "Online applications",
  articles: "Journal articles",
  destinations: "Destinations",
  universities: "Universities",
  study_courses: "Courses",
  courses: "Test prep",
  offering_services: "Services",
  services: "Process steps",
  documentation_timelines: "Visa roadmaps",
  events: "Events",
  testimonials: "Testimonials",
  visa_successes: "Visa success gallery",
  video_stories: "Video stories",
  media: "Media library",
  partners: "Partners",
  team: "Team profiles",
  quiz_countries: "Quiz countries",
  site_content: "Site pages & settings",
  users: "Staff accounts",
  activity: "Activity log",
  pushsubscriptions: "Push subscriptions",
  "fs.chunks": "GridFS file chunks",
  "fs.files": "GridFS file metadata",
}

function labelForCollection(name: string): string {
  if (COLLECTION_LABELS[name]) return COLLECTION_LABELS[name]
  return name.replace(/[._-]+/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase())
}

function resolveQuotaMB(): number {
  const raw = Number(process.env.MONGODB_QUOTA_MB)
  return Number.isFinite(raw) && raw > 0 ? raw : DEFAULT_QUOTA_MB
}

function levelForPercent(percent: number): StorageLevel {
  if (percent >= STORAGE_CRITICAL_PERCENT) return "critical"
  if (percent >= STORAGE_WARNING_PERCENT) return "warning"
  return "ok"
}

let cachedSummary: { value: DatabaseStorageStats; at: number } | null = null
let cachedFull: { value: DatabaseStorageStats; at: number } | null = null
let lastAlertCheckAt = 0

/**
 * Queries MongoDB `dbStats` (and optionally per-collection `$collStats`) to track
 * storage usage against your quota (default 512 MB for MongoDB Atlas M0).
 */
export async function getDatabaseStorageStats(options?: {
  includeCollections?: boolean
  force?: boolean
}): Promise<DatabaseStorageStats | null> {
  const includeCollections = options?.includeCollections ?? false
  const force = options?.force ?? false
  const now = Date.now()

  if (!force) {
    if (includeCollections && cachedFull && now - cachedFull.at < CACHE_TTL_MS) {
      return cachedFull.value
    }
    if (!includeCollections) {
      if (cachedFull && now - cachedFull.at < CACHE_TTL_MS) return cachedFull.value
      if (cachedSummary && now - cachedSummary.at < CACHE_TTL_MS) {
        return cachedSummary.value
      }
    }
  }

  try {
    const conn = await connectDB()
    const db = conn.connection.db
    if (!db) return null

    const raw = (await db.command({ dbStats: 1 })) as Record<string, unknown>
    const dataBytes = Number(raw.dataSize ?? 0)
    const storageBytes = Number(raw.storageSize ?? 0)
    const indexBytes = Number(raw.indexSize ?? 0)
    const totalUsedBytes = storageBytes + indexBytes
    const quotaMB = resolveQuotaMB()
    const usedMB = totalUsedBytes / 1_048_576
    const percent = Math.min(100, (usedMB / quotaMB) * 100)

    let topCollections: CollectionStorageRow[] = []
    if (includeCollections) {
      const list = await db.listCollections({}, { nameOnly: true }).toArray()
      const rows = await Promise.all(
        list
          .filter((c) => !c.name.startsWith("system."))
          .map(async (c): Promise<CollectionStorageRow | null> => {
            try {
              const res = await db
                .collection(c.name)
                .aggregate<{
                  storageStats?: {
                    count?: number
                    size?: number
                    storageSize?: number
                    totalIndexSize?: number
                  }
                }>([{ $collStats: { storageStats: {} } }])
                .toArray()
              const s = res[0]?.storageStats
              if (!s) return null
              const cStorage = Number(s.storageSize ?? 0)
              const cIndex = Number(s.totalIndexSize ?? 0)
              return {
                name: c.name,
                label: labelForCollection(c.name),
                count: Number(s.count ?? 0),
                dataBytes: Number(s.size ?? 0),
                storageBytes: cStorage,
                indexBytes: cIndex,
                totalBytes: cStorage + cIndex,
              }
            } catch {
              return null
            }
          })
      )
      topCollections = rows
        .filter((r): r is CollectionStorageRow => r !== null)
        .sort((a, b) => b.totalBytes - a.totalBytes)
        .slice(0, 8)
    }

    const stats: DatabaseStorageStats = {
      dbName: String(raw.db ?? conn.connection.name ?? "database"),
      collectionsCount: Number(raw.collections ?? 0),
      objectsCount: Number(raw.objects ?? 0),
      dataBytes,
      storageBytes,
      indexBytes,
      totalUsedBytes,
      usedMB,
      quotaMB,
      percent,
      level: levelForPercent(percent),
      topCollections,
      checkedAt: new Date(now).toISOString(),
    }

    cachedSummary = { value: stats, at: now }
    if (includeCollections) cachedFull = { value: stats, at: now }
    return stats
  } catch (error) {
    console.error("[storage] reading dbStats failed", error)
    return null
  }
}

/**
 * Sends a web-push warning to admins when storage crosses 75% or 90%,
 * throttled persistently in MongoDB to at most once every 24 hours
 * (re-alerting immediately if usage escalates from warning to critical).
 */
export async function maybeAlertLowStorage(
  stats?: DatabaseStorageStats | null
): Promise<void> {
  const now = Date.now()
  if (now - lastAlertCheckAt < CACHE_TTL_MS && !stats) return
  lastAlertCheckAt = now

  const current = stats ?? (await getDatabaseStorageStats({ includeCollections: false }))
  if (!current || current.level === "ok") return

  try {
    const conn = await connectDB()
    const col = conn.connection.collection<{
      _id: string
      lastAlertAt?: Date
      lastLevel?: StorageLevel
    }>("site_content")

    const prev = await col.findOne({ _id: ALERT_STATE_ID })
    const prevTime = prev?.lastAlertAt ? new Date(prev.lastAlertAt).getTime() : 0
    const escalated = prev?.lastLevel === "warning" && current.level === "critical"

    if (!escalated && now - prevTime < ALERT_COOLDOWN_MS) return

    const sent = await notifyStorageWarning({
      level: current.level,
      usedMB: current.usedMB,
      quotaMB: current.quotaMB,
      percent: current.percent,
    })

    if (sent > 0) {
      await col.updateOne(
        { _id: ALERT_STATE_ID },
        {
          $set: {
            lastAlertAt: new Date(now),
            lastLevel: current.level,
            usedMB: Number(current.usedMB.toFixed(2)),
            quotaMB: current.quotaMB,
            percent: Number(current.percent.toFixed(1)),
          },
        },
        { upsert: true }
      )
    }
  } catch (error) {
    console.error("[storage] alert throttle check failed", error)
  }
}
