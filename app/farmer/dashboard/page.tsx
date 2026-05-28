"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { Plus, TrendingUp, Clock, Gavel, Trophy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DashboardLayout } from "@/components/dashboard-layout"
import { useAuth } from "@/lib/auth-context"
import { getListings } from "@/lib/api/listings"
import { formatCurrency, formatTimeRemaining, getTimeRemainingMs } from "@/lib/format"
import type { Listing } from "@/lib/types"

export default function FarmerDashboard() {
  const { user } = useAuth()
  const [, setTick] = useState(0)
  const [listings, setListings] = useState<Listing[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const interval = setInterval(() => setTick((t) => t + 1), 1000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const farmerId = user?.id
    if (!farmerId) {
      setListings([])
      setIsLoading(false)
      return
    }

    async function fetchListings() {
      setIsLoading(true)
      const result = await getListings({ sellerId: farmerId, activeOnly: false })
      setListings(result.data ?? [])
      setIsLoading(false)
    }

    fetchListings()
  }, [user?.id])

  const activeListings = listings.filter((l) => l.status === "active")
  const closedListings = listings.filter((l) => l.status === "closed")

  const totalBids = listings.reduce((sum, l) => sum + l.bidCount, 0)
  const totalEarnings = closedListings.reduce((sum, l) => sum + l.currentHighestBid, 0)

  return (
    <DashboardLayout role="farmer">
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Farmer Dashboard</h1>
            <p className="text-muted-foreground">
              Welcome back{user?.fullName ? `, ${user.fullName}` : ""}
            </p>
          </div>
          <Button asChild>
            <Link href="/farmer/auctions/new">
              <Plus className="mr-2 h-4 w-4" />
              Create Auction
            </Link>
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Active Auctions"
            value={activeListings.length}
            icon={Gavel}
            iconColor="text-primary"
          />
          <StatsCard
            title="Total Bids"
            value={totalBids}
            icon={TrendingUp}
            iconColor="text-chart-2"
          />
          <StatsCard
            title="Closed Auctions"
            value={closedListings.length}
            icon={Trophy}
            iconColor="text-chart-5"
          />
          <StatsCard
            title="Total Earnings"
            value={formatCurrency(totalEarnings)}
            icon={TrendingUp}
            iconColor="text-success"
          />
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Active Auctions</CardTitle>
            <Link
              href="/farmer/auctions"
              className="text-sm font-medium text-primary hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="py-8 text-center text-muted-foreground">Loading auctions...</div>
            ) : activeListings.length === 0 ? (
              <div className="py-8 text-center">
                <Gavel className="mx-auto h-12 w-12 text-muted-foreground/50" />
                <p className="mt-2 text-muted-foreground">No active auctions</p>
                <Button asChild className="mt-4" variant="outline">
                  <Link href="/farmer/auctions/new">Create your first auction</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {activeListings.map((listing) => (
                  <ActiveAuctionCard key={listing.id} listing={listing} />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recently Closed Auctions</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="py-8 text-center text-muted-foreground">Loading auctions...</div>
            ) : closedListings.length === 0 ? (
              <div className="py-8 text-center">
                <Trophy className="mx-auto h-12 w-12 text-muted-foreground/50" />
                <p className="mt-2 text-muted-foreground">No closed auctions yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {closedListings.map((listing) => (
                  <ClosedAuctionCard key={listing.id} listing={listing} />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}

function StatsCard({
  title,
  value,
  icon: Icon,
  iconColor,
}: {
  title: string
  value: string | number
  icon: React.ElementType
  iconColor: string
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="mt-1 text-2xl font-bold text-foreground">{value}</p>
          </div>
          <div className={`rounded-full bg-muted p-3 ${iconColor}`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function ActiveAuctionCard({ listing }: { listing: Listing }) {
  const timeRemaining = getTimeRemainingMs(listing.endTime)
  const isEnding = timeRemaining < 2 * 60 * 60 * 1000

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-center">
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg">
        <Image
          src={listing.imageUrl}
          alt={listing.cropName}
          fill
          className="object-cover"
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold text-foreground">{listing.cropName}</h3>
          <Badge variant="secondary" className="text-xs">
            {listing.quantity} kg
          </Badge>
          <Badge variant="outline" className="text-xs">
            Grade {listing.qualityGrade}
          </Badge>
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span>{listing.bidCount} bids</span>
          <span className={isEnding ? "font-medium text-destructive" : ""}>
            <Clock className="mr-1 inline h-3.5 w-3.5" />
            {formatTimeRemaining(listing.endTime)}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-4 sm:text-right">
        <div>
          <p className="text-sm text-muted-foreground">Current Bid</p>
          <p className="text-lg font-bold text-primary">
            {formatCurrency(listing.currentHighestBid)}
          </p>
        </div>
        <Link href={`/auction/${listing.id}`}>
          <Button variant="outline" size="sm">
            View
          </Button>
        </Link>
      </div>
    </div>
  )
}

function ClosedAuctionCard({ listing }: { listing: Listing }) {
  return (
    <div className="flex flex-col gap-4 rounded-lg border border-border bg-muted/30 p-4 sm:flex-row sm:items-center">
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg">
        <Image
          src={listing.imageUrl}
          alt={listing.cropName}
          fill
          className="object-cover"
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold text-foreground">{listing.cropName}</h3>
          <Badge className="bg-success text-success-foreground">Sold</Badge>
        </div>
        <div className="mt-1 text-sm text-muted-foreground">
          Won by:{" "}
          <span className="font-medium text-foreground">
            {listing.winnerName ?? "—"}
          </span>
        </div>
      </div>
      <div className="sm:text-right">
        <p className="text-sm text-muted-foreground">Final Price</p>
        <p className="text-lg font-bold text-foreground">
          {formatCurrency(listing.currentHighestBid)}
        </p>
      </div>
    </div>
  )
}
