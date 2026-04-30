import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import {
  Star, MapPin, Wifi, Waves, ChefHat, Wind, ChevronLeft,
  Share2, Heart, Shield, Award, Users, BedDouble, Bath, Home, CheckCircle2
} from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import apiClient from "../../api/client";
import { properties as mockProperties } from "../data/mockData";
import { getPropertyReviews, getWishlistPropertyIds, toggleWishlist } from "../api/guestFeatures";
import type { PropertyReviews } from "../api/guestFeatures";
import { useAuth } from "../context/AuthContext";

const amenityIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  "WiFi": Wifi,
  "Pool": Waves,
  "Kitchen": ChefHat,
  "Air Conditioning": Wind,
  "Beach access": Waves,
  "Free Parking": Home,
  "TV": Wind,
  "Washer": Wind
};

function AmenityIcon({ name }: { name: string }) {
  const Icon = amenityIcons[name] || CheckCircle2;
  return <Icon className="w-5 h-5 text-[#6B7280]" />;
}

function StarRating({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`${size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4"} ${
            i <= Math.round(rating) ? "fill-[#FFB400] text-[#FFB400]" : "text-[#E5E7EB]"
          }`}
        />
      ))}
    </div>
  );
}

function BookingWidget({ property }: { property: any }) {
  const [guests, setGuests] = useState(2);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const navigate = useNavigate();

  const nights = checkIn && checkOut
    ? Math.max(1, Math.round((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000))
    : 1;

  const roomTotal = property.pricePerNight * nights;
  const platformFee = Math.round(roomTotal * 0.12);
  const total = roomTotal + platformFee;

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-[#E5E7EB] p-6 sticky top-24">
      <div className="flex items-baseline gap-2 mb-6">
        <span className="text-2xl text-[#1F2937]" style={{ fontWeight: 800 }}>
          ${property.pricePerNight}
        </span>
        <span className="text-[#6B7280]">/ night</span>
        <div className="ml-auto flex items-center gap-1">
          <Star className="w-4 h-4 fill-[#1F2937] text-[#1F2937]" />
          <span className="text-sm text-[#1F2937]" style={{ fontWeight: 600 }}>4.9</span>
          <span className="text-[#6B7280] text-sm">(128)</span>
        </div>
      </div>

      {/* Date Picker */}
      <div className="border border-[#E5E7EB] rounded-xl overflow-hidden mb-3">
        <div className="grid grid-cols-2 divide-x divide-[#E5E7EB]">
          <div className="p-3">
            <label className="block text-xs text-[#6B7280] uppercase tracking-wide mb-1" style={{ fontWeight: 600 }}>Check-in</label>
            <input
              type="date"
              className="w-full text-sm text-[#1F2937] outline-none bg-transparent"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
            />
          </div>
          <div className="p-3">
            <label className="block text-xs text-[#6B7280] uppercase tracking-wide mb-1" style={{ fontWeight: 600 }}>Check-out</label>
            <input
              type="date"
              className="w-full text-sm text-[#1F2937] outline-none bg-transparent"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
            />
          </div>
        </div>
        <div className="border-t border-[#E5E7EB] p-3">
          <label className="block text-xs text-[#6B7280] uppercase tracking-wide mb-2" style={{ fontWeight: 600 }}>Guests</label>
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#1F2937]">{guests} guest{guests > 1 ? "s" : ""}</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setGuests(Math.max(1, guests - 1))}
                className="w-7 h-7 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#6B7280] hover:border-[#1F2937] text-lg leading-none"
              >−</button>
              <span className="w-4 text-center text-sm text-[#1F2937]" style={{ fontWeight: 600 }}>{guests}</span>
              <button
                onClick={() => setGuests(Math.min(property.maxGuests, guests + 1))}
                className="w-7 h-7 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#6B7280] hover:border-[#1F2937] text-lg leading-none"
              >+</button>
            </div>
          </div>
        </div>
      </div>

      {/* Book Now Button */}
      <button
        onClick={() => navigate("/checkout", { state: { property, guests, nights, checkIn, checkOut, total } })}
        className="w-full bg-gradient-to-r from-[#FF5A5F] to-[#FF385C] text-white rounded-xl py-3.5 hover:shadow-lg hover:shadow-[#FF5A5F]/30 transition-all"
        style={{ fontWeight: 700 }}
      >
        Book Now
      </button>

      <p className="text-center text-xs text-[#6B7280] mt-3">You won't be charged yet</p>

      {/* Price Breakdown */}
      <div className="mt-5 space-y-3 border-t border-[#E5E7EB] pt-4">
        <div className="flex justify-between text-sm">
          <span className="text-[#6B7280] underline cursor-pointer">${property.pricePerNight} × {nights} nights</span>
          <span className="text-[#1F2937]" style={{ fontWeight: 500 }}>${roomTotal.toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-[#6B7280] underline cursor-pointer">Platform service fee</span>
          <span className="text-[#1F2937]" style={{ fontWeight: 500 }}>${platformFee.toLocaleString()}</span>
        </div>
        <div className="flex justify-between border-t border-[#E5E7EB] pt-3">
          <span className="text-[#1F2937]" style={{ fontWeight: 700 }}>Total</span>
          <span className="text-[#1F2937]" style={{ fontWeight: 700 }}>${total.toLocaleString()}</span>
        </div>
      </div>

      {/* Trust badges */}
      <div className="mt-4 flex items-center justify-center gap-4 text-xs text-[#6B7280]">
        <div className="flex items-center gap-1">
          <Shield className="w-3.5 h-3.5 text-[#0284C7]" />
          Secure Payment
        </div>
        <div className="flex items-center gap-1">
          <Award className="w-3.5 h-3.5 text-[#0284C7]" />
          Best Price
        </div>
      </div>
    </div>
  );
}

export function PropertyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const [property, setProperty] = useState<any>(null);
  const [propertyReviews, setPropertyReviews] = useState<PropertyReviews | null>(null);
  const [loading, setLoading] = useState(true);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [liked, setLiked] = useState(false);

  const isGuid = (value: string) =>
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

  useEffect(() => {
    const fetchProperty = async () => {
      if (!id) {
        setProperty(null);
        setLoading(false);
        return;
      }

      // If we navigated here from demo/mock cards (e.g., AIChatbot), the ID is not a GUID.
      // In that case, avoid calling the API (which expects GUID) and fall back to mock data.
      if (!isGuid(id)) {
        const mock = mockProperties.find((p) => p.id === id) || null;
        setProperty(mock);
        setPropertyReviews(null);
        setLoading(false);
        return;
      }

      try {
        const response = await apiClient.get(`/properties/${id}`);
        const data = response.data;
        
        // Map API data to UI format
        const mapped = {
          ...data,
          images: data.propertyImages?.map((img: any) => `http://localhost:5294${img.imageUrl}`) || [],
          amenities: data.propertyAmenities?.map((a: any) => a.amenityName) || [],
          hostName: data.host?.fullName || "Local Host",
          hostAvatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80",
          hostJoined: new Date(data.host?.createdAt).getFullYear(),
          isSuperhost: true,
          location: data.address + ", " + data.city,
          rating: "4.9",
          reviewCount: 128,
          bedrooms: 3,
          beds: 4,
          bathrooms: 2
        };
        
        setProperty(mapped);
        const reviewsResponse = await getPropertyReviews(id);
        setPropertyReviews(reviewsResponse);

        if (token) {
          const ids = await getWishlistPropertyIds();
          setLiked(ids.has(id));
        } else {
          setLiked(false);
        }
      } catch (err) {
        console.error("Failed to fetch property", err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchProperty();
  }, [id, token]);

  const handleToggleWishlist = async () => {
    if (!id || !isGuid(id)) return;
    if (!token) {
      navigate("/login", { state: { from: `/property/${id}` } });
      return;
    }

    try {
      const isWishlisted = await toggleWishlist(id);
      setLiked(isWishlisted);
    } catch (err) {
      console.error("Failed to toggle wishlist", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#FF5A5F]"></div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Property not found</h2>
        <button onClick={() => navigate("/")} className="text-[#FF5A5F] font-bold underline">Back to home</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      {/* Back nav */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-[#1F2937] hover:text-[#FF5A5F] transition-colors text-sm"
          style={{ fontWeight: 500 }}
        >
          <ChevronLeft className="w-4 h-4" />
          Back to results
        </button>
      </div>

      {/* Image Gallery - Masonry style */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2 rounded-2xl overflow-hidden" style={{ height: "440px" }}>
          {/* Main Image */}
          <div
            className="md:col-span-2 md:row-span-2 relative cursor-pointer group"
            onClick={() => setGalleryOpen(true)}
          >
            <ImageWithFallback
              src={property.images[0]}
              alt={property.title}
              className="w-full h-60 md:h-full object-cover group-hover:brightness-90 transition-all"
            />
          </div>
          {/* Small images */}
          {property.images.slice(1, 5).map((img: string, i: number) => (
            <div
              key={i}
              className={`hidden md:block relative cursor-pointer group ${i === 3 ? "relative" : ""}`}
              onClick={() => setGalleryOpen(true)}
            >
              <ImageWithFallback
                src={img}
                alt={`${property.title} ${i + 2}`}
                className="w-full h-full object-cover group-hover:brightness-90 transition-all"
              />
              {i === 3 && property.images.length > 5 && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center group-hover:bg-black/50 transition-colors">
                  <span className="text-white text-sm" style={{ fontWeight: 600 }}>+{property.images.length - 4} photos</span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Share / Like */}
        <div className="flex items-center gap-3 mt-3 justify-end">
          <button className="flex items-center gap-1.5 text-sm text-[#1F2937] hover:bg-[#F3F4F6] px-3 py-1.5 rounded-lg transition-colors" style={{ fontWeight: 500 }}>
            <Share2 className="w-4 h-4" />
            Share
          </button>
          <button
            onClick={handleToggleWishlist}
            className="flex items-center gap-1.5 text-sm text-[#1F2937] hover:bg-[#F3F4F6] px-3 py-1.5 rounded-lg transition-colors"
            style={{ fontWeight: 500 }}
          >
            <Heart className={`w-4 h-4 ${liked ? "fill-[#FF5A5F] text-[#FF5A5F]" : ""}`} />
            {liked ? "Saved" : "Save"}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Left Column */}
          <div className="flex-1 min-w-0">
            {/* Title */}
            <h1 className="text-[#1F2937] text-2xl sm:text-3xl" style={{ fontWeight: 700 }}>{property.title}</h1>
            <div className="flex items-center gap-3 mt-2 flex-wrap">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-[#1F2937] text-[#1F2937]" />
                <span className="text-sm text-[#1F2937]" style={{ fontWeight: 600 }}>{property.rating}</span>
                <span className="text-sm text-[#6B7280]">({propertyReviews?.totalReviews ?? property.reviewCount} reviews)</span>
              </div>
              {property.isSuperhost && (
                <span className="flex items-center gap-1 text-sm text-[#1F2937]">
                  <Award className="w-4 h-4 text-[#FF5A5F]" />
                  Superhost
                </span>
              )}
              <div className="flex items-center gap-1 text-sm text-[#6B7280]">
                <MapPin className="w-4 h-4" />
                {property.location}
              </div>
            </div>

            {/* Quick stats */}
            <div className="flex items-center gap-6 mt-4 border-t border-b border-[#E5E7EB] py-4">
              <div className="flex items-center gap-2 text-sm text-[#6B7280]">
                <Users className="w-4 h-4" />
                {property.maxGuests} guests
              </div>
              <div className="flex items-center gap-2 text-sm text-[#6B7280]">
                <Home className="w-4 h-4" />
                {property.bedrooms} bedrooms
              </div>
              <div className="flex items-center gap-2 text-sm text-[#6B7280]">
                <BedDouble className="w-4 h-4" />
                {property.beds} beds
              </div>
              <div className="flex items-center gap-2 text-sm text-[#6B7280]">
                <Bath className="w-4 h-4" />
                {property.bathrooms} baths
              </div>
            </div>

            {/* Host */}
            <div className="flex items-center gap-4 py-5 border-b border-[#E5E7EB]">
              <img
                src={property.hostAvatar}
                alt={property.hostName}
                className="w-12 h-12 rounded-full object-cover border-2 border-[#FF5A5F]"
              />
              <div>
                <p className="text-[#1F2937]" style={{ fontWeight: 600 }}>Hosted by {property.hostName}</p>
                <p className="text-sm text-[#6B7280]">
                  {property.isSuperhost && "Superhost · "}
                  Joined {property.hostJoined}
                </p>
              </div>
              <button className="ml-auto px-4 py-2 border border-[#1F2937] rounded-xl text-sm text-[#1F2937] hover:bg-[#F9FAFB] transition-colors" style={{ fontWeight: 500 }}>
                Message
              </button>
            </div>

            {/* Quick Highlights */}
            <div className="py-5 border-b border-[#E5E7EB] space-y-4">
              <div className="flex items-start gap-4">
                <Award className="w-6 h-6 text-[#FF5A5F] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-[#1F2937]" style={{ fontWeight: 600 }}>{property.hostName} is a Superhost</p>
                  <p className="text-sm text-[#6B7280]">Superhosts are experienced, highly rated hosts.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <MapPin className="w-6 h-6 text-[#0284C7] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-[#1F2937]" style={{ fontWeight: 600 }}>Great location</p>
                  <p className="text-sm text-[#6B7280]">90% of recent guests gave the location a 5-star rating.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <Shield className="w-6 h-6 text-[#10B981] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-[#1F2937]" style={{ fontWeight: 600 }}>Free cancellation for 48 hours</p>
                  <p className="text-sm text-[#6B7280]">Cancel before check-in for a partial refund.</p>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="py-5 border-b border-[#E5E7EB]">
              <p className="text-[#1F2937] leading-relaxed">{property.description}</p>
              <button className="mt-3 text-sm text-[#1F2937] underline" style={{ fontWeight: 600 }}>
                Show more →
              </button>
            </div>

            {/* Amenities */}
            <div className="py-5 border-b border-[#E5E7EB]">
              <h3 className="text-[#1F2937] mb-4" style={{ fontWeight: 700 }}>What this place offers</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {property.amenities.map((amenity: string) => (
                  <div key={amenity} className="flex items-center gap-3 text-sm text-[#1F2937]">
                    <AmenityIcon name={amenity} />
                    {amenity}
                  </div>
                ))}
              </div>
            </div>

            {/* Map Placeholder */}
            <div className="py-5 border-b border-[#E5E7EB]">
              <h3 className="text-[#1F2937] mb-4" style={{ fontWeight: 700 }}>Where you'll be</h3>
              <div className="relative rounded-2xl overflow-hidden bg-[#E5E7EB]" style={{ height: "280px" }}>
                <div className="absolute inset-0 bg-gradient-to-br from-[#DBEAFE] to-[#BBF7D0] flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-12 h-12 rounded-full bg-[#FF5A5F] flex items-center justify-center mx-auto shadow-lg">
                      <MapPin className="w-6 h-6 text-white" />
                    </div>
                    <p className="mt-3 text-[#1F2937]" style={{ fontWeight: 600 }}>{property.location}</p>
                    <p className="text-sm text-[#6B7280] mt-1">Exact location shared after booking</p>
                  </div>
                </div>
                {/* Fake map grid */}
                <svg className="absolute inset-0 w-full h-full opacity-10" viewBox="0 0 400 280">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <line key={`h${i}`} x1="0" y1={i * 28} x2="400" y2={i * 28} stroke="#374151" strokeWidth="1" />
                  ))}
                  {Array.from({ length: 15 }).map((_, i) => (
                    <line key={`v${i}`} x1={i * 28} y1="0" x2={i * 28} y2="280" stroke="#374151" strokeWidth="1" />
                  ))}
                </svg>
              </div>
              <p className="text-sm text-[#6B7280] mt-2">{property.location}</p>
            </div>

            {/* Reviews */}
            <div className="py-5">
              <div className="flex items-center gap-3 mb-6">
                <Star className="w-5 h-5 fill-[#1F2937] text-[#1F2937]" />
                <h3 className="text-[#1F2937]" style={{ fontWeight: 700 }}>
                  {(propertyReviews?.averageRating || Number(property.rating)).toFixed(1)} · {propertyReviews?.totalReviews ?? property.reviewCount} reviews
                </h3>
              </div>

              {/* Rating breakdown */}
              <div className="grid grid-cols-2 gap-2 mb-8">
                {["Cleanliness", "Accuracy", "Communication", "Location", "Check-in", "Value"].map((cat, i) => {
                  const val = [4.9, 4.8, 5.0, 4.9, 4.9, 4.7][i];
                  return (
                    <div key={cat} className="flex items-center justify-between gap-3">
                      <span className="text-sm text-[#6B7280]">{cat}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1 bg-[#E5E7EB] rounded-full overflow-hidden">
                          <div className="h-full bg-[#1F2937] rounded-full" style={{ width: `${val * 20}%` }} />
                        </div>
                        <span className="text-xs text-[#1F2937]" style={{ fontWeight: 600 }}>{val}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Review cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {(propertyReviews?.reviews ?? []).length === 0 && (
                  <p className="text-sm text-[#6B7280] col-span-full">No guest reviews yet.</p>
                )}
                {(propertyReviews?.reviews ?? []).map((review) => (
                  <div key={review.id}>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-full bg-[#FEE2E2] text-[#FF5A5F] flex items-center justify-center" style={{ fontWeight: 800 }}>
                        {(review.guestName || "G").charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm text-[#1F2937]" style={{ fontWeight: 600 }}>{review.guestName || "Guest"}</p>
                        <p className="text-xs text-[#6B7280]">
                          {review.createdAt ? new Date(review.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "Recent stay"}
                        </p>
                      </div>
                    </div>
                    <StarRating rating={review.rating} />
                    <p className="text-sm text-[#6B7280] mt-2 leading-relaxed">{review.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Booking Widget */}
          <div className="lg:w-96 flex-shrink-0">
            <BookingWidget property={property} />
          </div>
        </div>
      </div>
    </div>
  );
}
