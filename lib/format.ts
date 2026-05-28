import { categories, type Category, type QualityGrade } from "./types"

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatTimeRemaining(endTime: Date): string {
  const now = new Date()
  const diff = endTime.getTime() - now.getTime()

  if (diff <= 0) return "Ended"

  const hours = Math.floor(diff / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((diff % (1000 * 60)) / 1000)

  if (hours > 24) {
    const days = Math.floor(hours / 24)
    return `${days}d ${hours % 24}h`
  }

  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }

  return `${minutes}m ${seconds}s`
}

export function getTimeRemainingMs(endTime: Date): number {
  return Math.max(0, endTime.getTime() - Date.now())
}

export function getCategoryLabel(category: Category): string {
  return categories.find((c) => c.value === category)?.label || category
}

export function getQualityLabel(grade: QualityGrade): string {
  return `Grade ${grade}`
}
