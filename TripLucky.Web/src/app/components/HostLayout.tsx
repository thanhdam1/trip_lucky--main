import { Outlet, Link, useLocation, useNavigate } from "react-router";
import {
  LayoutDashboard, Home, Calendar, Inbox, BarChart3,
  Globe, PlusCircle, LogOut, ChevronRight
} from "lucide-react";
import { useState } from "react";

const navItems = [
  { icon: LayoutDashboard, label: "Overview", path: "/host/dashboard" },
  { icon: Home, label: "Listings", path: "/host/listings" },
  { icon: Calendar, label: "Calendar", path: "/host/calendar" },
  { icon: Inbox, label: "Inbox", path: "/host/inbox" },
  { icon: BarChart3, label: "Analytics", path: "/host/analytics" },
];

export function HostLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-[#E5E7EB] flex flex-col transition-transform duration-300
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}
      >
        {/* Logo */}
        <div className="px-6 py-5 border-b border-[#E5E7EB]">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FF5A5F] to-[#FF385C] flex items-center justify-center">
              <Globe className="w-4 h-4 text-white" />
            </div>
            <span className="text-[#1F2937]" style={{ fontWeight: 700, fontSize: "1.1rem" }}>
              Local<span className="text-[#FF5A5F]">Vibe</span>
              <span className="ml-1 text-xs text-[#6B7280]" style={{ fontWeight: 400 }}>Host</span>
            </span>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
          {navItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm
                  ${active
                    ? "bg-[#FF5A5F]/10 text-[#FF5A5F]"
                    : "text-[#6B7280] hover:bg-[#F9FAFB] hover:text-[#1F2937]"
                  }`}
                style={{ fontWeight: active ? 600 : 500 }}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                {item.label}
                {active && <ChevronRight className="w-4 h-4 ml-auto" />}
              </Link>
            );
          })}

          <div className="mt-4 border-t border-[#E5E7EB] pt-4">
            <Link
              to="/host/listings/new"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-[#FF5A5F] text-white text-sm hover:bg-[#FF385C] transition-colors"
              style={{ fontWeight: 600 }}
            >
              <PlusCircle className="w-5 h-5 flex-shrink-0" />
              New Listing
            </Link>
          </div>
        </nav>

        {/* Bottom */}
        <div className="px-3 py-4 border-t border-[#E5E7EB]">
          <div className="flex items-center gap-3 px-3 py-2.5">
            <img
              src="https://i.pravatar.cc/150?img=47"
              alt="Host"
              className="w-8 h-8 rounded-full object-cover"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm text-[#1F2937] truncate" style={{ fontWeight: 600 }}>Wayan Dewi</p>
              <p className="text-xs text-[#6B7280] truncate">Superhost</p>
            </div>
          </div>
          <button
            onClick={() => navigate("/")}
            className="mt-2 flex items-center gap-3 px-3 py-2 rounded-xl text-[#6B7280] hover:text-[#1F2937] hover:bg-[#F9FAFB] transition-all w-full text-sm"
            style={{ fontWeight: 500 }}
          >
            <LogOut className="w-4 h-4" />
            Back to Guest View
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile header */}
      <div className="fixed top-0 left-0 right-0 h-14 bg-white border-b border-[#E5E7EB] z-30 lg:hidden flex items-center px-4 gap-3">
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-2 text-[#1F2937] rounded-lg hover:bg-[#F9FAFB]"
        >
          <LayoutDashboard className="w-5 h-5" />
        </button>
        <span className="text-[#1F2937]" style={{ fontWeight: 700 }}>
          Local<span className="text-[#FF5A5F]">Vibe</span> Host
        </span>
      </div>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 min-h-screen pt-14 lg:pt-0">
        <Outlet />
      </main>
    </div>
  );
}
