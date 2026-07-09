import axios from 'axios'
import Constants from 'expo-constants'
import { Platform } from 'react-native'

/** Android emulator: host machine from the VM */
const ANDROID_EMULATOR_HOST = '10.0.2.2'

export const SERVER_PORT = 5000

/** Hosted API — used in production and as a last-resort when local API is down in Expo. */
export const PRODUCTION_API_BASE_URL = 'https://petup-3457.onrender.com'

const HEALTH_PATH = '/api/health'
/** Same stack as app requests (fetch can behave differently on some RN builds). */
const PROBE_TIMEOUT_MS = 8000
const PROBE_ROUNDS = 2
const PROBE_ROUND_GAP_MS = 500
/** Render free tier often sleeps; give health probe longer on HTTPS. */
const PRODUCTION_PROBE_TIMEOUT_MS = 25000

/**
 * LAN IPv4 of the PC running `npm run server` (`ipconfig`).
 * Leave empty (`''`) to rely on Expo host + discovery only.
 * After `npm run server`, console shows: `http://<IP>:5000/api/health`
 */
export const ServerIP = '192.168.1.108'

const IPV4_RE = /^(\d{1,3}\.){3}\d{1,3}$/

function getEnvBaseUrl(): string | null {
  const u = process.env.EXPO_PUBLIC_API_BASE_URL
  return u && u.length > 0 ? u.replace(/\/$/, '') : null
}

/** Release builds must talk to the API over HTTPS (Google Play / TLS in transit). */
function isSecureApiUrl(url: string): boolean {
  return /^https:\/\//i.test(url)
}

function requireProductionHttpsBaseUrl(): string {
  const fromEnv = getEnvBaseUrl()
  if (fromEnv && isSecureApiUrl(fromEnv)) {
    return fromEnv
  }
  return PRODUCTION_API_BASE_URL
}

function getEnvApiHostOnly(): string | null {
  const raw = process.env.EXPO_PUBLIC_API_HOST?.trim()
  if (!raw) return null
  let h = raw.replace(/^https?:\/\//i, '')
  h = h.split('/')[0] ?? h
  h = h.split(':')[0]?.trim() ?? h
  return h.length > 0 ? h : null
}

function isUsableDevApiHost(host: string): boolean {
  const h = host.trim().toLowerCase()
  if (!h || h === 'localhost' || h === '127.0.0.1') return false
  if (h.includes('exp.direct') || h.includes('.exp.') || h.includes('ngrok')) return false
  return IPV4_RE.test(h)
}

function getExpoDevLanHost(): string | null {
  const uri =
    Constants.expoConfig?.hostUri ??
    (Constants as { manifest?: { debuggerHost?: string } }).manifest?.debuggerHost
  if (!uri) return null
  const host = String(uri).split(':')[0]?.trim() ?? ''
  return isUsableDevApiHost(host) ? host : null
}

function isLikelyAndroidEmulator(): boolean {
  if (Platform.OS !== 'android') return false
  const c = Platform.constants as {
    Fingerprint?: string
    Model?: string
    Brand?: string
  }
  const f = (c.Fingerprint || '').toLowerCase()
  const m = (c.Model || '').toLowerCase()
  if (f.startsWith('google/sdk_gphone')) return true
  if (f.includes('emu64') || f.includes('emu32')) return true
  if (m.includes('sdk_gphone') || m.includes('emulator')) return true
  if (f.includes('generic') && f.includes('unknown')) return true
  return false
}

function getSyncWebApiBaseUrl(): string {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    const h = window.location.hostname
    if (h === 'localhost' || h === '127.0.0.1') {
      return `http://127.0.0.1:${SERVER_PORT}`
    }
    return `http://${h}:${SERVER_PORT}`
  }
  return `http://127.0.0.1:${SERVER_PORT}`
}

/** Same host logic as before discovery (native phone / iOS simulator device-ish). */
function getSyncNativePhysicalBaseUrl(): string {
  const expoLan = getExpoDevLanHost()
  const configured = String(ServerIP ?? '').trim()
  const envHost = getEnvApiHostOnly()
  const host =
    envHost ??
    (configured.length > 0 ? configured : null) ??
    expoLan ??
    '192.168.1.108'
  return `http://${host}:${SERVER_PORT}`
}

