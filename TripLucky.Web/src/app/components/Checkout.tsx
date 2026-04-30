import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { Shield, ChevronLeft, Star, Lock, CreditCard, ArrowRight, Loader2 } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import apiClient from "../../api/client";
import { useAuth } from "../context/AuthContext";
import { applyVoucher } from "../api/guestFeatures";

function normalizeApiErrorData(data: unknown): string | undefined {
  if (typeof data === "string") return data;
  if (!data || typeof data !== "object") return;

  const anyData = data as any;
  const title = typeof anyData.title === "string" ? anyData.title : undefined;
  const detail = typeof anyData.detail === "string" ? anyData.detail : undefined;
  const errors = anyData.errors;

  let errorsText: string | undefined;
  if (errors && typeof errors === "object") {
    const parts: string[] = [];
    for (const [key, value] of Object.entries(errors)) {
      if (Array.isArray(value)) {
        const msg = value.filter((x) => typeof x === "string").join(", ");
        if (msg) parts.push(`${key}: ${msg}`);
      } else if (typeof value === "string") {
        parts.push(`${key}: ${value}`);
      }
    }
    if (parts.length > 0) errorsText = parts.join(" | ");
  }

  const parts: string[] = [];
  if (title) parts.push(title);
  if (detail && detail !== title) parts.push(detail);
  if (errorsText) parts.push(errorsText);
  if (parts.length > 0) return parts.join(" — ");

  try {
    return JSON.stringify(data);
  } catch {
    return "Unknown error";
  }
}

