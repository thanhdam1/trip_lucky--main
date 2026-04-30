import { DollarSign, TrendingUp, Star, MessageCircle, Eye, MoreHorizontal } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell
} from "recharts";
import { upcomingBookings, monthlyRevenue } from "../data/mockData";

function MetricCard({
  icon: Icon,
  label,
  value,
  change,
  color,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  change: string;
  color: string;
}) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-[#E5E7EB] p-5 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center`} style={{ background: color + "20" }}>
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
        <span className="text-xs px-2 py-1 rounded-full bg-green-50 text-green-600" style={{ fontWeight: 600 }}>
          {change}
        </span>
      </div>
      <p className="text-2xl text-[#1F2937] mt-2" style={{ fontWeight: 800 }}>{value}</p>
      <p className="text-sm text-[#6B7280] mt-0.5">{label}</p>
    </div>
  );
}

const STATUS_STYLES: Record<string, string> = {
  Paid: "bg-green-100 text-green-700",
  Pending: "bg-yellow-100 text-yellow-700",
  Cancelled: "bg-red-100 text-red-700",
};

const CHART_COLORS = ["#FFD580", "#FFD580", "#FFD580", "#FFD580", "#FFD580", "#FF5A5F"];

export function HostDashboard() {
  return (
    <div className="min-h-screen bg-[#F9FAFB] p-5 sm:p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-[#1F2937]" style={{ fontWeight: 800, fontSize: "1.5rem" }}>
            Welcome back, Wayan! 👋
          </h1>
          <p className="text-[#6B7280] text-sm mt-1">Here's what's happening with your properties</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline text-xs text-[#6B7280] bg-white border border-[#E5E7EB] px-3 py-1.5 rounded-full">
            April 2026
          </span>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-8">
        <MetricCard
          icon={DollarSign}
          label="Total Earnings (Apr)"
          value="$12,450"
          change="+27%"
          color="#FF5A5F"
        />
        <MetricCard
          icon={TrendingUp}
          label="Bookings this month"
          value="18"
          change="+12%"
          color="#0284C7"
        />
        <MetricCard
          icon={Star}
          label="Overall Rating"
          value="4.89"
          change="+0.04"
          color="#F59E0B"
        />
      </div>

      {/* Chart + Quick Stats Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
        {/* Revenue Chart */}
        <div className="xl:col-span-2 bg-white rounded-2xl shadow-sm border border-[#E5E7EB] p-5">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-[#1F2937]" style={{ fontWeight: 700 }}>Monthly Revenue</h3>
              <p className="text-sm text-[#6B7280] mt-0.5">Last 6 months</p>
            </div>
            <span className="text-sm text-[#FF5A5F]" style={{ fontWeight: 700 }}>$12,450 this month</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyRevenue} barSize={36}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: "#6B7280", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fill: "#6B7280", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(value: number) => [`$${value.toLocaleString()}`, "Revenue"]}
                contentStyle={{ border: "none", borderRadius: 12, boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }}
                labelStyle={{ fontWeight: 600, color: "#1F2937" }}
              />
              <Bar dataKey="revenue" radius={[8, 8, 0, 0]}>
                {monthlyRevenue.map((_, index) => (
                  <Cell key={index} fill={CHART_COLORS[index] || "#FFD580"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Quick stats */}
        <div className="bg-white rounded-2xl shadow-sm border border-[#E5E7EB] p-5">
          <h3 className="text-[#1F2937] mb-4" style={{ fontWeight: 700 }}>Property Overview</h3>
          <div className="space-y-4">
            {[
              { label: "Active Listings", value: "3", icon: "🏡" },
              { label: "Total Reviews", value: "653", icon: "⭐" },
              { label: "Response Rate", value: "99%", icon: "💬" },
              { label: "Occupancy Rate", value: "78%", icon: "📊" },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between py-2 border-b border-[#F3F4F6] last:border-0">
                <div className="flex items-center gap-2">
                  <span>{item.icon}</span>
                  <span className="text-sm text-[#6B7280]">{item.label}</span>
                </div>
                <span className="text-sm text-[#1F2937]" style={{ fontWeight: 700 }}>{item.value}</span>
              </div>
            ))}
          </div>

          <div className="mt-5 bg-gradient-to-br from-[#FF5A5F]/10 to-[#FF385C]/5 rounded-xl p-4">
            <p className="text-sm text-[#FF5A5F]" style={{ fontWeight: 600 }}>🔥 Peak season approaching</p>
            <p className="text-xs text-[#6B7280] mt-1">Update your prices for May-June to maximize earnings.</p>
            <button className="mt-2 text-xs text-[#FF5A5F] underline" style={{ fontWeight: 600 }}>Manage Pricing →</button>
          </div>
        </div>
      </div>

      {/* Upcoming Bookings Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-[#E5E7EB] overflow-hidden">
        <div className="p-5 flex items-center justify-between border-b border-[#E5E7EB]">
          <div>
            <h3 className="text-[#1F2937]" style={{ fontWeight: 700 }}>Upcoming Bookings</h3>
            <p className="text-sm text-[#6B7280] mt-0.5">{upcomingBookings.length} bookings scheduled</p>
          </div>
          <button className="text-sm text-[#FF5A5F] hover:underline" style={{ fontWeight: 500 }}>View all</button>
        </div>

        {/* Desktop Table */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[#F9FAFB]">
                {["Guest", "Booking ID", "Check-in", "Check-out", "Nights", "Amount", "Status", "Action"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs text-[#6B7280] uppercase tracking-wide" style={{ fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {upcomingBookings.map((booking) => (
                <tr key={booking.id} className="hover:bg-[#F9FAFB] transition-colors">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <img src={booking.avatar} alt={booking.guest} className="w-8 h-8 rounded-full object-cover" />
                      <span className="text-sm text-[#1F2937]" style={{ fontWeight: 500 }}>{booking.guest}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="text-xs text-[#6B7280] font-mono">{booking.id}</span>
                  </td>
                  <td className="px-4 py-3.5 text-sm text-[#6B7280]">{booking.checkIn}</td>
                  <td className="px-4 py-3.5 text-sm text-[#6B7280]">{booking.checkOut}</td>
                  <td className="px-4 py-3.5 text-sm text-[#1F2937]" style={{ fontWeight: 500 }}>{booking.nights}n</td>
                  <td className="px-4 py-3.5 text-sm text-[#1F2937]" style={{ fontWeight: 600 }}>{booking.amount}</td>
                  <td className="px-4 py-3.5">
                    <span className={`text-xs px-2.5 py-1 rounded-full ${STATUS_STYLES[booking.status] || STATUS_STYLES["Pending"]}`} style={{ fontWeight: 600 }}>
                      {booking.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <button className="flex items-center gap-1 text-xs text-[#0284C7] border border-[#0284C7]/30 px-3 py-1.5 rounded-lg hover:bg-[#0284C7]/5 transition-colors" style={{ fontWeight: 500 }}>
                      <MessageCircle className="w-3.5 h-3.5" />
                      Message
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="sm:hidden divide-y divide-[#F3F4F6]">
          {upcomingBookings.map((booking) => (
            <div key={booking.id} className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <img src={booking.avatar} alt={booking.guest} className="w-8 h-8 rounded-full object-cover" />
                  <div>
                    <p className="text-sm text-[#1F2937]" style={{ fontWeight: 600 }}>{booking.guest}</p>
                    <p className="text-xs text-[#6B7280]">{booking.id}</p>
                  </div>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full ${STATUS_STYLES[booking.status]}`} style={{ fontWeight: 600 }}>
                  {booking.status}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#6B7280]">{booking.checkIn} → {booking.checkOut}</span>
                <span className="text-[#1F2937]" style={{ fontWeight: 700 }}>{booking.amount}</span>
              </div>
              <button className="mt-3 flex items-center gap-1 text-xs text-[#0284C7]" style={{ fontWeight: 500 }}>
                <MessageCircle className="w-3.5 h-3.5" />
                Message Guest
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
