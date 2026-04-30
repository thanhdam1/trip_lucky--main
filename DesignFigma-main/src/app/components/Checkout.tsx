import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router";
import { CheckCircle2, Shield, Copy, ChevronLeft, Star, Lock, Clock } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { properties } from "../data/mockData";
import { motion } from "motion/react";

const BOOKING_ID = "LV-" + Math.floor(10000 + Math.random() * 90000);

// Simple QR Code SVG (decorative)
function QRCode({ value }: { value: string }) {
  // Generate a deterministic grid pattern based on string
  const cells = 21;
  const grid: boolean[][] = [];
  let hash = 0;
  for (let i = 0; i < value.length; i++) hash = value.charCodeAt(i) + ((hash << 5) - hash);

  for (let r = 0; r < cells; r++) {
    grid[r] = [];
    for (let c = 0; c < cells; c++) {
      const isCorner =
        (r < 7 && c < 7) || (r < 7 && c > cells - 8) || (r > cells - 8 && c < 7);
      if (isCorner) {
        grid[r][c] = (r === 0 || r === 6 || c === 0 || c === 6) ||
          (r > 1 && r < 5 && c > 1 && c < 5);
      } else {
        const idx = r * cells + c;
        grid[r][c] = ((hash >> (idx % 32)) & 1) === 1;
      }
    }
  }

  const cellSize = 8;
  const size = cells * cellSize;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} xmlns="http://www.w3.org/2000/svg">
      <rect width={size} height={size} fill="white" />
      {grid.map((row, r) =>
        row.map((filled, c) =>
          filled ? (
            <rect
              key={`${r}-${c}`}
              x={c * cellSize}
              y={r * cellSize}
              width={cellSize}
              height={cellSize}
              fill="#1F2937"
            />
          ) : null
        )
      )}
    </svg>
  );
}

