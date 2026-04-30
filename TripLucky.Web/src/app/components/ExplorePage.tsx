import { useState, useEffect } from "react";
import { Search, MapPin, Users, Filter, ChevronLeft, ChevronRight, Star, Heart } from "lucide-react";
import apiClient from "../../api/client";
import { useNavigate } from "react-router";
import { getWishlistPropertyIds, toggleWishlist } from "../api/guestFeatures";
import { useAuth } from "../context/AuthContext";

// Property Card Component for Explore Page
function PropertyCard({
  property,
  isWishlisted,
  onToggleWishlist,
}: {
  property: any;
  isWishlisted: boolean;
  onToggleWishlist: (propertyId: string) => void;
}) {
  const navigate = useNavigate();
  return (
    <div 
      onClick={() => navigate(`/property/${property.id}`)}
      className="group cursor-pointer bg-white rounded-2xl overflow-hidden border border-[#E5E7EB] hover:shadow-xl transition-all duration-300 flex flex-col"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={property.images[0]}
          alt={property.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider text-[#FF5A5F] shadow-sm">
          {property.city}
        </div>
        <div className="absolute top-3 right-3 bg-black/50 backdrop-blur-md px-2 py-1 rounded-lg text-white text-[10px] font-bold flex items-center gap-1">
          <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" /> 4.9
        </div>
        <button
          type="button"
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(property.id);
          }}
          className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur-md shadow-sm flex items-center justify-center hover:scale-105 transition-transform"
        >
          <Heart className={`w-5 h-5 ${isWishlisted ? "fill-[#FF5A5F] text-[#FF5A5F]" : "text-[#6B7280]"}`} />
        </button>
      </div>
      
      <div className="p-4 flex flex-col flex-1">
        <h3 className="text-[#1F2937] font-bold text-base line-clamp-1 group-hover:text-[#FF5A5F] transition-colors">{property.title}</h3>
        <p className="text-[#6B7280] text-xs mt-1 flex items-center gap-1">
          <MapPin className="w-3 h-3" /> {property.location}
        </p>
        
        <div className="mt-auto pt-4 flex items-center justify-between border-t border-gray-50">
          <div>
            <span className="text-lg font-bold text-[#1F2937]">${property.pricePerNight}</span>
            <span className="text-[#6B7280] text-xs"> / night</span>
          </div>
          <div className="flex items-center gap-1 text-[#6B7280] text-xs font-medium">
             <Users className="w-3 h-3" /> {property.maxGuests} guests
          </div>
        </div>
      </div>
    </div>
  );
}