/**
 * Full base URLs to try with GET /api/health (deduped).
 * Includes 127.0.0.1 on Android for `adb reverse tcp:5000 tcp:5000`.
 */
function collectNativeCandidateBaseUrls(): string[] {
  const urls: string[] = []
  const addHost = (host: string | null | undefined) => {
    if (!host || !String(host).trim()) return
    const h = String(host).trim()
    const u = `http://${h}:${SERVER_PORT}`
    if (!urls.includes(u)) urls.push(u)
  }

  addHost(getEnvApiHostOnly())
  addHost(ServerIP.trim() || undefined)
  addHost(getExpoDevLanHost())
  if (Platform.OS === 'android') addHost('127.0.0.1')
  addHost('192.168.1.108')

  return urls
}

async function probeApiHealth(baseUrl: string): Promise<boolean> {
  const root = baseUrl.replace(/\/$/, '')
  const url = `${root}${HEALTH_PATH}`
  const timeout = /^https:\/\//i.test(root) ? PRODUCTION_PROBE_TIMEOUT_MS : PROBE_TIMEOUT_MS
  try {
    const res = await axios.get(url, {
      timeout,
      validateStatus: (s: number) => s >= 200 && s < 300,
    })
    return res.status === 200
  } catch {
    return false
  }
}

async function pickFirstReachableBase(candidates: string[]): Promise<{ base: string; ok: boolean }> {
  for (let round = 0; round < PROBE_ROUNDS; round++) {
    if (round > 0) {
      await new Promise<void>((resolve) => setTimeout(resolve, PROBE_ROUND_GAP_MS))
    }
    const results = await Promise.all(
      candidates.map(async (base) => ({ base, ok: await probeApiHealth(base) }))
    )
    const winner = results.find((r) => r.ok)
    if (winner) return { base: winner.base, ok: true }
  }
  const fallback = candidates[0] ?? getSyncNativePhysicalBaseUrl()
  return { base: fallback, ok: false }
}

let cachedApiBaseUrl: string | null = null
let resolvePromise: Promise<void> | null = null

/**
 * Picks a working API base (via /api/health). Call once from root layout on native
 * before any axios calls.
 */
export async function ensureApiBaseUrlResolved(): Promise<void> {
  if (cachedApiBaseUrl) return
  if (!resolvePromise) {
    resolvePromise = (async () => {
      try {
        // Release app: HTTPS only — no LAN http:// discovery.
        if (!__DEV__) {
          cachedApiBaseUrl = requireProductionHttpsBaseUrl()
          return
        }

        const fromEnv = getEnvBaseUrl()
        if (fromEnv) {
          cachedApiBaseUrl = fromEnv
          return
        }

        if (Platform.OS === 'web') {
          cachedApiBaseUrl = getSyncWebApiBaseUrl()
          return
        }

        if (Platform.OS === 'android' && isLikelyAndroidEmulator()) {
          cachedApiBaseUrl = `http://${ANDROID_EMULATOR_HOST}:${SERVER_PORT}`
          return
        }

        if (process.env.EXPO_PUBLIC_SKIP_API_PROBE === '1') {
          cachedApiBaseUrl = getSyncNativePhysicalBaseUrl()
          return
        }

        const candidates = collectNativeCandidateBaseUrls()
        const { base: picked, ok: healthOk } = await pickFirstReachableBase(candidates)

        if (healthOk) {
          cachedApiBaseUrl = picked.replace(/\/$/, '')
        } else {
          // Local API down (common) — use hosted Render so auth features still work in Expo.
          const hosted =
            (getEnvBaseUrl() && isSecureApiUrl(getEnvBaseUrl()!))
              ? getEnvBaseUrl()!
              : PRODUCTION_API_BASE_URL
          const hostedOk = await probeApiHealth(hosted)
          cachedApiBaseUrl = hostedOk ? hosted.replace(/\/$/, '') : picked.replace(/\/$/, '')
        }

        if (__DEV__) {
          console.log(
            '[PetUp API] using',
            cachedApiBaseUrl,
            healthOk
              ? '(local health OK)'
              : cachedApiBaseUrl.startsWith('https://')
                ? '(fallback to hosted API — local server offline)'
                : '(no health reply - run API: npm run server, same Wi-Fi)'
          )
        }
      } catch (e) {
        cachedApiBaseUrl = getSyncNativePhysicalBaseUrl()
        if (__DEV__) {
          console.warn('[PetUp API] discovery failed, using default:', e)
        }
      }
    })()
  }
  await resolvePromise
}

