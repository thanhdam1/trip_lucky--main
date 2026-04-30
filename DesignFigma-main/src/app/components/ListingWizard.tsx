import { useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router";
import {
  Upload, X, ChevronLeft, ChevronRight, Check,
  Home, Zap, ImagePlus, DollarSign, Star, Wifi, Waves, ChefHat,
  Wind, Car, Flame, TreePine, Tv, Coffee
} from "lucide-react";

const STEPS = [
  { label: "Basic Info", icon: Home },
  { label: "Amenities", icon: Zap },
  { label: "Photos", icon: ImagePlus },
  { label: "Pricing", icon: DollarSign },
];

const AMENITIES_LIST = [
  { id: "wifi", icon: Wifi, label: "WiFi" },
  { id: "pool", icon: Waves, label: "Pool" },
  { id: "kitchen", icon: ChefHat, label: "Kitchen" },
  { id: "ac", icon: Wind, label: "Air Conditioning" },
  { id: "parking", icon: Car, label: "Free Parking" },
  { id: "fireplace", icon: Flame, label: "Fireplace" },
  { id: "garden", icon: TreePine, label: "Garden" },
  { id: "tv", icon: Tv, label: "Smart TV" },
  { id: "coffee", icon: Coffee, label: "Coffee Maker" },
  { id: "hottub", icon: Star, label: "Hot Tub" },
];

interface UploadedImage {
  id: string;
  url: string;
  name: string;
}

function BasicInfoStep({ data, setData }: { data: Record<string, string>; setData: (d: Record<string, string>) => void }) {
  return (
    <div className="space-y-5">
      <div>
        <label className="block text-sm text-[#1F2937] mb-1.5" style={{ fontWeight: 600 }}>Property Title</label>
        <input
          type="text"
          value={data.title || ""}
          onChange={e => setData({ ...data, title: e.target.value })}
          placeholder="e.g. Stunning Bali Villa with Private Pool"
          className="w-full border border-[#E5E7EB] rounded-xl px-4 py-3 text-sm text-[#1F2937] outline-none focus:border-[#FF5A5F] focus:ring-2 focus:ring-[#FF5A5F]/20 transition-all bg-white"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-[#1F2937] mb-1.5" style={{ fontWeight: 600 }}>Property Type</label>
          <select
            value={data.type || ""}
            onChange={e => setData({ ...data, type: e.target.value })}
            className="w-full border border-[#E5E7EB] rounded-xl px-4 py-3 text-sm text-[#1F2937] outline-none focus:border-[#FF5A5F] bg-white"
          >
            <option value="">Select type...</option>
            <option>Villa</option>
            <option>Apartment</option>
            <option>House</option>
            <option>Bungalow</option>
            <option>Cottage</option>
            <option>Houseboat</option>
          </select>
        </div>
        <div>
          <label className="block text-sm text-[#1F2937] mb-1.5" style={{ fontWeight: 600 }}>Location</label>
          <input
            type="text"
            value={data.location || ""}
            onChange={e => setData({ ...data, location: e.target.value })}
            placeholder="City, Country"
            className="w-full border border-[#E5E7EB] rounded-xl px-4 py-3 text-sm text-[#1F2937] outline-none focus:border-[#FF5A5F] bg-white"
          />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        {[
          { key: "guests", label: "Max Guests" },
          { key: "bedrooms", label: "Bedrooms" },
          { key: "bathrooms", label: "Bathrooms" },
        ].map(({ key, label }) => (
          <div key={key}>
            <label className="block text-sm text-[#1F2937] mb-1.5" style={{ fontWeight: 600 }}>{label}</label>
            <input
              type="number"
              min={1}
              value={data[key] || ""}
              onChange={e => setData({ ...data, [key]: e.target.value })}
              className="w-full border border-[#E5E7EB] rounded-xl px-4 py-3 text-sm text-[#1F2937] outline-none focus:border-[#FF5A5F] bg-white"
            />
          </div>
        ))}
      </div>
      <div>
        <label className="block text-sm text-[#1F2937] mb-1.5" style={{ fontWeight: 600 }}>Description</label>
        <textarea
          value={data.description || ""}
          onChange={e => setData({ ...data, description: e.target.value })}
          rows={4}
          placeholder="Describe your property, what makes it unique, nearby attractions..."
          className="w-full border border-[#E5E7EB] rounded-xl px-4 py-3 text-sm text-[#1F2937] outline-none focus:border-[#FF5A5F] resize-none bg-white"
        />
      </div>
    </div>
  );
}

function AmenitiesStep({ selected, setSelected }: { selected: string[]; setSelected: (s: string[]) => void }) {
  const toggle = (id: string) => {
    setSelected(selected.includes(id) ? selected.filter(a => a !== id) : [...selected, id]);
  };

  return (
    <div>
      <p className="text-[#6B7280] text-sm mb-5">Select all amenities that your property offers.</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {AMENITIES_LIST.map(({ id, icon: Icon, label }) => {
          const active = selected.includes(id);
          return (
            <button
              key={id}
              onClick={() => toggle(id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all text-left
                ${active
                  ? "border-[#FF5A5F] bg-[#FF5A5F]/5 text-[#FF5A5F]"
                  : "border-[#E5E7EB] text-[#6B7280] hover:border-[#FF5A5F]/50 hover:text-[#1F2937]"
                }`}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm" style={{ fontWeight: active ? 600 : 400 }}>{label}</span>
              {active && <Check className="w-4 h-4 ml-auto flex-shrink-0" />}
            </button>
          );
        })}
      </div>
      <p className="text-sm text-[#6B7280] mt-4">{selected.length} amenities selected</p>
    </div>
  );
}

function PhotosStep({
  images, setImages
}: {
  images: UploadedImage[];
  setImages: (imgs: UploadedImage[]) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFiles = useCallback((files: FileList) => {
    const newImgs: UploadedImage[] = [];
    Array.from(files).forEach(file => {
      if (!file.type.startsWith("image/")) return;
      const url = URL.createObjectURL(file);
      newImgs.push({ id: `${Date.now()}-${file.name}`, url, name: file.name });
    });
    setImages([...images, ...newImgs]);
  }, [images, setImages]);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    processFiles(e.dataTransfer.files);
  };

  const handleRemove = (id: string) => {
    setImages(images.filter(img => img.id !== id));
  };

  // Demo images for visual preview
  const demoImages = [
    { id: "demo1", url: "https://images.unsplash.com/photo-1728049006562-236e5b0dddea?w=400", name: "villa-pool.jpg" },
    { id: "demo2", url: "https://images.unsplash.com/photo-1776482128010-a3626efb82f7?w=400", name: "bedroom.jpg" },
    { id: "demo3", url: "https://images.unsplash.com/photo-1669046222569-a7672da06e12?w=400", name: "kitchen.jpg" },
  ];

  const allImages = [...(images.length > 0 ? images : demoImages)];

  return (
    <div className="space-y-5">
      {/* Upload Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl flex flex-col items-center justify-center gap-3 cursor-pointer transition-all py-12
          ${dragging ? "border-[#FF5A5F] bg-[#FF5A5F]/5" : "border-[#E5E7EB] bg-[#F9FAFB] hover:border-[#FF5A5F]/50 hover:bg-[#FF5A5F]/3"}`}
      >
        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-colors
          ${dragging ? "bg-[#FF5A5F] text-white" : "bg-[#F3F4F6] text-[#6B7280]"}`}>
          <Upload className="w-7 h-7" />
        </div>
        <div className="text-center">
          <p className="text-[#1F2937]" style={{ fontWeight: 600 }}>
            {dragging ? "Drop files here" : "Drag & drop photos here"}
          </p>
          <p className="text-sm text-[#6B7280] mt-1">or click to browse — JPG, PNG, WEBP supported</p>
        </div>
        <span className="px-4 py-2 bg-white border border-[#E5E7EB] rounded-xl text-sm text-[#1F2937] hover:shadow-sm transition-shadow" style={{ fontWeight: 500 }}>
          Choose Files
        </span>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => e.target.files && processFiles(e.target.files)}
      />

      <div className="flex items-center justify-between">
        <p className="text-sm text-[#1F2937]" style={{ fontWeight: 600 }}>Uploaded Photos ({allImages.length})</p>
        <p className="text-xs text-[#6B7280]">First photo will be the cover</p>
      </div>

      {/* Image Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {allImages.map((img, i) => (
          <div key={img.id} className="relative group rounded-xl overflow-hidden aspect-square bg-[#F3F4F6]">
            <img
              src={img.url}
              alt={img.name}
              className="w-full h-full object-cover"
            />
            {i === 0 && (
              <div className="absolute top-2 left-2 bg-[#FF5A5F] text-white text-xs px-2 py-0.5 rounded-full" style={{ fontWeight: 600 }}>
                Cover
              </div>
            )}
            <button
              onClick={(e) => { e.stopPropagation(); handleRemove(img.id); }}
              className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/80"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}

        {/* Add more placeholder */}
        <button
          onClick={() => inputRef.current?.click()}
          className="aspect-square rounded-xl border-2 border-dashed border-[#E5E7EB] flex flex-col items-center justify-center gap-2 hover:border-[#FF5A5F]/50 transition-colors text-[#6B7280] hover:text-[#FF5A5F]"
        >
          <ImagePlus className="w-6 h-6" />
          <span className="text-xs" style={{ fontWeight: 500 }}>Add more</span>
        </button>
      </div>

      <div className="bg-[#EFF6FF] rounded-xl p-4 text-sm text-[#0284C7]">
        💡 <span style={{ fontWeight: 600 }}>Tip:</span> Properties with 7+ photos get 40% more bookings. Show your best angles!
      </div>
    </div>
  );
}

function PricingStep({ data, setData }: { data: Record<string, string>; setData: (d: Record<string, string>) => void }) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-[#1F2937] mb-1.5" style={{ fontWeight: 600 }}>Base Nightly Price (USD)</label>
          <div className="flex items-center border border-[#E5E7EB] rounded-xl overflow-hidden focus-within:border-[#FF5A5F] bg-white">
            <span className="pl-4 text-[#6B7280]">$</span>
            <input
              type="number"
              min={1}
              value={data.basePrice || ""}
              onChange={e => setData({ ...data, basePrice: e.target.value })}
              placeholder="250"
              className="flex-1 px-2 py-3 text-sm text-[#1F2937] outline-none bg-transparent"
            />
            <span className="pr-4 text-xs text-[#6B7280]">/ night</span>
          </div>
        </div>
        <div>
          <label className="block text-sm text-[#1F2937] mb-1.5" style={{ fontWeight: 600 }}>Weekend Price (USD)</label>
          <div className="flex items-center border border-[#E5E7EB] rounded-xl overflow-hidden focus-within:border-[#FF5A5F] bg-white">
            <span className="pl-4 text-[#6B7280]">$</span>
            <input
              type="number"
              min={1}
              value={data.weekendPrice || ""}
              onChange={e => setData({ ...data, weekendPrice: e.target.value })}
              placeholder="320"
              className="flex-1 px-2 py-3 text-sm text-[#1F2937] outline-none bg-transparent"
            />
            <span className="pr-4 text-xs text-[#6B7280]">/ night</span>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-[#1F2937] mb-1.5" style={{ fontWeight: 600 }}>Minimum Stay (nights)</label>
          <input
            type="number"
            min={1}
            value={data.minStay || ""}
            onChange={e => setData({ ...data, minStay: e.target.value })}
            placeholder="2"
            className="w-full border border-[#E5E7EB] rounded-xl px-4 py-3 text-sm text-[#1F2937] outline-none focus:border-[#FF5A5F] bg-white"
          />
        </div>
        <div>
          <label className="block text-sm text-[#1F2937] mb-1.5" style={{ fontWeight: 600 }}>Cleaning Fee (USD)</label>
          <div className="flex items-center border border-[#E5E7EB] rounded-xl overflow-hidden focus-within:border-[#FF5A5F] bg-white">
            <span className="pl-4 text-[#6B7280]">$</span>
            <input
              type="number"
              min={0}
              value={data.cleaningFee || ""}
              onChange={e => setData({ ...data, cleaningFee: e.target.value })}
              placeholder="50"
              className="flex-1 px-2 py-3 text-sm text-[#1F2937] outline-none bg-transparent"
            />
          </div>
        </div>
      </div>
      <div>
        <label className="block text-sm text-[#1F2937] mb-1.5" style={{ fontWeight: 600 }}>Cancellation Policy</label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {["Flexible", "Moderate", "Strict"].map(policy => (
            <button
              key={policy}
              onClick={() => setData({ ...data, cancellation: policy })}
              className={`px-4 py-3 rounded-xl border text-sm transition-all
                ${data.cancellation === policy
                  ? "border-[#FF5A5F] bg-[#FF5A5F]/5 text-[#FF5A5F]"
                  : "border-[#E5E7EB] text-[#6B7280] hover:border-[#FF5A5F]/50"
                }`}
              style={{ fontWeight: data.cancellation === policy ? 600 : 400 }}
            >
              {policy}
            </button>
          ))}
        </div>
      </div>
      {data.basePrice && (
        <div className="bg-[#F0FDF4] border border-green-200 rounded-xl p-4">
          <p className="text-sm text-green-800" style={{ fontWeight: 600 }}>💰 Estimated Monthly Earnings</p>
          <p className="text-2xl text-green-700 mt-1" style={{ fontWeight: 800 }}>
            ${(parseFloat(data.basePrice || "0") * 22).toLocaleString()}
          </p>
          <p className="text-xs text-green-600 mt-0.5">Based on 22 available nights/month at your base rate</p>
        </div>
      )}
    </div>
  );
}

export function ListingWizard() {
  const navigate = useNavigate();
  const [step, setStep] = useState(2); // Start on Photos step as per prompt
  const [basicData, setBasicData] = useState<Record<string, string>>({});
  const [amenities, setAmenities] = useState<string[]>([]);
  const [photos, setPhotos] = useState<UploadedImage[]>([]);
  const [pricingData, setPricingData] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleNext = () => {
    if (step < STEPS.length - 1) setStep(s => s + 1);
    else setSubmitted(true);
  };

  const handleBack = () => {
    if (step > 0) setStep(s => s - 1);
    else navigate("/host/dashboard");
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl shadow-xl p-10 text-center max-w-md w-full">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-5">
            <Check className="w-10 h-10 text-green-500" />
          </div>
          <h2 className="text-[#1F2937] text-2xl" style={{ fontWeight: 800 }}>Listing Created! 🎉</h2>
          <p className="text-[#6B7280] mt-2">Your property has been submitted for review. It'll be live within 24 hours.</p>
          <button
            onClick={() => navigate("/host/dashboard")}
            className="mt-6 w-full bg-gradient-to-r from-[#FF5A5F] to-[#FF385C] text-white py-3 rounded-xl"
            style={{ fontWeight: 700 }}
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col">
      {/* Progress Header */}
      <div className="bg-white border-b border-[#E5E7EB] px-4 sm:px-8 py-5 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[#1F2937]" style={{ fontWeight: 700 }}>List Your Property</h2>
            <span className="text-sm text-[#6B7280]">Step {step + 1} of {STEPS.length}</span>
          </div>

          {/* Progress Bar */}
          <div className="relative">
            <div className="h-1.5 bg-[#F3F4F6] rounded-full">
              <div
                className="h-full bg-gradient-to-r from-[#FF5A5F] to-[#FF385C] rounded-full transition-all duration-500"
                style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
              />
            </div>

            {/* Step indicators */}
            <div className="flex justify-between mt-3">
              {STEPS.map((s, i) => {
                const isActive = i === step;
                const isDone = i < step;
                return (
                  <div key={s.label} className="flex flex-col items-center gap-1">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition-all
                        ${isDone ? "bg-[#FF5A5F] text-white" : isActive ? "bg-[#FF5A5F] text-white ring-4 ring-[#FF5A5F]/20" : "bg-[#F3F4F6] text-[#9CA3AF]"}`}
                      style={{ fontWeight: 700 }}
                    >
                      {isDone ? <Check className="w-4 h-4" /> : <s.icon className="w-4 h-4" />}
                    </div>
                    <span className={`text-xs hidden sm:block ${isActive ? "text-[#FF5A5F]" : "text-[#9CA3AF]"}`} style={{ fontWeight: isActive ? 600 : 400 }}>
                      {s.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Step Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 sm:px-8 py-8">
          <div className="bg-white rounded-2xl shadow-sm border border-[#E5E7EB] p-6 sm:p-8">
            <h3 className="text-[#1F2937] mb-6" style={{ fontWeight: 700, fontSize: "1.25rem" }}>
              {step === 0 && "Tell us about your place"}
              {step === 1 && "What amenities do you offer?"}
              {step === 2 && "Add photos of your property"}
              {step === 3 && "Set your pricing"}
            </h3>

            {step === 0 && <BasicInfoStep data={basicData} setData={setBasicData} />}
            {step === 1 && <AmenitiesStep selected={amenities} setSelected={setAmenities} />}
            {step === 2 && <PhotosStep images={photos} setImages={setPhotos} />}
            {step === 3 && <PricingStep data={pricingData} setData={setPricingData} />}
          </div>
        </div>
      </div>

      {/* Sticky Bottom Bar */}
      <div className="sticky bottom-0 bg-white border-t border-[#E5E7EB] px-4 sm:px-8 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 px-5 py-2.5 border border-[#E5E7EB] rounded-xl text-sm text-[#1F2937] hover:bg-[#F9FAFB] transition-colors"
            style={{ fontWeight: 500 }}
          >
            <ChevronLeft className="w-4 h-4" />
            {step === 0 ? "Cancel" : "Back"}
          </button>

          <div className="flex items-center gap-2">
            {step < STEPS.length - 1 ? (
              <button
                onClick={handleNext}
                className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-[#FF5A5F] to-[#FF385C] text-white rounded-xl text-sm hover:shadow-md transition-all"
                style={{ fontWeight: 700 }}
              >
                Next Step
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-[#10B981] to-[#059669] text-white rounded-xl text-sm hover:shadow-md transition-all"
                style={{ fontWeight: 700 }}
              >
                <Check className="w-4 h-4" />
                Publish Listing
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
