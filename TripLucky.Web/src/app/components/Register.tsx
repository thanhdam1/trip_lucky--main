import { useState } from "react";
import { useNavigate, Link } from "react-router";
import apiClient from "../../api/client";

export function Register() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post("/auth/register", { fullName, email, phoneNumber, password });
      navigate("/login");
    } catch (err) {
      setError("Registration failed. Email might already exist.");
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-[#F9FAFB]">
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full">
        <h2 className="text-2xl font-bold text-center text-[#1F2937] mb-6">Create an Account</h2>
        {error && <div className="bg-red-50 text-red-500 p-3 rounded-lg text-sm mb-4">{error}</div>}
        <form onSubmit={handleRegister} className="flex flex-col gap-4">
          <div>
            <label className="text-sm font-semibold text-[#1F2937] mb-1 block">Full Name</label>
            <input
              type="text"
              className="w-full border border-[#E5E7EB] rounded-xl px-4 py-2 outline-none focus:border-[#FF5A5F]"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-[#1F2937] mb-1 block">Email</label>
            <input
              type="email"
              className="w-full border border-[#E5E7EB] rounded-xl px-4 py-2 outline-none focus:border-[#FF5A5F]"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-[#1F2937] mb-1 block">Phone Number</label>
            <input
              type="tel"
              className="w-full border border-[#E5E7EB] rounded-xl px-4 py-2 outline-none focus:border-[#FF5A5F]"
              placeholder="0912 345 678"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-[#1F2937] mb-1 block">Password</label>
            <input
              type="password"
              className="w-full border border-[#E5E7EB] rounded-xl px-4 py-2 outline-none focus:border-[#FF5A5F]"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="bg-gradient-to-r from-[#FF5A5F] to-[#FF385C] text-white rounded-xl py-3 font-semibold hover:shadow-lg mt-2">
            Register
          </button>
        </form>
        <p className="text-center text-sm text-[#6B7280] mt-6">
          Already have an account? <Link to="/login" className="text-[#FF5A5F] font-semibold hover:underline">Log in</Link>
        </p>
      </div>
    </div>
  );
}
