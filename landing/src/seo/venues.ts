import type { AssignedEvent } from './build-model'
import type { CatalogClass } from '../types/catalog'
import { distanceKm } from './config'
import {
  isBannedVenueName,
  normalizeAddressKey,
  streetLabelFromAddress,
  venueNameFromAddress,
} from './place'

const VENUE_RADIUS_KM = 0.15

export type VenueStat = {
  label: string
  town: string
  count: number
}

type GeoCluster = {
  events: AssignedEvent[]
  classes: CatalogClass[]
}

function clusterEvents(events: AssignedEvent[]): GeoCluster[] {
  const clusters: GeoCluster[] = []
  for (const e of events) {
    let placed = false
    for (const c of clusters) {
      const ref = c.events[0]
      if (
        e.latitude != null &&
        e.longitude != null &&
        ref.latitude != null &&
        ref.longitude != null &&
        distanceKm(e.latitude, e.longitude, ref.latitude, ref.longitude) <= VENUE_RADIUS_KM
      ) {
        c.events.push(e)
        placed = true
        break
      }
      const ek = normalizeAddressKey(e.address)
      const rk = normalizeAddressKey(ref.address)
      if (ek && rk && ek === rk) {
        c.events.push(e)
        placed = true
        break
      }
    }
    if (!placed) clusters.push({ events: [e], classes: [] })
  }
  return clusters
}

const TITLE_VENUE_RE =
  /(?:\s|^)(?:à|au|aux|à la|chez|@)\s+([^,–—\-|]+?)(?:\s*[,|–—\-]|$)/i

function titleVenueCandidates(events: AssignedEvent[]): Map<string, number> {
  const counts = new Map<string, number>()
  for (const e of events) {
    const m = e.title.match(TITLE_VENUE_RE)
    if (!m) continue
    const name = m[1].trim()
    const town = e.assignment.actualTown ?? e.assignment.listedCity.name
    if (isBannedVenueName(name, town)) continue
    const key = name.toLowerCase()
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return counts
}

function schoolNearCluster(cluster: GeoCluster, schools: CatalogClass[]): string | null {
  const ref = cluster.events[0]
  if (ref.latitude == null || ref.longitude == null) return null
  for (const c of schools) {
    if (!c.schoolName?.trim() || c.latitude == null || c.longitude == null) continue
    if (distanceKm(ref.latitude, ref.longitude, c.latitude, c.longitude) <= VENUE_RADIUS_KM) {
      return c.schoolName.trim()
    }
    const ck = normalizeAddressKey(c.address)
    const rk = normalizeAddressKey(ref.address)
    if (ck && rk && ck === rk) return c.schoolName.trim()
  }
  return null
}

function nameCluster(cluster: GeoCluster, schools: CatalogClass[]): string | null {
  const town = cluster.events[0].assignment.actualTown ?? cluster.events[0].assignment.listedCity.name
  const fromAddr = new Map<string, { label: string; n: number }>()
  for (const e of cluster.events) {
    const n = venueNameFromAddress(e.address, town)
    if (!n) continue
    const k = n.toLowerCase()
    const prev = fromAddr.get(k)
    if (prev) prev.n += 1
    else fromAddr.set(k, { label: n, n: 1 })
  }
  if (fromAddr.size > 0) {
    const best = [...fromAddr.values()].sort((a, b) => b.n - a.n)[0]
    return best.label
  }

  const school = schoolNearCluster(cluster, schools)
  if (school) return school

  const titleCounts = titleVenueCandidates(cluster.events)
  for (const [k, n] of [...titleCounts.entries()].sort((a, b) => b[1] - a[1])) {
    if (n >= 2) {
      return cluster.events.find((e) => {
        const m = e.title.match(TITLE_VENUE_RE)
        return m && m[1].trim().toLowerCase() === k
      })!.title
        .match(TITLE_VENUE_RE)![1]
        .trim()
    }
  }
  for (const [k] of titleCounts) {
    const m = cluster.events.find((e) => {
      const t = e.title.match(TITLE_VENUE_RE)
      return t && t[1].trim().toLowerCase() === k
    })
    if (m) return m.title.match(TITLE_VENUE_RE)![1].trim()
  }

  if (cluster.events.length >= 3) {
    const street = streetLabelFromAddress(cluster.events[0].address)
    if (street && !isBannedVenueName(street, town)) return street
  }
  return null
}

/** Geo-clustered venue stats for a pool of events (typically hyperlocal). */
export function buildVenueStats(
  events: AssignedEvent[],
  classes: CatalogClass[],
  limit = 12,
): VenueStat[] {
  const clusters = clusterEvents(events)
  const out: VenueStat[] = []
  for (const cluster of clusters) {
    const label = nameCluster(cluster, classes)
    if (!label) continue
    const town = cluster.events[0].assignment.actualTown ?? cluster.events[0].assignment.listedCity.name
    if (isBannedVenueName(label, town)) continue
    out.push({ label, town, count: cluster.events.length })
  }
  return out.sort((a, b) => b.count - a.count).slice(0, limit)
}

/** Resolve display venue for a single event (schema / cards). */
export function venueLabelForEvent(event: AssignedEvent, classes: CatalogClass[]): string {
  const town = event.assignment.actualTown ?? event.assignment.listedCity.name
  const cluster: GeoCluster = { events: [event], classes: [] }
  return nameCluster(cluster, classes) ?? venueNameFromAddress(event.address, town) ?? town
}