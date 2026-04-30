import { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";
import apiClient from "../../api/client";
import { GoogleLoginButton } from "./GoogleLoginButton";

export function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectState = (location.state as any) || null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await apiClient.post("/auth/login", { email, password });
      login(response.data.token, {
        id: "1", // Mock ID if not provided
        email,
        fullName: "User",
        role: response.data.role
      });

      if (redirectState?.from === "/checkout" && redirectState?.checkoutState) {
        navigate("/checkout", { state: redirectState.checkoutState });
      } else {
        navigate("/");
      }
    } catch (err) {
      setError("Invalid email or password");
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-[#F9FAFB]">
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full">
        <h2 className="text-2xl font-bold text-center text-[#1F2937] mb-6">Welcome Back</h2>
        {error && <div className="bg-red-50 text-red-500 p-3 rounded-lg text-sm mb-4">{error}</div>}
        <form onSubmit={handleLogin} className="flex flex-col gap-4">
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
            Login
          </button>
        </form>

        <div className="mt-6">
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-[#E5E7EB]" />
            <span className="text-xs text-[#6B7280] font-semibold">OR</span>
            <div className="h-px flex-1 bg-[#E5E7EB]" />
          </div>
          <GoogleLoginButton />
        </div>

        <p className="text-center text-sm text-[#6B7280] mt-6">
          Don't have an account? <Link to="/register" className="text-[#FF5A5F] font-semibold hover:underline">Sign up</Link>
        </p>
      </div>
    </div>
  );
}
