"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import Image from "next/image"
import { Clock, MapPin } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getListings } from "@/lib/api/listings"
import { getSupabase } from "@/lib/supabase"
import { mapListingRow, type ListingRow } from "@/lib/supabase-mappers"
import { formatCurrency, formatTimeRemaining, getCategoryLabel } from "@/lib/format"
import type { Listing } from "@/lib/types"

interface LiveAuctionsFeedProps {
  limit?: number
  showViewAll?: boolean
}

export function LiveAuctionsFeed({ limit = 6, showViewAll = true }: LiveAuctionsFeedProps) {
  const [, setTick] = useState(0)
  const [listings, setListings] = useState<Listing[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadListings = useCallback(async () => {
    const result = await getListings({ activeOnly: true })
    if (result.error) {
      setError(result.error)
      setListings([])
    } else {
      setError(null)
      setListings(result.data ?? [])
    }
    setIsLoading(false)
  }, [])

  useEffect(() => {
    loadListings()
  }, [loadListings])

  useEffect(() => {
    const interval = setInterval(() => setTick((t) => t + 1), 1000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const supabase = getSupabase()
    const channel = supabase
      .channel("live-listings-feed")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "listings" },
        (payload) => {
          const row = payload.new as ListingRow
          if (row.status !== "active") return
          setListings((prev) => {
            const mapped = mapListingRow(row)
            if (prev.some((l) => l.id === mapped.id)) return prev
            return [mapped, ...prev]
          })
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "listings" },
        (payload) => {
          const row = payload.new as ListingRow
          setListings((prev) =>
            prev.map((l) =>
              l.id === row.id
                ? {
                    ...mapListingRow(row),
                    bidCount: l.bidCount,
                  }
                : l
            )
          )
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const visible = limit ? listings.slice(0, limit) : listings

  if (isLoading) {
    return (
      <div className="py-12 text-center text-muted-foreground">Loading live auctions...</div>
    )
  }

  if (error) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">Could not load auctions</p>
        <p className="mt-1 text-sm text-destructive">{error}</p>
        <Button variant="outline" className="mt-4" onClick={loadListings}>
          Retry
        </Button>
      </div>
    )
  }

  if (visible.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="text-lg font-medium text-foreground">No active auctions yet</p>
        <p className="mt-1 text-muted-foreground">Be the first to list produce on AgriAuct</p>
        {showViewAll && (
          <Button asChild className="mt-4" variant="outline">
            <Link href="/auth/register?role=farmer">Register as Farmer</Link>
          </Button>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((listing) => (
          <Link key={listing.id} href={`/auction/${listing.id}`}>
            <div className="group overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-lg">
              <div className="relative h-48 overflow-hidden">
                <Image
                  src={listing.imageUrl}
                  alt={listing.cropName}
                  fill
                  className="object-cover transition-transform group-hover:scale-105"
                />
                <div className="absolute bottom-2 right-2 rounded-full bg-background/90 px-2 py-1 text-xs font-medium">
                  Grade {listing.qualityGrade}
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-foreground">{listing.cropName}</h3>
                <p className="text-sm text-muted-foreground">{getCategoryLabel(listing.category)}</p>
                {listing.district && listing.state && (
                  <div className="mt-2 flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" />
                    {listing.district}, {listing.state}
                  </div>
                )}
                <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Current Bid</p>
                    <p className="text-lg font-bold text-primary">
                      {formatCurrency(listing.currentHighestBid)}
                    </p>
                  </div>
                  <div className="text-right text-sm">
                    <Clock className="mr-1 inline h-3.5 w-3.5" />
                    {formatTimeRemaining(listing.endTime)}
                  </div>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
      {showViewAll && (
        <div className="text-center">
          <Button asChild variant="outline">
            <Link href="/vendor/browse">View all auctions</Link>
          </Button>
        </div>
      )}
    </div>
  )
}
