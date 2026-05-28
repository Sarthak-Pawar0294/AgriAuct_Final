export type UserRole = "farmer" | "vendor"

export interface User {
  id: string
  fullName: string
  email: string
  phone: string
  state: string
  district: string
  role: UserRole
  createdAt: Date
}

export type Category = "vegetables" | "fruits" | "grains" | "other"
export type QualityGrade = "A" | "B" | "C"
export type ListingStatus = "active" | "closed"

export interface ListingMeta {
  grade?: QualityGrade
  state?: string
  district?: string
}

export interface Listing {
  id: string
  farmerId: string
  farmerName: string
  cropName: string
  category: Category
  quantity: number
  qualityGrade: QualityGrade
  state: string
  district: string
  startingPrice: number
  currentHighestBid: number
  auctionDuration: number
  startTime: Date
  endTime: Date
  status: ListingStatus
  imageUrl: string
  bidCount: number
  description?: string
  winnerId?: string
  winnerName?: string
}

export interface Bid {
  id: string
  listingId: string
  vendorId: string
  vendorName: string
  amount: number
  createdAt: Date
}

export interface Notification {
  id: string
  userId: string
  message: string
  isRead: boolean
  createdAt: Date
  type: "outbid" | "won" | "auction_ended" | "new_bid"
  listingId?: string
}

export const indianStates = [
  "Andhra Pradesh",
  "Assam",
  "Bihar",
  "Gujarat",
  "Haryana",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Tamil Nadu",
  "Telangana",
  "Uttar Pradesh",
  "West Bengal",
]

export const categories: { value: Category; label: string }[] = [
  { value: "vegetables", label: "Vegetables" },
  { value: "fruits", label: "Fruits" },
  { value: "grains", label: "Grains" },
  { value: "other", label: "Other" },
]

export const qualityGrades: { value: QualityGrade; label: string }[] = [
  { value: "A", label: "Grade A - Premium" },
  { value: "B", label: "Grade B - Standard" },
  { value: "C", label: "Grade C - Economy" },
]
