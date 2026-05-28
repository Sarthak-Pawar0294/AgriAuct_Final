import { getSupabase } from "@/lib/supabase"
import { mapBidRow, type BidRow } from "@/lib/supabase-mappers"
import { getListingById, updateListingPrice } from "@/lib/api/listings"
import type { ApiResult } from "@/lib/api/users"
import { apiError, apiLog } from "@/lib/api/log"
import type { Bid } from "@/lib/types"

const BID_SELECT = "*, bidder:users!bidder_id ( name )"

function formatDbError(error: { message: string; code?: string }) {
  if (error.code === "23503") {
    return "Bidder must exist in users table before placing a bid. Log in again after registering."
  }
  return error.message
}

export async function getBidsByBidder(bidderId: string): Promise<ApiResult<Bid[]>> {
  if (!bidderId) return { data: null, error: "Bidder id is required" }

  try {
    const supabase = getSupabase()
    let { data, error } = await supabase
      .from("bids")
      .select(BID_SELECT)
      .eq("bidder_id", bidderId)
      .order("created_at", { ascending: false })

    if (error) {
      const retry = await supabase
        .from("bids")
        .select("*")
        .eq("bidder_id", bidderId)
        .order("created_at", { ascending: false })
      data = retry.data
      error = retry.error
    }

    if (error) return { data: null, error: error.message }
    return { data: (data as BidRow[]).map(mapBidRow), error: null }
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "Failed to fetch bids",
    }
  }
}

export async function getBidsForListing(listingId: string): Promise<ApiResult<Bid[]>> {
  if (!listingId) return { data: null, error: "Listing id is required" }

  try {
    const supabase = getSupabase()
    let { data, error } = await supabase
      .from("bids")
      .select(BID_SELECT)
      .eq("listing_id", listingId)
      .order("created_at", { ascending: false })

    if (error) {
      const retry = await supabase
        .from("bids")
        .select("*")
        .eq("listing_id", listingId)
        .order("created_at", { ascending: false })
      data = retry.data
      error = retry.error
    }

    if (error) return { data: null, error: error.message }
    return { data: (data as BidRow[]).map(mapBidRow), error: null }
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "Failed to fetch bids",
    }
  }
}

export async function createBid(input: {
  listingId: string
  bidderId: string
  amount: number
}): Promise<ApiResult<Bid>> {
  const { listingId, bidderId, amount } = input

  apiLog("createBid", "start", { listingId, bidderId, amount })

  if (!listingId) return { data: null, error: "Listing id is required" }
  if (!bidderId) return { data: null, error: "Bidder id is required" }
  if (!Number.isFinite(amount) || amount <= 0) {
    return { data: null, error: "Bid amount must be greater than zero" }
  }

  const listingResult = await getListingById(listingId)
  if (listingResult.error || !listingResult.data) {
    apiError("createBid", "listing not found", listingResult.error)
    return { data: null, error: listingResult.error ?? "Listing not found" }
  }

  const listing = listingResult.data

  if (listing.status === "closed") {
    return { data: null, error: "This auction has ended" }
  }

  if (new Date(listing.endTime).getTime() <= Date.now()) {
    return { data: null, error: "This auction has expired" }
  }

  if (amount <= listing.currentHighestBid) {
    return {
      data: null,
      error: `Bid must be higher than current price (${listing.currentHighestBid})`,
    }
  }

  try {
    const supabase = getSupabase()

    const { data: bidData, error: bidError } = await supabase
      .from("bids")
      .insert({
        listing_id: listingId,
        bidder_id: bidderId,
        amount,
      })
      .select(BID_SELECT)
      .single()

    if (bidError) {
      apiError("createBid", "insert failed", {
        message: bidError.message,
        code: bidError.code,
        details: bidError.details,
      })
      return { data: null, error: formatDbError(bidError) }
    }

    const priceUpdate = await updateListingPrice(listingId, amount)
    if (priceUpdate.error) {
      apiError("createBid", "price update failed", priceUpdate.error)
      return { data: null, error: priceUpdate.error }
    }

    apiLog("createBid", "success", { bidId: bidData?.id, amount })
    return { data: mapBidRow(bidData as BidRow), error: null }
  } catch (err) {
    apiError("createBid", "exception", err)
    return {
      data: null,
      error: err instanceof Error ? err.message : "Failed to place bid",
    }
  }
}