export function Checkout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { token } = useAuth();
  const state = location.state as {
    property?: any;
    guests?: number;
    nights?: number;
    checkIn?: string;
    checkOut?: string;
    total?: number;
  } | null;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [voucherCode, setVoucherCode] = useState("");
  const [appliedVoucherCode, setAppliedVoucherCode] = useState<string | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [discountedTotal, setDiscountedTotal] = useState<number | null>(null);
  const [voucherLoading, setVoucherLoading] = useState(false);
  const [voucherMessage, setVoucherMessage] = useState<string | null>(null);

  if (!state || !state.property) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Booking details missing</h2>
        <button onClick={() => navigate("/")} className="text-[#FF5A5F] font-bold underline">Back to home</button>
      </div>
    );
  }

  const { property, guests, nights, checkIn, checkOut, total } = state;
  const roomTotal = property.pricePerNight * (nights || 1);
  const platformFee = Math.round(roomTotal * 0.12);
  const baseTotal = roomTotal + platformFee;
  const finalTotal = discountedTotal ?? baseTotal;

  const handleApplyVoucher = async () => {
    const code = voucherCode.trim();
    if (!code) {
      setVoucherMessage("Enter a voucher code.");
      return;
    }

    setVoucherLoading(true);
    setVoucherMessage(null);
    setError(null);
    try {
      const result = await applyVoucher(code, baseTotal);
      setAppliedVoucherCode(code);
      setDiscountAmount(result.discountAmount);
      setDiscountedTotal(result.newTotalAmount);
      setVoucherMessage(`Voucher applied. You saved $${result.discountAmount.toLocaleString()}.`);
    } catch (err: any) {
      const apiMessage = normalizeApiErrorData(err.response?.data);
      setAppliedVoucherCode(null);
      setDiscountAmount(0);
      setDiscountedTotal(null);
      setVoucherMessage(apiMessage || err.message || "Voucher could not be applied.");
    } finally {
      setVoucherLoading(false);
    }
  };

  const handleProceedToPayment = async () => {
    if (!token) {
      navigate("/login", { state: { from: "/checkout", checkoutState: state } });
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.post("/bookings", {
        propertyId: property.id,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        voucherCode: appliedVoucherCode || undefined
      });

      if (response.data.checkoutUrl) {
        // Redirect to PayOS Checkout Page
        window.location.href = response.data.checkoutUrl;
      } else {
        setError("Could not generate payment link. Please try again.");
      }
    } catch (err: any) {
      console.error("Booking error", err);
      if (err.response?.status === 401) {
        setError("Bạn cần đăng nhập để đặt phòng.");
      } else {
        const apiMessage = normalizeApiErrorData(err.response?.data);
        setError(apiMessage || err.message || "An error occurred while creating your booking.");
      }
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] px-4 py-8">
      <div className="max-w-5xl mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-[#1F2937] hover:text-[#FF5A5F] transition-colors text-sm mb-6"
          style={{ fontWeight: 500 }}
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Property
        </button>

        <h1 className="text-[#1F2937] mb-8" style={{ fontWeight: 800, fontSize: "1.8rem" }}>Confirm and Pay</h1>

        <div className="flex flex-col lg:flex-row gap-12">
          {/* Left: Details */}
          <div className="flex-1 space-y-8">
            {/* Trip details */}
            <section>
              <h3 className="text-xl text-[#1F2937] mb-4" style={{ fontWeight: 700 }}>Your trip</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-[#1F2937]" style={{ fontWeight: 600 }}>Dates</p>
                    <p className="text-sm text-[#6B7280]">{formatDate(checkIn!)} – {formatDate(checkOut!)}</p>
                  </div>
                  <button className="text-sm text-[#1F2937] underline" style={{ fontWeight: 600 }}>Edit</button>
                </div>
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-[#1F2937]" style={{ fontWeight: 600 }}>Guests</p>
                    <p className="text-sm text-[#6B7280]">{guests} guest{guests! > 1 ? "s" : ""}</p>
                  </div>
                  <button className="text-sm text-[#1F2937] underline" style={{ fontWeight: 600 }}>Edit</button>
                </div>
              </div>
            </section>

            <hr className="border-[#E5E7EB]" />

            {/* Payment Method */}
            <section>
              <h3 className="text-xl text-[#1F2937] mb-4" style={{ fontWeight: 700 }}>Payment method</h3>
              <div className="flex items-center justify-between p-4 border-2 border-[#1F2937] rounded-xl bg-[#F9FAFB]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center border border-[#E5E7EB]">
                    <CreditCard className="w-6 h-6 text-[#1F2937]" />
                  </div>
                  <div>
                    <p className="text-sm text-[#1F2937]" style={{ fontWeight: 700 }}>PayOS (VietQR / Napas)</p>
                    <p className="text-xs text-[#6B7280]">Safe & Fast QR Payment</p>
                  </div>
                </div>
                <div className="w-5 h-5 rounded-full border-4 border-[#1F2937] flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-[#1F2937]" />
                </div>
              </div>
            </section>

            <hr className="border-[#E5E7EB]" />

            {/* Voucher */}
            <section>
              <h3 className="text-xl text-[#1F2937] mb-4" style={{ fontWeight: 700 }}>Voucher</h3>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  value={voucherCode}
                  onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                  placeholder="LOCAL10"
                  className="flex-1 border border-[#E5E7EB] rounded-xl px-4 py-3 bg-white text-sm outline-none focus:border-[#FF5A5F] focus:ring-2 focus:ring-[#FF5A5F]/20"
                />
                <button
                  onClick={handleApplyVoucher}
                  disabled={voucherLoading}
                  className="px-5 py-3 rounded-xl border-2 border-[#1F2937] text-[#1F2937] hover:bg-[#F9FAFB] disabled:opacity-60"
                  style={{ fontWeight: 700 }}
                >
                  {voucherLoading ? "Applying..." : "Apply"}
                </button>
              </div>
              {voucherMessage && (
                <p className={`text-sm mt-2 ${appliedVoucherCode ? "text-green-700" : "text-red-600"}`}>
                  {voucherMessage}
                </p>
              )}
            </section>

            <hr className="border-[#E5E7EB]" />

            {/* Cancellation Policy */}
            <section>
              <h3 className="text-xl text-[#1F2937] mb-2" style={{ fontWeight: 700 }}>Cancellation policy</h3>
              <p className="text-sm text-[#6B7280] leading-relaxed">
                Free cancellation for 48 hours. After that, cancel before check-in and get a partial refund, minus the service fee.
              </p>
            </section>

            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
                {error}
              </div>
            )}

            <button
              onClick={handleProceedToPayment}
              disabled={loading}
              className="w-full sm:w-auto px-12 py-4 bg-gradient-to-r from-[#FF5A5F] to-[#FF385C] text-white rounded-xl shadow-lg hover:shadow-[#FF5A5F]/30 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
              style={{ fontWeight: 800 }}
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Creating Booking...
                </>
              ) : (
                <>
                  Confirm and Pay
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>

          {/* Right: Price Card */}
          <div className="lg:w-96">
            <div className="bg-white rounded-2xl shadow-xl border border-[#E5E7EB] p-6 sticky top-24">
              <div className="flex gap-4 mb-6 pb-6 border-b border-[#E5E7EB]">
                <ImageWithFallback
                  src={property.images[0]}
                  alt={property.title}
                  className="w-24 h-24 rounded-xl object-cover"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-[#6B7280] uppercase tracking-wide mb-1" style={{ fontWeight: 600 }}>Entire home</p>
                  <p className="text-sm text-[#1F2937] leading-tight line-clamp-2" style={{ fontWeight: 700 }}>{property.title}</p>
                  <div className="flex items-center gap-1 mt-2">
                    <Star className="w-3 h-3 fill-[#1F2937] text-[#1F2937]" />
                    <span className="text-xs text-[#1F2937]" style={{ fontWeight: 600 }}>4.9</span>
                    <span className="text-xs text-[#6B7280]">(128 reviews)</span>
                  </div>
                </div>
              </div>

              <h3 className="text-[#1F2937] mb-4" style={{ fontWeight: 700 }}>Price details</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-[#6B7280]">${property.pricePerNight} × {nights} nights</span>
                  <span className="text-[#1F2937]" style={{ fontWeight: 500 }}>${roomTotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#6B7280]">Service fee</span>
                  <span className="text-[#1F2937]" style={{ fontWeight: 500 }}>${platformFee.toLocaleString()}</span>
                </div>
                <div className="border-t border-[#E5E7EB] pt-3 flex justify-between">
                  {discountAmount > 0 && (
                    <>
                      <span className="text-green-700" style={{ fontWeight: 700 }}>Voucher discount</span>
                      <span className="text-green-700" style={{ fontWeight: 700 }}>-${discountAmount.toLocaleString()}</span>
                    </>
                  )}
                </div>
                <div className="border-t border-[#E5E7EB] pt-3 flex justify-between">
                  <span className="text-[#1F2937]" style={{ fontWeight: 700 }}>Total (USD)</span>
                  <span className="text-[#1F2937] text-lg" style={{ fontWeight: 800 }}>
                    {discountAmount > 0 && total ? (
                      <span className="text-sm text-[#6B7280] line-through mr-2">${baseTotal.toLocaleString()}</span>
                    ) : null}
                    ${finalTotal.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-[#E5E7EB]">
                <div className="flex gap-3">
                  <Shield className="w-5 h-5 text-[#0284C7] flex-shrink-0" />
                  <p className="text-xs text-[#6B7280]">
                    <span className="text-[#1F2937]" style={{ fontWeight: 700 }}>TripLucky Protection.</span> Your payment is secure and protected against issues during your stay.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
