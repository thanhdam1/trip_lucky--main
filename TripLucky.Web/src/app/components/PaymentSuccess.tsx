import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { CheckCircle2, Home, Calendar } from "lucide-react";
import { motion } from "motion/react";
import apiClient from "../../api/client";

export function PaymentSuccess() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const bookingId = searchParams.get("bookingId");

  const [status, setStatus] = useState<string>("PROCESSING");

  useEffect(() => {
    let isMounted = true;
    let intervalId: number | undefined;

    const fetchStatus = async () => {
      if (!bookingId) return;
      try {
        const res = await apiClient.get(`/bookings/${bookingId}`);
        const apiStatus = (res.data?.status || "Pending") as string;

        if (!isMounted) return;
        if (apiStatus === "Paid") {
          setStatus("PAID");
        } else if (apiStatus === "Cancelled") {
          setStatus("CANCELLED");
        } else {
          setStatus("PROCESSING");
        }
      } catch {
        if (!isMounted) return;
        setStatus("PROCESSING");
      }
    };

    fetchStatus();
    intervalId = window.setInterval(fetchStatus, 2000);

    return () => {
      isMounted = false;
      if (intervalId) window.clearInterval(intervalId);
    };
  }, [bookingId]);

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center px-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 text-center max-w-lg w-full border border-[#E5E7EB]"
      >
        <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-12 h-12 text-green-500" />
        </div>
        
        <h2 className="text-[#1F2937] text-3xl mb-2" style={{ fontWeight: 800 }}>Payment Successful!</h2>
        <p className="text-[#6B7280] mb-8">
          {status === "PAID"
            ? "Thank you for your booking. Your reservation is now confirmed and your host has been notified."
            : "We are confirming your payment. This may take a few seconds."}
        </p>
        
        <div className="bg-[#F3F4F6] rounded-2xl p-6 mb-8 text-left space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-[#6B7280]">Booking ID</span>
            <span className="text-sm text-[#1F2937] font-mono" style={{ fontWeight: 700 }}>{bookingId || "N/A"}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-[#6B7280]">Status</span>
            {status === "PAID" ? (
              <span className="bg-green-100 text-green-700 text-xs px-2.5 py-1 rounded-full" style={{ fontWeight: 700 }}>PAID</span>
            ) : status === "CANCELLED" ? (
              <span className="bg-red-100 text-red-700 text-xs px-2.5 py-1 rounded-full" style={{ fontWeight: 700 }}>CANCELLED</span>
            ) : (
              <span className="bg-orange-100 text-orange-700 text-xs px-2.5 py-1 rounded-full" style={{ fontWeight: 700 }}>PROCESSING</span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => navigate("/")}
            className="flex items-center justify-center gap-2 border-2 border-[#1F2937] text-[#1F2937] py-3.5 rounded-xl hover:bg-[#F9FAFB] transition-colors"
            style={{ fontWeight: 700 }}
          >
            <Home className="w-4 h-4" />
            Home
          </button>
          <button
            onClick={() => navigate("/bookings")}
            className="flex items-center justify-center gap-2 bg-[#1F2937] text-white py-3.5 rounded-xl hover:bg-[#374151] transition-colors shadow-lg"
            style={{ fontWeight: 700 }}
          >
            <Calendar className="w-4 h-4" />
            My Trips
          </button>
        </div>
        
        <p className="text-xs text-[#6B7280] mt-8">
          A confirmation email has been sent to your registered email address.
        </p>
      </motion.div>
    </div>
  );
}