/**
 * API base URL. After `ensureApiBaseUrlResolved()` on native, returns the discovered host.
 */
export function getApiBaseUrl(): string {
  if (cachedApiBaseUrl) return cachedApiBaseUrl

  if (!__DEV__) {
    return requireProductionHttpsBaseUrl()
  }

  const fromEnv = getEnvBaseUrl()
  if (fromEnv) return fromEnv

  if (Platform.OS === 'web') {
    return getSyncWebApiBaseUrl()
  }

  if (Platform.OS === 'android' && isLikelyAndroidEmulator()) {
    return `http://${ANDROID_EMULATOR_HOST}:${SERVER_PORT}`
  }

  return getSyncNativePhysicalBaseUrl()
}

function isPrivateLanApiBase(baseUrl: string): boolean {
  try {
    const absolute = baseUrl.startsWith('http') ? baseUrl : `http://${baseUrl}`
    const host = new URL(absolute).hostname
    return isLocalOrPrivateAssetHost(host)
  } catch {
    return false
  }
}

function isLocalOrPrivateAssetHost(host: string): boolean {
  const h = host.split(':')[0].toLowerCase()
  if (h === 'localhost' || h === '127.0.0.1' || h === '10.0.2.2') return true
  if (h.startsWith('192.168.') || h.startsWith('10.')) return true
  return false
}

/**
 * Hosted API for public actions (uploads, password reset) when dev uses a LAN server.
 */
export function getHostedApiBaseUrl(): string {
  const current = getApiBaseUrl().replace(/\/$/, '')
  if (isPrivateLanApiBase(current)) {
    return PRODUCTION_API_BASE_URL.replace(/\/$/, '')
  }
  return current
}

/** @deprecated use getHostedApiBaseUrl */
export function getPublicAssetUploadBaseUrl(): string {
  return getHostedApiBaseUrl()
}

export function extractUploadAssetPath(rawUrl?: string | null): string | null {
  if (!rawUrl) return null
  if (rawUrl.startsWith('/uploads/')) return rawUrl
  const match = rawUrl.match(/\/uploads\/[^?#\s]+/i)
  return match ? match[0] : null
}

export function resolveProductionAssetUrl(rawUrl?: string | null): string {
  const path = extractUploadAssetPath(rawUrl)
  if (!path) return ''
  return `${PRODUCTION_API_BASE_URL.replace(/\/$/, '')}${path}`
}

export function resolveApiAssetUrl(rawUrl?: string | null): string {
  if (!rawUrl) return ''

  const apiBase = getApiBaseUrl().replace(/\/$/, '')

  if (rawUrl.startsWith('/uploads/')) {
    return `${apiBase}${rawUrl}`
  }

  const uploadMatch = rawUrl.match(/\/uploads\/[^?#\s]+/i)
  if (uploadMatch) {
    const path = uploadMatch[0]
    if (/^https?:\/\//i.test(rawUrl)) {
      try {
        const host = new URL(rawUrl).hostname.toLowerCase()
        const apiHost = apiBase.replace(/^https?:\/\//i, '').split('/')[0].split(':')[0].toLowerCase()
        const isPrivate = isLocalOrPrivateAssetHost(host)
        if (isPrivate || host !== apiHost) {
          return `${apiBase}${path}`
        }
      } catch {
        return `${apiBase}${path}`
      }
    } else {
      return `${apiBase}${path}`
    }
  }

  if (!/^https?:\/\//i.test(rawUrl)) return rawUrl

  const apiHost = apiBase.replace(/^https?:\/\//i, '').split('/')[0]
  const scheme = apiBase.startsWith('https://') ? 'https' : 'http'
  return rawUrl.replace(/https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i, `${scheme}://${apiHost}`)
}
