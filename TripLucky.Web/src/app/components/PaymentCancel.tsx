import { useNavigate, useSearchParams } from "react-router";
import { XCircle, AlertCircle, RefreshCw, ChevronLeft } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import apiClient from "../../api/client";

export function PaymentCancel() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const bookingId = searchParams.get("bookingId");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTryAgain = async () => {
    if (!bookingId) {
      navigate("/");
      return;
    }

    setLoading(true);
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
      const apiMessage = err.response?.data?.detail || err.response?.data?.title;
      setError(apiMessage || err.message || "Payment retry failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center px-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 text-center max-w-lg w-full border border-[#E5E7EB]"
      >
        <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-6">
          <XCircle className="w-12 h-12 text-red-500" />
        </div>
        
        <h2 className="text-[#1F2937] text-3xl mb-2" style={{ fontWeight: 800 }}>Payment Cancelled</h2>
        <p className="text-[#6B7280] mb-8">
          The payment process was cancelled. No charges were made. Your booking is still saved as "Pending" for a short time.
        </p>
        
        <div className="bg-orange-50 border border-orange-100 rounded-2xl p-5 mb-8 flex gap-4 text-left">
          <AlertCircle className="w-6 h-6 text-orange-500 flex-shrink-0" />
          <p className="text-sm text-orange-700">
            If this was a mistake, you can try paying again from your booking history or start a new booking.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            onClick={handleTryAgain}
            disabled={loading}
            className="flex items-center justify-center gap-2 border-2 border-[#1F2937] text-[#1F2937] py-3.5 rounded-xl hover:bg-[#F9FAFB] transition-colors disabled:opacity-70"
            style={{ fontWeight: 700 }}
          >
            <ChevronLeft className="w-4 h-4" />
            {loading ? "Opening checkout..." : "Try Again"}
          </button>
          <button
            onClick={() => navigate("/")}
            className="flex items-center justify-center gap-2 bg-[#1F2937] text-white py-3.5 rounded-xl hover:bg-[#374151] transition-colors shadow-lg"
            style={{ fontWeight: 700 }}
          >
            <RefreshCw className="w-4 h-4" />
            Browse Other Places
          </button>
        </div>

        {error && (
          <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
            {error}
          </div>
        )}
      </motion.div>
    </div>
  );
}
