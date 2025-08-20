import { useState } from "react";
import { Header } from "@/components/header";
import { Sidebar } from "@/components/sidebar";
import { DealCard } from "@/components/deal-card";
import { DealModal } from "@/components/deal-modal";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Grid3X3, List, Loader2 } from "lucide-react";
import { useDeals, useStats } from "@/hooks/use-deals";
import { type Deal } from "@shared/schema";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [filters, setFilters] = useState({
    platforms: [] as string[],
    priceRange: "",
    bundleTypes: [] as string[],
  });

  // Build search filters
  const searchFilters: any = {};
  if (searchQuery) searchFilters.search = searchQuery;
  if (filters.platforms.length === 1) searchFilters.platform = filters.platforms[0];

  const { data: deals = [], isLoading, error } = useDeals(searchFilters);
  const { data: stats } = useStats();

  // Filter deals based on client-side filters
  const filteredDeals = deals.filter(deal => {
    // Price range filter
    if (filters.priceRange) {
      const price = parseFloat(deal.price);
      switch (filters.priceRange) {
        case "under-5":
          if (price >= 5) return false;
          break;
        case "5-15":
          if (price < 5 || price > 15) return false;
          break;
        case "15-plus":
          if (price < 15) return false;
          break;
      }
    }

    // Bundle type filter
    if (filters.bundleTypes.length > 0 && !filters.bundleTypes.includes(deal.bundleType || 'bundle')) {
      return false;
    }

    // Platform filter (when multiple platforms selected)
    if (filters.platforms.length > 1 && !filters.platforms.includes(deal.platform)) {
      return false;
    }

    return true;
  });

  // Sort deals
  const sortedDeals = [...filteredDeals].sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
      case "price-low":
        return parseFloat(a.price) - parseFloat(b.price);
      case "price-high":
        return parseFloat(b.price) - parseFloat(a.price);
      case "expiring":
        const aExpiry = a.expiryDate ? new Date(a.expiryDate).getTime() : Infinity;
        const bExpiry = b.expiryDate ? new Date(b.expiryDate).getTime() : Infinity;
        return aExpiry - bExpiry;
      default:
        return 0;
    }
  });

  const handleViewDetails = (deal: Deal) => {
    setSelectedDeal(deal);
    setModalOpen(true);
  };

  const formatLastUpdated = (lastUpdated: string | undefined) => {
    if (!lastUpdated) return "Unknown";
    
    const now = new Date();
    const updated = new Date(lastUpdated);
    const diffMs = now.getTime() - updated.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    
    if (diffMinutes < 1) return "Just now";
    if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes !== 1 ? 's' : ''} ago`;
    
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
  };

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Header searchQuery={searchQuery} onSearchChange={setSearchQuery} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Failed to Load Deals</h2>
            <p className="text-slate-600 mb-6">We're having trouble connecting to our deal tracking service. Please try again later.</p>
            <Button onClick={() => window.location.reload()}>Retry</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          <Sidebar filters={filters} onFiltersChange={setFilters} />
          
          <main className="flex-1">
            {/* Header Section */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
              <div>
                <h1 className="text-2xl font-bold text-slate-900 mb-2">Active Deals</h1>
                <p className="text-slate-600">
                  {isLoading ? (
                    "Loading deals..."
                  ) : (
                    <>
                      {sortedDeals.length} active bundle{sortedDeals.length !== 1 ? 's' : ''} • Last updated {formatLastUpdated(stats?.lastUpdated)}
                    </>
                  )}
                </p>
              </div>
              <div className="flex items-center space-x-3 mt-4 sm:mt-0">
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Sort by..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest First</SelectItem>
                    <SelectItem value="price-low">Price: Low to High</SelectItem>
                    <SelectItem value="price-high">Price: High to Low</SelectItem>
                    <SelectItem value="expiring">Expiring Soon</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setViewMode("grid")}
                  className={viewMode === "grid" ? "bg-slate-100" : ""}
                >
                  <Grid3X3 className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setViewMode("list")}
                  className={viewMode === "list" ? "bg-slate-100" : ""}
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Loading State */}
            {isLoading && (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                <span className="ml-2 text-slate-600">Loading deals...</span>
              </div>
            )}

            {/* Empty State */}
            {!isLoading && sortedDeals.length === 0 && (
              <div className="text-center py-12">
                <h3 className="text-lg font-semibold text-slate-900 mb-2">No deals found</h3>
                <p className="text-slate-600 mb-6">
                  {searchQuery || filters.platforms.length > 0 || filters.priceRange || filters.bundleTypes.length > 0
                    ? "Try adjusting your filters or search terms."
                    : "We're working on fetching the latest deals. Check back in a few minutes!"}
                </p>
                {(searchQuery || filters.platforms.length > 0 || filters.priceRange || filters.bundleTypes.length > 0) && (
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setSearchQuery("");
                      setFilters({ platforms: [], priceRange: "", bundleTypes: [] });
                    }}
                  >
                    Clear Filters
                  </Button>
                )}
              </div>
            )}

            {/* Deal Cards Grid */}
            {!isLoading && sortedDeals.length > 0 && (
              <div className={`grid gap-6 mb-8 ${
                viewMode === "grid" 
                  ? "grid-cols-1 lg:grid-cols-2" 
                  : "grid-cols-1"
              }`}>
                {sortedDeals.map((deal) => (
                  <DealCard 
                    key={deal.id} 
                    deal={deal} 
                    onViewDetails={handleViewDetails}
                  />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>

      <DealModal 
        deal={selectedDeal}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
