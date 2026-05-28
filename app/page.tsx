import Link from "next/link"
import { ArrowRight, Leaf, TrendingUp, Users, Shield, Clock, Award } from "lucide-react"
import { Button } from "@/components/ui/button"
import { LiveAuctionsFeed } from "@/components/live-auctions-feed"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <Leaf className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">AgriAuct</span>
          </Link>
          <nav className="hidden items-center gap-6 md:flex">
            <Link href="#features" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              Features
            </Link>
            <Link href="#how-it-works" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              How It Works
            </Link>
            <Link href="/auth/login" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              Login
            </Link>
            <Button asChild>
              <Link href="/auth/register">Get Started</Link>
            </Button>
          </nav>
          <div className="flex items-center gap-2 md:hidden">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/auth/login">Login</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/auth/register">Register</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative flex min-h-[calc(100vh-4rem)] items-center overflow-hidden px-4 py-24 sm:px-6 sm:py-32 lg:px-8 lg:py-40">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background" />
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Connecting Farmers Directly to Vendors Through Live Auctions
          </h1>
          <p className="mx-auto mt-8 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground sm:mt-10 sm:text-xl">
            AgriAuct empowers Indian farmers to get fair prices for their produce through transparent, 
            real-time online auctions. No middlemen, better profits.
          </p>
          <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:mt-14 sm:flex-row">
            <Button size="lg" asChild className="w-full sm:w-auto">
              <Link href="/auth/register?role=farmer">
                Register as Farmer
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="w-full sm:w-auto">
              <Link href="/auth/register?role=vendor">
                Register as Vendor
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Stats Section — TODO: Load platform analytics from backend */}
      <section className="border-y border-border bg-muted/50 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 md:grid-cols-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-primary sm:text-4xl">—</div>
            <div className="mt-1 text-sm text-muted-foreground">Active Farmers</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-primary sm:text-4xl">—</div>
            <div className="mt-1 text-sm text-muted-foreground">Verified Vendors</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-primary sm:text-4xl">—</div>
            <div className="mt-1 text-sm text-muted-foreground">Auctions Completed</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-primary sm:text-4xl">—</div>
            <div className="mt-1 text-sm text-muted-foreground">States Covered</div>
          </div>
        </div>
      </section>

      {/* Live Auctions Feed */}
      <section id="auctions" className="px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Live Auctions
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
              Browse real listings from farmers across India. Updated in real time.
            </p>
          </div>
          <div className="mt-12">
            <LiveAuctionsFeed limit={6} />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Why Choose AgriAuct?
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
              Our platform provides everything farmers and vendors need for successful agricultural trading.
            </p>
          </div>
          <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            <FeatureCard
              icon={TrendingUp}
              title="Better Prices"
              description="Competitive bidding ensures farmers get the best market rates for their produce, eliminating middlemen margins."
            />
            <FeatureCard
              icon={Clock}
              title="Real-Time Bidding"
              description="Live auction updates with instant notifications keep you informed about every bid as it happens."
            />
            <FeatureCard
              icon={Shield}
              title="Secure Transactions"
              description="Verified users and secure payment processes protect both farmers and vendors in every transaction."
            />
            <FeatureCard
              icon={Users}
              title="Direct Connection"
              description="Connect directly with verified vendors across India without any intermediaries or brokers."
            />
            <FeatureCard
              icon={Leaf}
              title="Quality Grades"
              description="Standardized quality grading system helps vendors make informed decisions about produce quality."
            />
            <FeatureCard
              icon={Award}
              title="Transparent Process"
              description="Complete visibility into bid history and auction progress ensures fair and transparent trading."
            />
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="bg-muted/30 px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              How It Works
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
              Getting started with AgriAuct is simple. Follow these steps to begin trading.
            </p>
          </div>
          <div className="mt-16 grid gap-8 lg:grid-cols-2">
            {/* For Farmers */}
            <div className="rounded-2xl border border-border bg-card p-8">
              <div className="mb-6 inline-flex items-center rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                For Farmers
              </div>
              <div className="space-y-6">
                <Step number={1} title="Register Your Account" description="Sign up with your details and verify your identity as a farmer." />
                <Step number={2} title="List Your Produce" description="Add details about your crop, quantity, quality grade, and set a starting price." />
                <Step number={3} title="Start Auction" description="Set auction duration and let vendors compete for your produce." />
                <Step number={4} title="Get Paid" description="Receive payment from the winning bidder directly to your account." />
              </div>
            </div>
            {/* For Vendors */}
            <div className="rounded-2xl border border-border bg-card p-8">
              <div className="mb-6 inline-flex items-center rounded-full bg-accent/80 px-4 py-2 text-sm font-medium text-accent-foreground">
                For Vendors
              </div>
              <div className="space-y-6">
                <Step number={1} title="Create Vendor Account" description="Register and complete your business profile verification." />
                <Step number={2} title="Browse Auctions" description="Explore live auctions filtered by category, location, and quality." />
                <Step number={3} title="Place Bids" description="Compete in real-time auctions and track your bid status instantly." />
                <Step number={4} title="Win & Receive" description="Win auctions and arrange delivery directly with the farmer." />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto max-w-4xl rounded-3xl bg-primary p-8 text-center sm:p-12 lg:p-16">
          <h2 className="text-balance text-3xl font-bold tracking-tight text-primary-foreground sm:text-4xl">
            Ready to Transform Your Agricultural Trading?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-pretty text-primary-foreground/80">
            Join thousands of farmers and vendors already benefiting from transparent, fair agricultural auctions.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button size="lg" variant="secondary" asChild className="w-full sm:w-auto">
              <Link href="/auth/register?role=farmer">
                Start as Farmer
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="w-full border-white bg-white text-primary hover:bg-white/90 sm:w-auto">
              <Link href="/auth/register?role=vendor">
                Start as Vendor
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/30 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Leaf className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold text-foreground">AgriAuct</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
              <Link href="#" className="hover:text-foreground">About</Link>
              <Link href="#" className="hover:text-foreground">Contact</Link>
              <Link href="#" className="hover:text-foreground">Privacy Policy</Link>
              <Link href="#" className="hover:text-foreground">Terms of Service</Link>
            </div>
          </div>
          <div className="mt-8 border-t border-border pt-8 text-center text-sm text-muted-foreground">
            <p>2026 AgriAuct. All rights reserved. Made with care for Indian farmers.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

function FeatureCard({ icon: Icon, title, description }: { icon: React.ElementType; title: string; description: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-6 transition-shadow hover:shadow-md">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
        <Icon className="h-6 w-6 text-primary" />
      </div>
      <h3 className="text-lg font-semibold text-card-foreground">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
    </div>
  )
}

function Step({ number, title, description }: { number: number; title: string; description: string }) {
  return (
    <div className="flex gap-4">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
        {number}
      </div>
      <div>
        <h4 className="font-semibold text-card-foreground">{title}</h4>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  )
}
