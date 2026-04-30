import { Outlet, Link, useNavigate } from "react-router";
import { Globe, Menu, User, Search } from "lucide-react";
import { useState } from "react";
import { AIChatbot } from "./AIChatbot";

export function Layout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F9FAFB]" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      {/* Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md shadow-sm border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FF5A5F] to-[#FF385C] flex items-center justify-center">
              <Globe className="w-4 h-4 text-white" />
            </div>
            <span className="text-[#1F2937]" style={{ fontWeight: 700, fontSize: "1.2rem" }}>
              Local<span className="text-[#FF5A5F]">Vibe</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-[#1F2937] hover:text-[#FF5A5F] transition-colors text-sm" style={{ fontWeight: 500 }}>
              Explore
            </Link>
            <Link to="/host/dashboard" className="text-[#1F2937] hover:text-[#FF5A5F] transition-colors text-sm" style={{ fontWeight: 500 }}>
              Host Dashboard
            </Link>
            <button
              onClick={() => navigate("/host/listings/new")}
              className="text-[#1F2937] hover:text-[#FF5A5F] transition-colors text-sm"
              style={{ fontWeight: 500 }}
            >
              List Your Space
            </button>
          </nav>

          {/* Right controls */}
          <div className="flex items-center gap-2">
            <button className="hidden md:flex items-center gap-2 border border-[#E5E7EB] rounded-full px-4 py-2 hover:shadow-md transition-shadow text-sm text-[#1F2937]" style={{ fontWeight: 500 }}>
              <Menu className="w-4 h-4" />
              <div className="w-6 h-6 rounded-full bg-[#6B7280] flex items-center justify-center">
                <User className="w-3.5 h-3.5 text-white" />
              </div>
            </button>
            <button
              className="md:hidden p-2 text-[#1F2937]"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-[#E5E7EB] px-4 py-3 flex flex-col gap-3">
            <Link to="/" className="text-[#1F2937] text-sm py-2" style={{ fontWeight: 500 }} onClick={() => setMobileMenuOpen(false)}>Explore</Link>
            <Link to="/host/dashboard" className="text-[#1F2937] text-sm py-2" style={{ fontWeight: 500 }} onClick={() => setMobileMenuOpen(false)}>Host Dashboard</Link>
            <Link to="/host/listings/new" className="text-[#1F2937] text-sm py-2" style={{ fontWeight: 500 }} onClick={() => setMobileMenuOpen(false)}>List Your Space</Link>
          </div>
        )}
      </header>

      {/* Page Content */}
      <main className="pt-16">
        <Outlet />
      </main>

      {/* Floating AI Chatbot */}
      <AIChatbot />
    </div>
  );
}
