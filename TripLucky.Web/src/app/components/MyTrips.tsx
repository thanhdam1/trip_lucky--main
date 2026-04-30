import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import apiClient from "../../api/client";
import { useAuth } from "../context/AuthContext";
import { Calendar, CreditCard, Home, Loader2, Star, XCircle } from "lucide-react";
import { createReview } from "../api/guestFeatures";

type BookingListItem = {
  bookingId: string;
  orderCode: number;
  status: string | null;
  totalAmount: number;
  createdAt: string | null;
  checkInDate: string;
  checkOutDate: string;
  propertyId: string;
  propertyTitle: string | null;
  propertyCity: string | null;
  hasReview: boolean;
};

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

function formatDate(dateStr: string) {
  try {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

export function MyTrips() {
  const navigate = useNavigate();
  const { token } = useAuth();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<BookingListItem[]>([]);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [reviewBookingId, setReviewBookingId] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const hasToken = useMemo(() => Boolean(token), [token]);

  useEffect(() => {
    if (!hasToken) {
      navigate("/login", { state: { from: "/bookings" } });
      return;
    }

    let isMounted = true;
    const fetchBookings = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await apiClient.get("/bookings");
        if (!isMounted) return;
        setItems(Array.isArray(res.data) ? res.data : []);
      } catch (err: any) {
        if (!isMounted) return;
        const apiMessage = normalizeApiErrorData(err.response?.data);
        setError(apiMessage || err.message || "Failed to load bookings.");
      } finally {
        if (!isMounted) return;
        setLoading(false);
      }
    };

    fetchBookings();
    return () => {
      isMounted = false;
    };
  }, [hasToken, navigate]);

  const handlePayAgain = async (bookingId: string) => {
    setActionLoadingId(bookingId);
    setError(null);
    try {
      const res = await apiClient.post(`/bookings/${bookingId}/pay`);
      const checkoutUrl = res.data?.checkoutUrl as string | undefined;
      if (checkoutUrl) {
        window.location.href = checkoutUrl;
      } else {
        setError("Could not generate payment link. Please try again.");
      }
    } catch (err: any) {
      const apiMessage = normalizeApiErrorData(err.response?.data);
      setError(apiMessage || err.message || "Payment retry failed.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleCancel = async (bookingId: string) => {
    setActionLoadingId(bookingId);
    setError(null);
    try {
      await apiClient.post(`/bookings/${bookingId}/cancel`);
      const res = await apiClient.get("/bookings");
      setItems(Array.isArray(res.data) ? res.data : []);
    } catch (err: any) {
      const apiMessage = normalizeApiErrorData(err.response?.data);
      setError(apiMessage || err.message || "Cancel failed.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleOpenReview = (bookingId: string) => {
    setReviewBookingId(bookingId);
    setReviewRating(5);
    setReviewComment("");
    setError(null);
  };

  const handleSubmitReview = async () => {
    if (!reviewBookingId) return;

    setActionLoadingId(reviewBookingId);
    setError(null);
    try {
      await createReview(reviewBookingId, reviewRating, reviewComment);
      setItems((current) =>
        current.map((item) =>
          item.bookingId === reviewBookingId ? { ...item, hasReview: true } : item
        )
      );
      setReviewBookingId(null);
      setReviewComment("");
    } catch (err: any) {
      const apiMessage = normalizeApiErrorData(err.response?.data);
      setError(apiMessage || err.message || "Review submission failed.");
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between gap-4 mb-6">
          <h1 className="text-[#1F2937]" style={{ fontWeight: 800, fontSize: "1.8rem" }}>
            My Trips
          </h1>
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 border-2 border-[#1F2937] text-[#1F2937] px-4 py-2 rounded-xl hover:bg-[#F9FAFB] transition-colors"
            style={{ fontWeight: 700 }}
          >
            <Home className="w-4 h-4" />
            Home
          </button>
        </div>

        {loading ? (
          <div className="flex items-center gap-3 text-[#6B7280]">
            <Loader2 className="w-5 h-5 animate-spin" />
            Loading bookings...
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 text-[#6B7280]">
            No bookings yet.
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((b) => {
              const isPending = (b.status || "").toLowerCase() === "pending";
              const isPaid = (b.status || "").toLowerCase() === "paid";
              const isCompleted = (b.status || "").toLowerCase() === "completed";
              const isCancelled = (b.status || "").toLowerCase() === "cancelled";
              const isActionLoading = actionLoadingId === b.bookingId;
              const checkoutPassed = new Date(`${b.checkOutDate}T00:00:00`).getTime() < Date.now();
              const canReview = !b.hasReview && (isCompleted || (isPaid && checkoutPassed));

              return (
                <div key={b.bookingId} className="space-y-3">
                <div
                  className="bg-white rounded-2xl border border-[#E5E7EB] p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Calendar className="w-4 h-4 text-[#1F2937]" />
                      <p className="text-[#1F2937] truncate" style={{ fontWeight: 800 }}>
                        {b.propertyTitle || "Booking"}
                      </p>
                    </div>
                    <p className="text-sm text-[#6B7280]">
                      {b.propertyCity ? `${b.propertyCity} • ` : ""}
                      {formatDate(b.checkInDate)} – {formatDate(b.checkOutDate)}
                    </p>
                    <p className="text-xs text-[#6B7280] mt-1 font-mono">{b.bookingId}</p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    {isPaid ? (
                      <span className="bg-green-100 text-green-700 text-xs px-2.5 py-1 rounded-full" style={{ fontWeight: 700 }}>
                        PAID
                      </span>
                    ) : isCancelled ? (
                      <span className="bg-red-100 text-red-700 text-xs px-2.5 py-1 rounded-full" style={{ fontWeight: 700 }}>
                        CANCELLED
                      </span>
                    ) : (
                      <span className="bg-orange-100 text-orange-700 text-xs px-2.5 py-1 rounded-full" style={{ fontWeight: 700 }}>
                        {b.status || "PENDING"}
                      </span>
                    )}

                    <div className="flex items-center gap-2">
                    {canReview && (
                      <button
                        onClick={() => handleOpenReview(b.bookingId)}
                        className="flex items-center gap-2 border-2 border-[#1F2937] text-[#1F2937] px-4 py-2 rounded-xl hover:bg-[#F9FAFB] transition-colors"
                        style={{ fontWeight: 700 }}
                      >
                        <Star className="w-4 h-4" />
                        Review
                      </button>
                    )}
                    {b.hasReview && (
                      <span className="bg-blue-100 text-blue-700 text-xs px-2.5 py-1 rounded-full" style={{ fontWeight: 700 }}>
                        REVIEWED
                      </span>
                    )}
                    {isPending && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handlePayAgain(b.bookingId)}
                          disabled={isActionLoading}
                          className="flex items-center gap-2 bg-[#1F2937] text-white px-4 py-2 rounded-xl hover:bg-[#374151] transition-colors"
                          style={{ fontWeight: 700 }}
                        >
                          {isActionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
                          Pay
                        </button>
                        <button
                          onClick={() => handleCancel(b.bookingId)}
                          disabled={isActionLoading}
                          className="flex items-center gap-2 border-2 border-[#1F2937] text-[#1F2937] px-4 py-2 rounded-xl hover:bg-[#F9FAFB] transition-colors"
                          style={{ fontWeight: 700 }}
                        >
                          <XCircle className="w-4 h-4" />
                          Cancel
                        </button>
                      </div>
                    )}
                    </div>
                  </div>
                </div>

                {reviewBookingId === b.bookingId && (
                  <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5">
                    <div className="flex items-center gap-2 mb-3">
                      {[1, 2, 3, 4, 5].map((rating) => (
                        <button key={rating} onClick={() => setReviewRating(rating)}>
                          <Star className={`w-6 h-6 ${rating <= reviewRating ? "fill-[#FFB400] text-[#FFB400]" : "text-[#D1D5DB]"}`} />
                        </button>
                      ))}
                    </div>
                    <textarea
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      rows={4}
                      placeholder="Share what stood out about this stay."
                      className="w-full border border-[#E5E7EB] rounded-xl p-3 text-sm outline-none focus:border-[#FF5A5F] focus:ring-2 focus:ring-[#FF5A5F]/20"
                    />
                    <div className="flex justify-end gap-2 mt-3">
                      <button
                        onClick={() => setReviewBookingId(null)}
                        className="px-4 py-2 rounded-xl border border-[#E5E7EB] text-[#1F2937]"
                        style={{ fontWeight: 700 }}
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSubmitReview}
                        disabled={isActionLoading}
                        className="px-4 py-2 rounded-xl bg-[#1F2937] text-white disabled:opacity-60"
                        style={{ fontWeight: 700 }}
                      >
                        {isActionLoading ? "Submitting..." : "Submit review"}
                      </button>
                    </div>
                  </div>
                )}
                </div>
              );
            })}
          </div>
        )}

        {error && (
          <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}
