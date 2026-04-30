import { useState } from "react";
import { ChevronLeft, ChevronRight, Save, X, Lock, DollarSign } from "lucide-react";

type DayStatus = "available" | "booked" | "blocked";

interface DayData {
  status: DayStatus;
  price: number;
}

const DEFAULT_PRICE = 250;

function generateInitialDays(): Record<number, DayData> {
  const days: Record<number, DayData> = {};
  const bookedDays = [3, 4, 5, 12, 13, 14, 15, 22, 23];
  const blockedDays = [1, 8, 29, 30];

  for (let d = 1; d <= 31; d++) {
    let status: DayStatus = "available";
    let price = DEFAULT_PRICE;

    if (bookedDays.includes(d)) status = "booked";
    else if (blockedDays.includes(d)) status = "blocked";

    // Weekend pricing
    if (status === "available") {
      const date = new Date(2026, 4, d); // May 2026
      const dayOfWeek = date.getDay();
      if (dayOfWeek === 0 || dayOfWeek === 6) price = 320;
    }

    days[d] = { status, price };
  }
  return days;
}

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"];
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function HostCalendar() {
  const [year, setYear] = useState(2026);
  const [month, setMonth] = useState(4); // May (0-indexed)
  const [days, setDays] = useState<Record<number, DayData>>(generateInitialDays());
  const [selectedDays, setSelectedDays] = useState<number[]>([]);
  const [panelMode, setPanelMode] = useState<"block" | "price" | null>(null);
  const [customPrice, setCustomPrice] = useState(DEFAULT_PRICE.toString());
  const [saved, setSaved] = useState(false);

  // Get calendar layout
  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => {
    if (month === 0) { setYear(y => y - 1); setMonth(11); }
    else setMonth(m => m - 1);
    setSelectedDays([]);
  };
  const nextMonth = () => {
    if (month === 11) { setYear(y => y + 1); setMonth(0); }
    else setMonth(m => m + 1);
    setSelectedDays([]);
  };

  const toggleDay = (day: number) => {
    if (days[day]?.status === "booked") return;
    setSelectedDays(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const handleBlock = () => {
    setDays(prev => {
      const next = { ...prev };
      selectedDays.forEach(d => {
        if (next[d]?.status !== "booked") {
          next[d] = { ...next[d], status: next[d]?.status === "blocked" ? "available" : "blocked" };
        }
      });
      return next;
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    setSelectedDays([]);
    setPanelMode(null);
  };

  const handleSavePrice = () => {
    const price = parseFloat(customPrice);
    if (isNaN(price) || price <= 0) return;
    setDays(prev => {
      const next = { ...prev };
      selectedDays.forEach(d => {
        next[d] = { ...next[d], price };
      });
      return next;
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    setSelectedDays([]);
    setPanelMode(null);
  };

  const getDayStyle = (day: number, isSelected: boolean) => {
    const data = days[day];
    if (!data) return "bg-white text-[#9CA3AF]";
    if (isSelected) return "bg-[#FF5A5F] text-white ring-2 ring-[#FF5A5F] ring-offset-1";
    if (data.status === "booked") return "bg-red-100 text-red-700 cursor-not-allowed";
    if (data.status === "blocked") return "bg-[#F3F4F6] text-[#9CA3AF]";
    return "bg-green-50 text-[#1F2937] hover:bg-green-100 cursor-pointer";
  };

  const legendItems = [
    { color: "bg-green-100", label: "Available" },
    { color: "bg-red-100", label: "Booked" },
    { color: "bg-[#F3F4F6]", label: "Blocked" },
    { color: "bg-[#FF5A5F]", label: "Selected" },
  ];

  return (
    <div className="min-h-screen bg-[#F9FAFB] p-5 sm:p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-[#1F2937]" style={{ fontWeight: 800, fontSize: "1.5rem" }}>
            Calendar & Pricing
          </h1>
          <p className="text-[#6B7280] text-sm mt-1">Manage your availability and nightly rates</p>
        </div>
        {saved && (
          <div className="bg-green-100 text-green-700 px-4 py-2 rounded-xl text-sm flex items-center gap-2" style={{ fontWeight: 600 }}>
            ✓ Changes saved!
          </div>
        )}
      </div>

      <div className="flex flex-col xl:flex-row gap-6">
        {/* Calendar */}
        <div className="flex-1 bg-white rounded-2xl shadow-sm border border-[#E5E7EB] overflow-hidden">
          {/* Calendar Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5E7EB]">
            <button
              onClick={prevMonth}
              className="w-9 h-9 rounded-full border border-[#E5E7EB] flex items-center justify-center hover:bg-[#F9FAFB] transition-colors"
            >
              <ChevronLeft className="w-4 h-4 text-[#6B7280]" />
            </button>
            <h2 className="text-[#1F2937]" style={{ fontWeight: 700 }}>
              {MONTH_NAMES[month]} {year}
            </h2>
            <button
              onClick={nextMonth}
              className="w-9 h-9 rounded-full border border-[#E5E7EB] flex items-center justify-center hover:bg-[#F9FAFB] transition-colors"
            >
              <ChevronRight className="w-4 h-4 text-[#6B7280]" />
            </button>
          </div>

          {/* Legend */}
          <div className="flex items-center gap-4 px-5 py-3 border-b border-[#E5E7EB] flex-wrap">
            {legendItems.map(item => (
              <div key={item.label} className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-sm ${item.color}`} />
                <span className="text-xs text-[#6B7280]">{item.label}</span>
              </div>
            ))}
          </div>

          {/* Day Labels */}
          <div className="grid grid-cols-7 border-b border-[#E5E7EB]">
            {DAY_NAMES.map(day => (
              <div key={day} className="text-center py-2 text-xs text-[#6B7280] uppercase tracking-wide" style={{ fontWeight: 600 }}>
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7">
            {/* Empty cells for first week */}
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} className="border-b border-r border-[#F3F4F6] min-h-16" />
            ))}

            {/* Day cells */}
            {Array.from({ length: totalDays }, (_, i) => i + 1).map((day) => {
              const data = days[day];
              const isSelected = selectedDays.includes(day);
              const isBooked = data?.status === "booked";

              return (
                <div
                  key={day}
                  onClick={() => toggleDay(day)}
                  className={`border-b border-r border-[#F3F4F6] min-h-16 p-1.5 flex flex-col transition-all
                    ${isBooked ? "cursor-not-allowed" : "cursor-pointer"}
                    ${isSelected ? "ring-inset ring-2 ring-[#FF5A5F]" : ""}`}
                >
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm mx-auto
                    ${getDayStyle(day, isSelected)}`}
                    style={{ fontWeight: isSelected ? 700 : 500 }}
                  >
                    {day}
                  </div>
                  {data && (
                    <div className="mt-1 text-center">
                      {data.status === "booked" ? (
                        <span className="text-xs text-red-500" style={{ fontWeight: 600 }}>Booked</span>
                      ) : data.status === "blocked" ? (
                        <span className="text-xs text-[#9CA3AF]">Blocked</span>
                      ) : (
                        <span className="text-xs text-[#6B7280]">${data.price}</span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Side Panel */}
        <div className="xl:w-80 space-y-4">
          {/* Selected Dates */}
          <div className="bg-white rounded-2xl shadow-sm border border-[#E5E7EB] p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[#1F2937]" style={{ fontWeight: 700 }}>
                {selectedDays.length > 0
                  ? `${selectedDays.length} date${selectedDays.length > 1 ? "s" : ""} selected`
                  : "Select dates"}
              </h3>
              {selectedDays.length > 0 && (
                <button onClick={() => setSelectedDays([])} className="text-[#6B7280] hover:text-[#1F2937]">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {selectedDays.length === 0 ? (
              <p className="text-sm text-[#6B7280]">Click on available or blocked dates to select them and manage pricing or availability.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {selectedDays.sort((a, b) => a - b).map(d => (
                  <span key={d} className="text-xs px-2.5 py-1 bg-[#FF5A5F]/10 text-[#FF5A5F] rounded-full" style={{ fontWeight: 600 }}>
                    May {d}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="bg-white rounded-2xl shadow-sm border border-[#E5E7EB] p-5">
            <h3 className="text-[#1F2937] mb-4" style={{ fontWeight: 700 }}>Quick Actions</h3>

            {/* Block Dates Toggle */}
            <button
              onClick={() => setPanelMode(panelMode === "block" ? null : "block")}
              disabled={selectedDays.length === 0}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all mb-3 text-sm
                ${selectedDays.length === 0
                  ? "border-[#E5E7EB] text-[#9CA3AF] cursor-not-allowed"
                  : panelMode === "block"
                  ? "border-[#1F2937] bg-[#1F2937] text-white"
                  : "border-[#E5E7EB] text-[#1F2937] hover:border-[#1F2937]"
                }`}
              style={{ fontWeight: 600 }}
            >
              <Lock className="w-4 h-4" />
              Toggle Block / Unblock
            </button>

            {panelMode === "block" && selectedDays.length > 0 && (
              <div className="mb-3 bg-[#F9FAFB] rounded-xl p-3">
                <p className="text-sm text-[#6B7280]">
                  This will toggle the blocked status of {selectedDays.length} selected date(s).
                </p>
                <button
                  onClick={handleBlock}
                  className="mt-2 w-full bg-[#1F2937] text-white py-2 rounded-lg text-sm"
                  style={{ fontWeight: 600 }}
                >
                  Apply Changes
                </button>
              </div>
            )}

            {/* Custom Price */}
            <button
              onClick={() => setPanelMode(panelMode === "price" ? null : "price")}
              disabled={selectedDays.length === 0}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all text-sm
                ${selectedDays.length === 0
                  ? "border-[#E5E7EB] text-[#9CA3AF] cursor-not-allowed"
                  : panelMode === "price"
                  ? "border-[#FF5A5F] bg-[#FF5A5F] text-white"
                  : "border-[#E5E7EB] text-[#1F2937] hover:border-[#FF5A5F]"
                }`}
              style={{ fontWeight: 600 }}
            >
              <DollarSign className="w-4 h-4" />
              Set Custom Price
            </button>

            {panelMode === "price" && selectedDays.length > 0 && (
              <div className="mt-3 bg-[#F9FAFB] rounded-xl p-3 space-y-3">
                <div>
                  <label className="block text-xs text-[#6B7280] uppercase tracking-wide mb-1.5" style={{ fontWeight: 600 }}>
                    Nightly Price (USD)
                  </label>
                  <div className="flex items-center gap-2 bg-white border border-[#E5E7EB] rounded-lg px-3 py-2">
                    <span className="text-[#6B7280]">$</span>
                    <input
                      type="number"
                      value={customPrice}
                      onChange={(e) => setCustomPrice(e.target.value)}
                      min={1}
                      className="flex-1 outline-none text-sm text-[#1F2937]"
                      style={{ fontWeight: 600 }}
                    />
                    <span className="text-xs text-[#6B7280]">/ night</span>
                  </div>
                </div>
                <button
                  onClick={handleSavePrice}
                  className="w-full flex items-center justify-center gap-2 bg-[#FF5A5F] text-white py-2.5 rounded-lg text-sm"
                  style={{ fontWeight: 700 }}
                >
                  <Save className="w-4 h-4" />
                  Save Changes
                </button>
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="bg-gradient-to-br from-[#FF5A5F]/10 to-[#FF385C]/5 rounded-2xl border border-[#FF5A5F]/20 p-5">
            <h3 className="text-[#1F2937] mb-3" style={{ fontWeight: 700 }}>May Stats</h3>
            <div className="space-y-2">
              {[
                { label: "Available nights", value: "18", color: "text-green-600" },
                { label: "Booked nights", value: "9", color: "text-red-600" },
                { label: "Blocked nights", value: "4", color: "text-[#6B7280]" },
              ].map(stat => (
                <div key={stat.label} className="flex justify-between text-sm">
                  <span className="text-[#6B7280]">{stat.label}</span>
                  <span className={stat.color} style={{ fontWeight: 700 }}>{stat.value}</span>
                </div>
              ))}
              <div className="border-t border-[#FF5A5F]/20 pt-2 flex justify-between text-sm">
                <span className="text-[#1F2937]" style={{ fontWeight: 600 }}>Est. Revenue</span>
                <span className="text-[#FF5A5F]" style={{ fontWeight: 700 }}>$2,865</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