export function ExplorePage() {
  const [properties, setProperties] = useState<any[]>([]);
  const [wishlistedIds, setWishlistedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const { token } = useAuth();
  const navigate = useNavigate();
  
  // Filters
  const [filters, setFilters] = useState({
    city: "",
    minPrice: "",
    maxPrice: "",
    guests: ""
  });

  const fetchProperties = async (p: number) => {
    setLoading(true);
    try {
      const params = {
        pageNumber: p,
        pageSize: 12,
        city: filters.city || undefined,
        minPrice: filters.minPrice || undefined,
        maxPrice: filters.maxPrice || undefined,
        guests: filters.guests || undefined
      };
      const response = await apiClient.get("/properties/search", { params });
      
      const mapped = response.data.data.map((p: any) => ({
        id: p.id,
        title: p.title,
        location: p.address,
        city: p.city,
        pricePerNight: p.pricePerNight,
        maxGuests: p.maxGuests,
        images: p.propertyImages?.length > 0 
          ? p.propertyImages.map((img: any) => "http://localhost:5294" + img.imageUrl)
          : ["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80"]
      }));
      
      setProperties(mapped);
      setTotalPages(response.data.totalPages);

      if (token) {
        const ids = await getWishlistPropertyIds();
        setWishlistedIds(ids);
      } else {
        setWishlistedIds(new Set());
      }
    } catch (err) {
      console.error("Failed to fetch properties", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [page]);

  const handleApplyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchProperties(1);
  };

  const handleToggleWishlist = async (propertyId: string) => {
    if (!token) {
      navigate("/login", { state: { from: "/explore" } });
      return;
    }

    try {
      const isWishlisted = await toggleWishlist(propertyId);
      setWishlistedIds((current) => {
        const next = new Set(current);
        if (isWishlisted) {
          next.add(propertyId);
        } else {
          next.delete(propertyId);
        }
        return next;
      });
    } catch (err) {
      console.error("Failed to toggle wishlist", err);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] pt-20 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Page Header */}
        <div className="mb-10 text-center">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1F2937]">Explore Extraordinary Places</h1>
          <p className="text-[#6B7280] mt-2">Discover unique stays around the world</p>
        </div>

        {/* Filter Bar */}
        <div className="bg-white/70 backdrop-blur-lg border border-white rounded-3xl shadow-xl p-6 mb-10">
          <form onSubmit={handleApplyFilters} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
            
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider px-1">Location</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#FF5A5F]" />
                <input 
                  type="text" 
                  placeholder="Where to?"
                  value={filters.city}
                  onChange={(e) => setFilters({...filters, city: e.target.value})}
                  className="w-full bg-gray-50/50 border border-gray-200 rounded-xl py-2.5 pl-10 pr-4 outline-none focus:ring-2 focus:ring-[#FF5A5F]/20 focus:border-[#FF5A5F] transition-all text-sm"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider px-1">Min Price</label>
              <input 
                type="number" 
                placeholder="$0"
                value={filters.minPrice}
                onChange={(e) => setFilters({...filters, minPrice: e.target.value})}
                className="w-full bg-gray-50/50 border border-gray-200 rounded-xl py-2.5 px-4 outline-none focus:ring-2 focus:ring-[#FF5A5F]/20 focus:border-[#FF5A5F] transition-all text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider px-1">Max Price</label>
              <input 
                type="number" 
                placeholder="$999+"
                value={filters.maxPrice}
                onChange={(e) => setFilters({...filters, maxPrice: e.target.value})}
                className="w-full bg-gray-50/50 border border-gray-200 rounded-xl py-2.5 px-4 outline-none focus:ring-2 focus:ring-[#FF5A5F]/20 focus:border-[#FF5A5F] transition-all text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider px-1">Guests</label>
              <div className="relative">
                <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#FF5A5F]" />
                <input 
                  type="number" 
                  placeholder="How many?"
                  value={filters.guests}
                  onChange={(e) => setFilters({...filters, guests: e.target.value})}
                  className="w-full bg-gray-50/50 border border-gray-200 rounded-xl py-2.5 pl-10 pr-4 outline-none focus:ring-2 focus:ring-[#FF5A5F]/20 focus:border-[#FF5A5F] transition-all text-sm"
                />
              </div>
            </div>

            <button 
              type="submit"
              className="bg-gradient-to-r from-[#FF5A5F] to-[#FF385C] text-white font-bold rounded-xl py-2.5 px-6 hover:shadow-lg hover:shadow-[#FF5A5F]/30 transition-all flex items-center justify-center gap-2"
            >
              <Filter className="w-4 h-4" /> Apply
            </button>
          </form>
        </div>

        {/* Results Info */}
        <div className="mb-6 flex items-center justify-between">
          <p className="text-[#6B7280] text-sm">
            {loading ? "Searching..." : `Showing ${properties.length} results`}
          </p>
        </div>

        {/* Property Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1,2,3,4,5,6,7,8].map(i => (
              <div key={i} className="animate-pulse bg-white rounded-2xl border border-gray-200 aspect-[3/4]"></div>
            ))}
          </div>
        ) : properties.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {properties.map(p => (
              <PropertyCard
                key={p.id}
                property={p}
                isWishlisted={wishlistedIds.has(p.id)}
                onToggleWishlist={handleToggleWishlist}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-20 text-center border border-dashed border-gray-300">
             <Search className="w-16 h-16 text-gray-200 mx-auto mb-4" />
             <h3 className="text-xl font-bold text-gray-400">No properties found</h3>
             <p className="text-gray-400 mt-2">Try adjusting your filters to find more results.</p>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-16 flex items-center justify-center gap-2">
            <button 
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
              className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-white hover:border-[#FF5A5F] hover:text-[#FF5A5F] disabled:opacity-30 disabled:hover:border-gray-200 disabled:hover:text-gray-600 transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i + 1}
                onClick={() => setPage(i + 1)}
                className={`w-10 h-10 rounded-full font-bold text-sm transition-all
                  ${page === i + 1 
                    ? "bg-[#FF5A5F] text-white shadow-lg shadow-[#FF5A5F]/30" 
                    : "border border-gray-200 text-gray-600 hover:border-[#FF5A5F] hover:text-[#FF5A5F] bg-white"
                  }`}
              >
                {i + 1}
              </button>
            ))}

            <button 
              disabled={page === totalPages}
              onClick={() => setPage(p => p + 1)}
              className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-white hover:border-[#FF5A5F] hover:text-[#FF5A5F] disabled:opacity-30 disabled:hover:border-gray-200 disabled:hover:text-gray-600 transition-all"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
