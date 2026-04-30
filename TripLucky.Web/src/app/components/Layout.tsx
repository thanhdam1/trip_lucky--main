import { Outlet, Link, useNavigate } from "react-router";
import { Globe, Menu, User, Search, LogOut, Home } from "lucide-react";
import { useState } from "react";
import { AIChatbot } from "./AIChatbot";
import { useAuth } from "../context/AuthContext";
import { BecomeHostModal } from "./BecomeHostModal";

export function Layout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [isHostModalOpen, setIsHostModalOpen] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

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
            <Link to="/explore" className="text-[#1F2937] hover:text-[#FF5A5F] transition-colors text-sm" style={{ fontWeight: 500 }}>
              Explore
            </Link>
          </nav>

          {/* Right controls */}
          <div className="flex items-center gap-2 relative">
            <button 
              onClick={() => setUserDropdownOpen(!userDropdownOpen)}
              className="hidden md:flex items-center gap-2 border border-[#E5E7EB] rounded-full px-4 py-2 hover:shadow-md transition-shadow text-sm text-[#1F2937]" 
              style={{ fontWeight: 500 }}
            >
              <Menu className="w-4 h-4" />
              <div className="w-6 h-6 rounded-full bg-[#6B7280] flex items-center justify-center">
                <User className="w-3.5 h-3.5 text-white" />
              </div>
            </button>
            
            {userDropdownOpen && (
              <div className="absolute top-12 right-0 w-48 bg-white rounded-xl shadow-lg border border-[#E5E7EB] py-2 flex flex-col z-50">
                {user ? (
                  <>
                    <div className="px-4 py-2 border-b border-[#E5E7EB]">
                      <p className="text-sm font-bold text-[#1F2937]">{user.fullName}</p>
                      <p className="text-xs text-[#6B7280] truncate">{user.email}</p>
                      <p className="text-xs font-semibold text-[#FF5A5F] mt-1 uppercase">{user.role}</p>
                    </div>
                    
                    {user.role === "GUEST" ? (
                      <button 
                        onClick={() => {
                          setUserDropdownOpen(false);
                          setIsHostModalOpen(true);
                        }} 
                        className="flex items-center gap-2 px-4 py-2 text-sm text-[#1F2937] hover:bg-gray-50 text-left border-b border-[#E5E7EB]"
                      >
                        <Home className="w-4 h-4" /> Become a Host
                      </button>
                    ) : (
                      <div className="border-b border-[#E5E7EB] py-1">
                        <Link to="/host/dashboard" onClick={() => setUserDropdownOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-[#1F2937] hover:bg-gray-50">
                          Host Dashboard
                        </Link>
                        <Link to="/host/listings/new" onClick={() => setUserDropdownOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-[#1F2937] hover:bg-gray-50">
                          List Your Space
                        </Link>
                      </div>
                    )}

                    <button onClick={() => { logout(); setUserDropdownOpen(false); }} className="flex items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-gray-50 text-left mt-1">
                      <LogOut className="w-4 h-4" /> Log out
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setUserDropdownOpen(false)} className="px-4 py-2 text-sm text-[#1F2937] hover:bg-gray-50 font-semibold">Log in</Link>
                    <Link to="/register" onClick={() => setUserDropdownOpen(false)} className="px-4 py-2 text-sm text-[#6B7280] hover:bg-gray-50">Sign up</Link>
                  </>
                )}
              </div>
            )}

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
          </div>
        )}
      </header>

      {/* Page Content */}
      <main className="pt-16">
        <Outlet />
      </main>

      {/* Floating AI Chatbot */}
      <AIChatbot />

      {/* Become Host Modal */}
      <BecomeHostModal 
        isOpen={isHostModalOpen} 
        onClose={() => setIsHostModalOpen(false)} 
      />
    </div>
  );
}
