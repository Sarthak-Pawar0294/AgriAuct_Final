const DEBUG = process.env.NODE_ENV !== "production"

export function apiLog(scope: string, message: string, detail?: unknown) {
  if (!DEBUG) return
  if (detail !== undefined) {
    console.log(`[AgriAuct:${scope}]`, message, detail)
  } else {
    console.log(`[AgriAuct:${scope}]`, message)
  }
}

export function apiError(scope: string, message: string, detail?: unknown) {
  if (detail !== undefined) {
    console.error(`[AgriAuct:${scope}]`, message, detail)
  } else {
    console.error(`[AgriAuct:${scope}]`, message)
  }
}