export function Checkout() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as {
    property?: typeof properties[0];
    guests?: number;
    nights?: number;
    checkIn?: string;
    checkOut?: string;
    total?: number;
  } | null;

  const property = state?.property || properties[0];
  const guests = state?.guests || 2;
  const nights = state?.nights || 5;
  const total = state?.total || property.pricePerNight * nights + Math.round(property.pricePerNight * nights * 0.12);
  const roomTotal = property.pricePerNight * nights;
  const platformFee = Math.round(roomTotal * 0.12);
  const checkIn = state?.checkIn || "2026-05-10";
  const checkOut = state?.checkOut || "2026-05-15";

  const [copied, setCopied] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<"waiting" | "confirmed">("waiting");
  const [secondsLeft, setSecondsLeft] = useState(900); // 15 min

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) { clearInterval(timer); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (s: number) => `${Math.floor(s / 60).toString().padStart(2, "0")}:${(s % 60).toString().padStart(2, "0")}`;

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    } catch {
      return dateStr;
    }
  };

  if (paymentStatus === "confirmed") {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center px-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white rounded-3xl shadow-xl p-10 text-center max-w-md w-full"
        >
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-10 h-10 text-green-500" />
          </div>
          <h2 className="text-[#1F2937] text-2xl" style={{ fontWeight: 800 }}>Booking Confirmed!</h2>
          <p className="text-[#6B7280] mt-2">Your stay at <span className="text-[#1F2937]" style={{ fontWeight: 600 }}>{property.title}</span> is confirmed.</p>
          <p className="text-sm text-[#6B7280] mt-1">Booking ID: <span style={{ fontWeight: 600 }}>{BOOKING_ID}</span></p>
          <button
            onClick={() => navigate("/")}
            className="mt-6 w-full bg-gradient-to-r from-[#FF5A5F] to-[#FF385C] text-white py-3 rounded-xl"
            style={{ fontWeight: 700 }}
          >
            Back to Home
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] px-4 py-8">
      <div className="max-w-5xl mx-auto">
        {/* Back */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-[#1F2937] hover:text-[#FF5A5F] transition-colors text-sm mb-6"
          style={{ fontWeight: 500 }}
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Property
        </button>

        <h1 className="text-[#1F2937] mb-8" style={{ fontWeight: 800, fontSize: "1.6rem" }}>Secure Checkout</h1>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left: Booking Summary */}
          <div className="flex-1 space-y-4">
            <div className="bg-white rounded-2xl shadow-sm border border-[#E5E7EB] p-5">
              <h3 className="text-[#1F2937] mb-4" style={{ fontWeight: 700 }}>Booking Summary</h3>

              <div className="flex gap-4">
                <ImageWithFallback
                  src={property.images[0]}
                  alt={property.title}
                  className="w-24 h-24 rounded-xl object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-[#1F2937] text-sm leading-tight" style={{ fontWeight: 700 }}>{property.title}</p>
                  <div className="flex items-center gap-1 mt-1.5">
                    <Star className="w-3.5 h-3.5 fill-[#FFB400] text-[#FFB400]" />
                    <span className="text-sm text-[#6B7280]">{property.rating} ({property.reviewCount} reviews)</span>
                  </div>
                  <p className="text-xs text-[#6B7280] mt-1">{property.location}</p>
                  <p className="text-xs text-[#6B7280] mt-0.5">{property.type}</p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3">
                {[
                  { label: "Check-in", value: formatDate(checkIn) },
                  { label: "Check-out", value: formatDate(checkOut) },
                  { label: "Guests", value: `${guests} guest${guests > 1 ? "s" : ""}` },
                ].map((item) => (
                  <div key={item.label} className="bg-[#F9FAFB] rounded-xl p-3">
                    <p className="text-xs text-[#6B7280] uppercase tracking-wide" style={{ fontWeight: 600 }}>{item.label}</p>
                    <p className="text-sm text-[#1F2937] mt-0.5" style={{ fontWeight: 600 }}>{item.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="bg-white rounded-2xl shadow-sm border border-[#E5E7EB] p-5">
              <h3 className="text-[#1F2937] mb-4" style={{ fontWeight: 700 }}>Price Details</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-[#6B7280]">${property.pricePerNight} × {nights} nights</span>
                  <span className="text-[#1F2937]" style={{ fontWeight: 500 }}>${roomTotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#6B7280]">Platform service fee (12%)</span>
                  <span className="text-[#1F2937]" style={{ fontWeight: 500 }}>${platformFee.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#6B7280]">Taxes & local fees</span>
                  <span className="text-[#10B981]" style={{ fontWeight: 500 }}>Included</span>
                </div>
                <div className="border-t border-[#E5E7EB] pt-3 flex justify-between">
                  <span className="text-[#1F2937]" style={{ fontWeight: 700 }}>Total (USD)</span>
                  <span className="text-[#1F2937] text-lg" style={{ fontWeight: 800 }}>${total.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Trust badges */}
            <div className="bg-[#EFF6FF] rounded-2xl p-5 flex flex-col sm:flex-row items-center gap-4">
              <Shield className="w-8 h-8 text-[#0284C7] flex-shrink-0" />
              <div>
                <p className="text-sm text-[#1F2937]" style={{ fontWeight: 700 }}>Your payment is protected</p>
                <p className="text-xs text-[#6B7280] mt-0.5">LocalVibe holds your payment securely until 24 hours after check-in. If the property isn't as described, we'll refund you.</p>
              </div>
            </div>
          </div>

          {/* Right: Payment */}
          <div className="lg:w-96 space-y-4">
            <div className="bg-white rounded-2xl shadow-sm border border-[#E5E7EB] p-5">
              <div className="flex items-center gap-2 mb-1">
                <Lock className="w-4 h-4 text-[#10B981]" />
                <h3 className="text-[#1F2937]" style={{ fontWeight: 700 }}>Bank Transfer Payment</h3>
              </div>
              <p className="text-xs text-[#6B7280] mb-5">Scan the QR code with your banking app to complete payment</p>

              {/* Timer */}
              <div className="flex items-center justify-between bg-[#FFF7ED] rounded-xl px-4 py-2.5 mb-5 border border-[#FED7AA]">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#F97316]" />
                  <span className="text-sm text-[#92400E]" style={{ fontWeight: 600 }}>Time remaining</span>
                </div>
                <span className="text-[#F97316] text-sm" style={{ fontWeight: 800 }}>{formatTime(secondsLeft)}</span>
              </div>

              {/* QR Code */}
              <div className="flex flex-col items-center">
                <div className="bg-white border-2 border-[#E5E7EB] rounded-2xl p-4 shadow-inner">
                  <QRCode value={`LocalVibe-${BOOKING_ID}-${total}`} />
                </div>

                <div className="mt-4 w-full">
                  <p className="text-xs text-[#6B7280] text-center mb-2" style={{ fontWeight: 500 }}>Transfer Amount</p>
                  <div className="flex items-center justify-between bg-[#F9FAFB] rounded-xl px-4 py-3 border border-[#E5E7EB]">
                    <span className="text-[#1F2937] text-lg" style={{ fontWeight: 800 }}>${total.toLocaleString()}</span>
                    <span className="text-xs text-[#6B7280] border border-[#E5E7EB] px-2 py-1 rounded-lg bg-white">USD</span>
                  </div>
                </div>

                <div className="mt-3 w-full">
                  <p className="text-xs text-[#6B7280] text-center mb-2" style={{ fontWeight: 500 }}>Transfer Memo (required)</p>
                  <div className="flex items-center gap-2 bg-[#F9FAFB] rounded-xl px-4 py-3 border border-[#E5E7EB]">
                    <span className="flex-1 text-[#1F2937] text-sm font-mono" style={{ fontWeight: 700 }}>{BOOKING_ID}</span>
                    <button
                      onClick={() => handleCopy(BOOKING_ID)}
                      className="flex items-center gap-1 text-xs text-[#0284C7] hover:text-[#0369A1] transition-colors flex-shrink-0"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      {copied ? "Copied!" : "Copy"}
                    </button>
                  </div>
                  <p className="text-xs text-[#FF5A5F] mt-1.5 text-center">⚠️ Include the memo or payment won't be matched</p>
                </div>
              </div>
            </div>

            {/* Waiting Animation */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm p-5 flex flex-col items-center gap-3">
              <div className="relative w-12 h-12">
                <div className="absolute inset-0 rounded-full border-4 border-[#E5E7EB]" />
                <div className="absolute inset-0 rounded-full border-4 border-t-[#FF5A5F] border-r-transparent border-b-transparent border-l-transparent animate-spin" />
              </div>
              <div className="text-center">
                <p className="text-sm text-[#1F2937]" style={{ fontWeight: 600 }}>Waiting for payment confirmation...</p>
                <p className="text-xs text-[#6B7280] mt-1">This page will update automatically once payment is received</p>
              </div>
            </div>

            {/* Demo confirm button */}
            <button
              onClick={() => setPaymentStatus("confirmed")}
              className="w-full bg-gradient-to-r from-[#10B981] to-[#059669] text-white py-3 rounded-xl hover:shadow-lg transition-all text-sm"
              style={{ fontWeight: 700 }}
            >
              ✓ Simulate Payment Confirmed
            </button>

            <div className="flex items-center justify-center gap-4 text-xs text-[#6B7280]">
              <div className="flex items-center gap-1"><Shield className="w-3.5 h-3.5 text-[#10B981]" /> 256-bit SSL Encrypted</div>
              <div className="flex items-center gap-1"><Lock className="w-3.5 h-3.5 text-[#10B981]" /> Secure Payment</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
