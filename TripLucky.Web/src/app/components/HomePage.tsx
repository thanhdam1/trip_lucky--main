import { useState } from "react";
import { Search, MapPin, Calendar, Users, Star, Heart, ChevronLeft, ChevronRight, Waves, Mountain, Building, Trees, Flame, Sailboat } from "lucide-react";
import { useNavigate } from "react-router";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { HERO_IMAGE } from "../data/mockData";
import apiClient from "../../api/client";
import { useEffect } from "react";
import { getWishlistPropertyIds, toggleWishlist } from "../api/guestFeatures";
import { useAuth } from "../context/AuthContext";

const categories = [
  { icon: Waves, label: "Beachfront" },
  { icon: Mountain, label: "Mountains" },
  { icon: Building, label: "City" },
  { icon: Trees, label: "Nature" },
  { icon: Flame, label: "Trending" },
  { icon: Sailboat, label: "Islands" },
];

function PropertyCard({
  property,
  isWishlisted,
  onToggleWishlist,
}: {
  property: any;
  isWishlisted: boolean;
  onToggleWishlist: (propertyId: string) => void;
}) {
  const [imgIndex, setImgIndex] = useState(0);
  const navigate = useNavigate();

  const prevImg = (e: React.MouseEvent) => {
    e.stopPropagation();
    setImgIndex((i) => (i === 0 ? property.images.length - 1 : i - 1));
  };
  const nextImg = (e: React.MouseEvent) => {
    e.stopPropagation();
    setImgIndex((i) => (i === property.images.length - 1 ? 0 : i + 1));
  };

  return (
    <div
      className="group cursor-pointer"
      onClick={() => navigate(`/property/${property.id}`)}
    >
      {/* Image Carousel */}
      <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-[#E5E7EB]">
        <ImageWithFallback
          src={property.images[imgIndex]}
          alt={property.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Overlay controls */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

        {/* Prev/Next */}
        <button
          onClick={prevImg}
          className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110"
        >
          <ChevronLeft className="w-4 h-4 text-[#1F2937]" />
        </button>
        <button
          onClick={nextImg}
          className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110"
        >
          <ChevronRight className="w-4 h-4 text-[#1F2937]" />
        </button>

        {/* Dots */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
          {property.images.map((_, i) => (
            <span
              key={i}
              className={`w-1.5 h-1.5 rounded-full transition-all ${i === imgIndex ? "bg-white" : "bg-white/50"}`}
            />
          ))}
        </div>

        {/* Like button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(property.id);
          }}
          className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-transform hover:scale-110"
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart
            className={`w-5 h-5 ${isWishlisted ? "fill-[#FF5A5F] text-[#FF5A5F]" : "text-white drop-shadow-md"}`}
          />
        </button>

        {/* Superhost badge */}
        {property.isSuperhost && (
          <div className="absolute top-3 left-3 bg-white rounded-full px-2.5 py-1 text-xs text-[#1F2937]" style={{ fontWeight: 600 }}>
            Superhost
          </div>
        )}
      </div>

      {/* Info */}
      <div className="mt-3 px-1">
        <div className="flex items-center justify-between">
          <p className="text-sm text-[#1F2937] truncate flex-1 pr-2" style={{ fontWeight: 600 }}>{property.title}</p>
          <div className="flex items-center gap-1 flex-shrink-0">
            <Star className="w-3.5 h-3.5 fill-[#1F2937] text-[#1F2937]" />
            <span className="text-sm text-[#1F2937]" style={{ fontWeight: 500 }}>{property.rating}</span>
          </div>
        </div>
        <p className="text-sm text-[#6B7280] mt-0.5">{property.location}</p>
        <p className="text-sm text-[#6B7280] mt-0.5">{property.type}</p>
        <p className="text-sm text-[#1F2937] mt-1.5">
          <span style={{ fontWeight: 700 }}>${property.pricePerNight}</span>
          <span className="text-[#6B7280]"> / night</span>
        </p>
      </div>
    </div>
  );
}

export function HomePage() {
  const [activeCategory, setActiveCategory] = useState("Trending");
  const [properties, setProperties] = useState<any[]>([]);
  const [wishlistedIds, setWishlistedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [searchState, setSearchState] = useState({
    location: "",
    checkIn: "",
    checkOut: "",
    guests: 1,
  });
  const navigate = useNavigate();
  const { token } = useAuth();

  useEffect(() => {
    fetchProperties({ pageSize: 6 });
  }, []);

  const fetchProperties = async (searchParams?: any) => {
    setLoading(true);
    try {
      const response = await apiClient.get("/properties/search", { params: searchParams });
      // Map API data to UI format
      const mapped = response.data.data.map((p: any) => ({
        id: p.id,
        title: p.title,
        location: p.city + ", " + p.address,
        type: "Entire home", // Defaulting for now
        pricePerNight: p.pricePerNight,
        rating: "4.9", // Defaulting for now
        isSuperhost: true, // Defaulting for now
        images: p.propertyImages?.length > 0 
          ? p.propertyImages.map((img: any) => "http://localhost:5294" + img.imageUrl)
          : ["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80"]
      }));
      setProperties(mapped);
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

  const handleSearch = () => {
    fetchProperties({
      city: searchState.location || undefined,
      checkInDate: searchState.checkIn || undefined,
      checkOutDate: searchState.checkOut || undefined,
      guests: searchState.guests > 1 ? searchState.guests : undefined
    });
  };

  const handleToggleWishlist = async (propertyId: string) => {
    if (!token) {
      navigate("/login", { state: { from: "/" } });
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
    <div className="min-h-screen bg-[#F9FAFB]">
      {/* Hero Section */}
      <section className="relative h-[85vh] min-h-[540px]">
        <ImageWithFallback
          src={HERO_IMAGE}
          alt="Travel destination"
          className="w-full h-full object-cover"
        />
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/20 to-black/50" />

        {/* Hero Text */}
        <div className="absolute inset-x-0 top-0 flex flex-col items-center justify-center h-full text-center px-4 pb-32 sm:pb-24">
          <span className="inline-block px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-sm text-white text-sm mb-4" style={{ fontWeight: 500 }}>
            ✈️ Discover Your Next Adventure
          </span>
          <h1 className="text-white text-4xl sm:text-5xl md:text-6xl max-w-3xl leading-tight" style={{ fontWeight: 800, fontSize: "clamp(2rem, 6vw, 3.5rem)" }}>
            Find Your Perfect <span className="text-[#FFD580]">Escape</span>
          </h1>
          <p className="text-white/80 mt-4 text-base sm:text-lg max-w-xl">
            Discover unique stays curated by locals — from jungle villas to beachfront suites
          </p>
        </div>

        {/* Floating Search Bar */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-full max-w-4xl px-4">
          <div className="bg-white rounded-2xl shadow-2xl p-2 sm:p-3 flex flex-col sm:flex-row gap-2">
            {/* Location */}
            <div className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-[#F9FAFB] transition-colors border border-transparent hover:border-[#E5E7EB] cursor-pointer">
              <MapPin className="w-5 h-5 text-[#FF5A5F] flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-[#6B7280] uppercase tracking-wide" style={{ fontWeight: 600 }}>Location</p>
                <input
                  className="w-full text-sm text-[#1F2937] outline-none bg-transparent placeholder-[#9CA3AF]"
                  placeholder="Where are you going?"
                  value={searchState.location}
                  onChange={(e) => setSearchState({ ...searchState, location: e.target.value })}
                />
              </div>
            </div>

            <div className="hidden sm:block w-px bg-[#E5E7EB] self-stretch" />

            {/* Check-in */}
            <div className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-[#F9FAFB] transition-colors border border-transparent hover:border-[#E5E7EB] cursor-pointer">
              <Calendar className="w-5 h-5 text-[#FF5A5F] flex-shrink-0" />
              <div>
                <p className="text-xs text-[#6B7280] uppercase tracking-wide" style={{ fontWeight: 600 }}>Check-in</p>
                <input
                  type="date"
                  className="text-sm text-[#1F2937] outline-none bg-transparent cursor-pointer"
                  value={searchState.checkIn}
                  onChange={(e) => setSearchState({ ...searchState, checkIn: e.target.value })}
                />
              </div>
            </div>

            <div className="hidden sm:block w-px bg-[#E5E7EB] self-stretch" />

            {/* Check-out */}
            <div className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-[#F9FAFB] transition-colors border border-transparent hover:border-[#E5E7EB] cursor-pointer">
              <Calendar className="w-5 h-5 text-[#FF5A5F] flex-shrink-0" />
              <div>
                <p className="text-xs text-[#6B7280] uppercase tracking-wide" style={{ fontWeight: 600 }}>Check-out</p>
                <input
                  type="date"
                  className="text-sm text-[#1F2937] outline-none bg-transparent cursor-pointer"
                  value={searchState.checkOut}
                  onChange={(e) => setSearchState({ ...searchState, checkOut: e.target.value })}
                />
              </div>
            </div>

            <div className="hidden sm:block w-px bg-[#E5E7EB] self-stretch" />

            {/* Guests */}
            <div className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-[#F9FAFB] transition-colors border border-transparent hover:border-[#E5E7EB] cursor-pointer">
              <Users className="w-5 h-5 text-[#FF5A5F] flex-shrink-0" />
              <div className="flex-1">
                <p className="text-xs text-[#6B7280] uppercase tracking-wide" style={{ fontWeight: 600 }}>Guests</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <button
                    onClick={() => setSearchState({ ...searchState, guests: Math.max(1, searchState.guests - 1) })}
                    className="w-6 h-6 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#6B7280] hover:border-[#1F2937] text-lg leading-none"
                  >−</button>
                  <span className="text-sm text-[#1F2937] w-4 text-center" style={{ fontWeight: 600 }}>{searchState.guests}</span>
                  <button
                    onClick={() => setSearchState({ ...searchState, guests: Math.min(16, searchState.guests + 1) })}
                    className="w-6 h-6 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#6B7280] hover:border-[#1F2937] text-lg leading-none"
                  >+</button>
                </div>
              </div>
            </div>

            {/* Search Button */}
            <button
              onClick={handleSearch}
              className="bg-gradient-to-r from-[#FF5A5F] to-[#FF385C] text-white rounded-xl px-5 py-3 flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-[#FF5A5F]/30 transition-all sm:self-stretch sm:aspect-square sm:px-0 sm:w-12"
              style={{ fontWeight: 600 }}
            >
              <Search className="w-5 h-5" />
              <span className="sm:hidden">Search</span>
            </button>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-24 sm:mt-20">
        <div className="flex items-center gap-2 sm:gap-4 overflow-x-auto pb-2" style={{ scrollbarWidth: "none" }}>
          {categories.map((cat) => (
            <button
              key={cat.label}
              onClick={() => setActiveCategory(cat.label)}
              className={`flex flex-col items-center gap-1.5 flex-shrink-0 px-4 py-2 rounded-xl transition-all border
                ${activeCategory === cat.label
                  ? "border-[#FF5A5F] bg-[#FF5A5F]/5 text-[#FF5A5F]"
                  : "border-transparent text-[#6B7280] hover:text-[#1F2937] hover:border-[#E5E7EB]"
                }`}
            >
              <cat.icon className="w-5 h-5" />
              <span className="text-xs whitespace-nowrap" style={{ fontWeight: 500 }}>{cat.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Property Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-[#1F2937]" style={{ fontWeight: 700 }}>Featured Stays</h2>
            <p className="text-[#6B7280] text-sm mt-1">Hand-picked properties from local hosts</p>
          </div>
          <button 
            onClick={() => navigate("/explore")}
            className="text-sm text-[#FF5A5F] hover:underline" 
            style={{ fontWeight: 500 }}
          >
            View all
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {loading ? (
            <div className="col-span-full py-20 text-center text-[#6B7280]">Loading properties...</div>
          ) : properties.length === 0 ? (
            <div className="col-span-full py-20 text-center text-[#6B7280]">No properties found. Try another search.</div>
          ) : (
            properties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                isWishlisted={wishlistedIds.has(property.id)}
                onToggleWishlist={handleToggleWishlist}
              />
            ))
          )}
        </div>
      </section>

      {/* Destinations Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-gradient-to-r from-[#FF5A5F] to-[#FF385C] rounded-3xl p-8 sm:p-12 text-white flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <p className="text-white/80 text-sm" style={{ fontWeight: 500 }}>✨ Powered by LocalVibe AI</p>
            <h2 className="mt-2 text-2xl sm:text-3xl" style={{ fontWeight: 800 }}>
              Not sure where to go?
            </h2>
            <p className="mt-2 text-white/80 max-w-md">
              Tell our AI chatbot your dream vacation and we'll find the perfect properties just for you.
            </p>
          </div>
          <button className="flex-shrink-0 bg-white text-[#FF5A5F] px-6 py-3 rounded-xl hover:shadow-lg transition-shadow" style={{ fontWeight: 700 }}>
            Ask AI Assistant →
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E5E7EB] bg-white py-8 px-4 sm:px-6 mt-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-[#1F2937]" style={{ fontWeight: 700 }}>Local<span className="text-[#FF5A5F]">Vibe</span></span>
            <span className="text-[#6B7280] text-sm">© 2026 All rights reserved</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-[#6B7280]">
            <a href="#" className="hover:text-[#1F2937] transition-colors">Privacy</a>
            <a href="#" className="hover:text-[#1F2937] transition-colors">Terms</a>
            <a href="#" className="hover:text-[#1F2937] transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
