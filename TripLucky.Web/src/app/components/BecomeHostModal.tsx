import { useState } from "react";
import { X, ShieldCheck, Building, CreditCard } from "lucide-react";
import apiClient from "../../api/client";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router";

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

interface BecomeHostModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function BecomeHostModal({ isOpen, onClose }: BecomeHostModalProps) {
  const [identityCardNumber, setIdentityCardNumber] = useState("");
  const [bankAccountNumber, setBankAccountNumber] = useState("");
  const [bankName, setBankName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const { user, login } = useAuth();
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const res = await apiClient.post("/auth/upgrade-to-host", {
        identityCardNumber,
        bankAccountNumber,
        bankName
      });

      // Update AuthContext to fix Stale Token issue
      login(res.data.token, {
        id: user!.id,
        email: res.data.email,
        fullName: res.data.fullName,
        role: res.data.role
      });

      onClose();
      navigate("/host/dashboard");
    } catch (err: any) {
      console.error(err);
      const apiMessage = normalizeApiErrorData(err.response?.data);
      setError(apiMessage || err.message || "Failed to upgrade. Please check your information.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden relative animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E5E7EB] flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#1F2937]">Become a Host (KYC)</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <p className="text-sm text-[#6B7280] mb-6">
            To ensure the safety of our community and set up automated payouts via Sepay, we need some additional details.
          </p>

          {error && (
            <div className="bg-red-50 text-red-500 p-3 rounded-lg text-sm mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            
            {/* Identity Card */}
            <div>
              <label className="text-sm font-semibold text-[#1F2937] mb-1 block">Identity Card / Passport Number</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <ShieldCheck className="h-4 w-4 text-gray-400" />
                </div>
                <input 
                  type="text" 
                  required
                  value={identityCardNumber}
                  onChange={(e) => setIdentityCardNumber(e.target.value)}
                  className="w-full border border-[#E5E7EB] rounded-xl pl-10 pr-4 py-2.5 outline-none focus:border-[#FF5A5F] focus:ring-1 focus:ring-[#FF5A5F] transition-all text-sm"
                  placeholder="Enter your ID number"
                />
              </div>
            </div>

            {/* Bank Name */}
            <div>
              <label className="text-sm font-semibold text-[#1F2937] mb-1 block">Bank Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Building className="h-4 w-4 text-gray-400" />
                </div>
                <input 
                  type="text" 
                  required
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full border border-[#E5E7EB] rounded-xl pl-10 pr-4 py-2.5 outline-none focus:border-[#FF5A5F] focus:ring-1 focus:ring-[#FF5A5F] transition-all text-sm"
                  placeholder="e.g. Vietcombank, Techcombank"
                />
              </div>
            </div>

            {/* Bank Account Number */}
            <div>
              <label className="text-sm font-semibold text-[#1F2937] mb-1 block">Bank Account Number</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <CreditCard className="h-4 w-4 text-gray-400" />
                </div>
                <input 
                  type="text" 
                  required
                  value={bankAccountNumber}
                  onChange={(e) => setBankAccountNumber(e.target.value)}
                  className="w-full border border-[#E5E7EB] rounded-xl pl-10 pr-4 py-2.5 outline-none focus:border-[#FF5A5F] focus:ring-1 focus:ring-[#FF5A5F] transition-all text-sm"
                  placeholder="Enter account number for payouts"
                />
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="mt-4 flex gap-3">
              <button 
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 border border-[#E5E7EB] text-[#1F2937] font-semibold rounded-xl hover:bg-gray-50 transition-colors"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="flex-1 py-2.5 bg-[#FF5A5F] text-white font-semibold rounded-xl hover:bg-[#FF385C] transition-colors flex justify-center items-center"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                ) : (
                  "Submit & Verify"
                )}
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
}
