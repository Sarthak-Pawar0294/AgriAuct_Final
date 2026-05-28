import { getSupabase } from "@/lib/supabase"
import {
  encodeListingMeta,
  mapListingRow,
  type ListingRow,
} from "@/lib/supabase-mappers"
import type { ApiResult } from "@/lib/api/users"
import { apiError, apiLog } from "@/lib/api/log"
import type { Category, Listing, ListingMeta, ListingStatus } from "@/lib/types"

export interface CreateListingInput {
  sellerId: string
  title: string
  description: string
  cropType: Category
  quantity: number
  basePrice: number
  imageUrl: string
  expiresAt: Date
  meta: ListingMeta
}

export interface GetListingsOptions {
  status?: ListingStatus
  sellerId?: string
  activeOnly?: boolean
}

const LISTING_SELECT = "*, seller:users!seller_id ( name )"

function formatDbError(error: { message: string; code?: string; details?: string }) {
  if (error.code === "23503") {
    return "Seller must exist in users table before creating a listing. Log out, register again, or run migration.sql."
  }
  return error.message
}

export async function createListing(
  input: CreateListingInput
): Promise<ApiResult<Listing>> {
  apiLog("createListing", "start", {
    sellerId: input.sellerId,
    title: input.title,
    cropType: input.cropType,
    basePrice: input.basePrice,
  })

  if (!input.title.trim()) {
    return { data: null, error: "Title is required" }
  }
  if (!Number.isFinite(input.quantity) || input.quantity <= 0) {
    return { data: null, error: "Quantity must be greater than zero" }
  }
  if (!Number.isFinite(input.basePrice) || input.basePrice < 0) {
    return { data: null, error: "Base price must be zero or greater" }
  }
  if (!input.sellerId) {
    return { data: null, error: "Seller id is required" }
  }

  try {
    const supabase = getSupabase()
    const fullDescription = encodeListingMeta(input.description, input.meta)

    const payload = {
      title: input.title.trim(),
      description: fullDescription,
      crop_type: input.cropType,
      quantity: input.quantity,
      base_price: input.basePrice,
      current_price: input.basePrice,
      image_url: input.imageUrl,
      seller_id: input.sellerId,
      status: "active",
      expires_at: input.expiresAt.toISOString(),
    }

    apiLog("createListing", "insert payload", payload)

    const { data, error } = await supabase
      .from("listings")
      .insert(payload)
      .select("*")
      .single()

    if (error) {
      apiError("createListing", "insert failed", {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      })
      return { data: null, error: formatDbError(error) }
    }

    apiLog("createListing", "success", { id: data?.id })
    return { data: mapListingRow(data as ListingRow), error: null }
  } catch (err) {
    apiError("createListing", "exception", err)
    return {
      data: null,
      error: err instanceof Error ? err.message : "Failed to create listing",
    }
  }
}

export async function getListings(
  options: GetListingsOptions = {}
): Promise<ApiResult<Listing[]>> {
  apiLog("getListings", "start", options)

  try {
    const supabase = getSupabase()
    let query = supabase.from("listings").select(LISTING_SELECT).order("created_at", {
      ascending: false,
    })

    if (options.status) {
      query = query.eq("status", options.status)
    } else if (options.activeOnly !== false) {
      query = query.eq("status", "active")
    }

    if (options.sellerId) {
      query = query.eq("seller_id", options.sellerId)
    }

    let { data, error } = await query

    if (error) {
      apiLog("getListings", "join select failed, retrying *", {
        message: error.message,
        code: error.code,
      })
      let fallback = supabase.from("listings").select("*").order("created_at", {
        ascending: false,
      })
      if (options.status) {
        fallback = fallback.eq("status", options.status)
      } else if (options.activeOnly !== false) {
        fallback = fallback.eq("status", "active")
      }
      if (options.sellerId) {
        fallback = fallback.eq("seller_id", options.sellerId)
      }
      const retry = await fallback
      data = retry.data
      error = retry.error
    }

    if (error) {
      apiError("getListings", "fetch failed", error)
      return { data: null, error: error.message }
    }

    const mapped = (data as ListingRow[]).map(mapListingRow)
    apiLog("getListings", `success — ${mapped.length} row(s)`)
    return { data: mapped, error: null }
  } catch (err) {
    apiError("getListings", "exception", err)
    return {
      data: null,
      error: err instanceof Error ? err.message : "Failed to fetch listings",
    }
  }
}

export async function getListingsByIds(ids: string[]): Promise<ApiResult<Listing[]>> {
  if (ids.length === 0) return { data: [], error: null }

  try {
    const supabase = getSupabase()
    let { data, error } = await supabase.from("listings").select(LISTING_SELECT).in("id", ids)

    if (error) {
      const retry = await supabase.from("listings").select("*").in("id", ids)
      data = retry.data
      error = retry.error
    }

    if (error) return { data: null, error: error.message }
    return { data: (data as ListingRow[]).map(mapListingRow), error: null }
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "Failed to fetch listings",
    }
  }
}

export async function getListingById(id: string): Promise<ApiResult<Listing>> {
  if (!id) return { data: null, error: "Listing id is required" }

  try {
    const supabase = getSupabase()
    let { data, error } = await supabase
      .from("listings")
      .select(LISTING_SELECT)
      .eq("id", id)
      .single()

    if (error) {
      const retry = await supabase.from("listings").select("*").eq("id", id).single()
      data = retry.data
      error = retry.error
    }

    if (error) return { data: null, error: error.message }
    return { data: mapListingRow(data as ListingRow), error: null }
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "Failed to fetch listing",
    }
  }
}

export async function updateListingPrice(
  listingId: string,
  currentPrice: number
): Promise<ApiResult<null>> {
  try {
    const supabase = getSupabase()
    const { error } = await supabase
      .from("listings")
      .update({ current_price: currentPrice })
      .eq("id", listingId)

    if (error) return { data: null, error: error.message }
    return { data: null, error: null }
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "Failed to update listing price",
    }
  }
}

export async function closeListing(listingId: string): Promise<ApiResult<null>> {
  try {
    const supabase = getSupabase()
    const { error } = await supabase
      .from("listings")
      .update({ status: "closed" })
      .eq("id", listingId)

    if (error) return { data: null, error: error.message }
    return { data: null, error: null }
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "Failed to close listing",
    }
  }
}
