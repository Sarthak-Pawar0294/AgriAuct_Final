import type {
  Bid,
  Category,
  Listing,
  ListingMeta,
  ListingStatus,
  QualityGrade,
} from "./types"

export interface UserRow {
  id: string
  name: string
  email: string
  role: string
  created_at: string
}

/** New schema row (current Supabase project) */
export interface ListingRow {
  id: string
  title?: string | null
  description?: string | null
  crop_type?: string | null
  quantity?: number | null
  base_price?: number | null
  current_price?: number | null
  image_url?: string | null
  seller_id?: string | null
  status?: string | null
  created_at?: string | null
  expires_at?: string | null
  seller?: { name: string } | null
  /** Legacy columns — preserved if present */
  crop_name?: string | null
  category?: string | null
  farmer_id?: string | null
  farmer_name?: string | null
  starting_price?: number | null
  current_highest_bid?: number | null
  end_time?: string | null
  start_time?: string | null
  quality_grade?: string | null
  state?: string | null
  district?: string | null
}

export interface BidRow {
  id: string
  listing_id: string
  bidder_id?: string | null
  vendor_id?: string | null
  vendor_name?: string | null
  amount: number
  created_at: string
  bidder?: { name: string } | null
}

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400&h=300&fit=crop"

const META_PREFIX = "<!--meta:"
const META_SUFFIX = "-->"

export function encodeListingMeta(description: string, meta: ListingMeta): string {
  const base = description.trim()
  const metaBlock = `${META_PREFIX}${JSON.stringify(meta)}${META_SUFFIX}`
  return base ? `${base}\n\n${metaBlock}` : metaBlock
}

export function parseListingDescription(raw: string): {
  description: string
  meta: ListingMeta
} {
  const idx = raw.lastIndexOf(META_PREFIX)
  if (idx === -1) {
    return { description: raw.trim(), meta: {} }
  }
  const description = raw.slice(0, idx).trim()
  const metaJson = raw.slice(idx + META_PREFIX.length, raw.lastIndexOf(META_SUFFIX))
  try {
    return { description, meta: JSON.parse(metaJson) as ListingMeta }
  } catch {
    return { description: raw.trim(), meta: {} }
  }
}

export function mapListingRow(row: ListingRow): Listing {
  const rawDescription = row.description ?? ""
  const { description, meta } = parseListingDescription(rawDescription)

  const title = row.title ?? row.crop_name ?? "Untitled"
  const cropType = (row.crop_type ?? row.category ?? "other") as Category
  const sellerId = row.seller_id ?? row.farmer_id ?? ""
  const sellerName = row.seller?.name ?? row.farmer_name ?? "Seller"
  const basePrice = Number(row.base_price ?? row.starting_price ?? 0)
  const currentPrice = Number(row.current_price ?? row.current_highest_bid ?? basePrice)
  const createdAt = row.created_at ?? row.start_time ?? new Date().toISOString()
  const expiresAt = row.expires_at ?? row.end_time ?? createdAt

  return {
    id: row.id,
    farmerId: sellerId,
    farmerName: sellerName,
    cropName: title,
    category: cropType,
    quantity: Number(row.quantity ?? 0),
    qualityGrade: (meta.grade ?? row.quality_grade ?? "B") as QualityGrade,
    state: meta.state ?? row.state ?? "",
    district: meta.district ?? row.district ?? "",
    startingPrice: basePrice,
    currentHighestBid: currentPrice,
    auctionDuration: 0,
    startTime: new Date(createdAt),
    endTime: new Date(expiresAt),
    status: (row.status ?? "active") as ListingStatus,
    imageUrl: row.image_url || DEFAULT_IMAGE,
    bidCount: 0,
    description,
  }
}

export function mapBidRow(row: BidRow): Bid {
  const bidderId = row.bidder_id ?? row.vendor_id ?? ""
  const bidderName = row.bidder?.name ?? row.vendor_name ?? "Bidder"

  return {
    id: row.id,
    listingId: row.listing_id,
    vendorId: bidderId,
    vendorName: bidderName,
    amount: Number(row.amount),
    createdAt: new Date(row.created_at),
  }
}
