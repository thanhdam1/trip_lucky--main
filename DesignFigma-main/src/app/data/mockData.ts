export const HERO_IMAGE = "https://images.unsplash.com/photo-1757548710287-ca8206e1c32e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1920";

export const IMAGES = {
  baliVilla: "https://images.unsplash.com/photo-1728049006562-236e5b0dddea?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=900",
  dalat: "https://images.unsplash.com/photo-1715227888971-a69034dbfc8e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=900",
  beachHouse: "https://images.unsplash.com/photo-1765124540398-d717b5b06f23?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=900",
  livingRoom: "https://images.unsplash.com/photo-1658893136904-63914a6b372c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=900",
  infinityPool: "https://images.unsplash.com/photo-1762254884458-4fb7ebb4b687?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=900",
  bedroom: "https://images.unsplash.com/photo-1776482128010-a3626efb82f7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=900",
  kitchen: "https://images.unsplash.com/photo-1669046222569-a7672da06e12?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=900",
  hoiAn: "https://images.unsplash.com/photo-1776236075319-bba42d022726?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=900",
  haLong: "https://images.unsplash.com/photo-1605645854141-9f81b7f47fbc?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=900",
  bathroom: "https://images.unsplash.com/photo-1777180249046-abf7d640e0d9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=900",
};

export interface Property {
  id: string;
  title: string;
  location: string;
  rating: number;
  reviewCount: number;
  pricePerNight: number;
  currency: string;
  images: string[];
  type: string;
  isSuperhost?: boolean;
  amenities: string[];
  description: string;
  hostName: string;
  hostAvatar: string;
  hostJoined: string;
  maxGuests: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
}

export const properties: Property[] = [
  {
    id: "1",
    title: "Luxury Bali Villa with Private Infinity Pool",
    location: "Ubud, Bali, Indonesia",
    rating: 4.97,
    reviewCount: 248,
    pricePerNight: 250,
    currency: "USD",
    images: [IMAGES.baliVilla, IMAGES.infinityPool, IMAGES.bedroom, IMAGES.livingRoom, IMAGES.kitchen],
    type: "Entire villa",
    isSuperhost: true,
    amenities: ["Pool", "WiFi", "Kitchen", "Air conditioning", "Washer", "Parking", "Hot tub", "BBQ grill"],
    description: "Escape to this stunning private villa nestled among Ubud's lush rice terraces. Featuring a breathtaking infinity pool that seems to merge with the jungle canopy, this retreat offers an unparalleled blend of luxury and nature. Wake up to the sounds of tropical birds and enjoy a private chef breakfast on your spacious outdoor deck.",
    hostName: "Wayan Dewi",
    hostAvatar: "https://i.pravatar.cc/150?img=47",
    hostJoined: "2018",
    maxGuests: 8,
    bedrooms: 4,
    beds: 5,
    bathrooms: 4,
  },
  {
    id: "2",
    title: "Charming Da Lat Flower House in the Mist",
    location: "Da Lat, Lâm Đồng, Vietnam",
    rating: 4.89,
    reviewCount: 132,
    pricePerNight: 85,
    currency: "USD",
    images: [IMAGES.dalat, IMAGES.bedroom, IMAGES.kitchen, IMAGES.livingRoom, IMAGES.bathroom],
    type: "Entire house",
    isSuperhost: false,
    amenities: ["WiFi", "Kitchen", "Fireplace", "Garden", "Mountain view", "Parking"],
    description: "A charming traditional Vietnamese house surrounded by pine forests and flower gardens in the cool highlands of Da Lat. This cozy retreat sits 1,500m above sea level, offering misty mornings and comfortable evenings by the fireplace. Perfect for couples seeking a romantic mountain escape.",
    hostName: "Nguyễn Lan Anh",
    hostAvatar: "https://i.pravatar.cc/150?img=25",
    hostJoined: "2020",
    maxGuests: 4,
    bedrooms: 2,
    beds: 3,
    bathrooms: 2,
  },
  {
    id: "3",
    title: "Beachfront Paradise Resort Suite",
    location: "Phú Quốc, Kiên Giang, Vietnam",
    rating: 4.95,
    reviewCount: 317,
    pricePerNight: 320,
    currency: "USD",
    images: [IMAGES.beachHouse, IMAGES.infinityPool, IMAGES.bedroom, IMAGES.bathroom, IMAGES.livingRoom],
    type: "Entire place",
    isSuperhost: true,
    amenities: ["Beach access", "Pool", "WiFi", "Kitchen", "Air conditioning", "Snorkeling gear", "Kayak"],
    description: "Step directly onto one of Vietnam's most pristine white-sand beaches from your private suite. This luxurious beachfront property features floor-to-ceiling windows with panoramic ocean views, a private pool, and direct beach access. Enjoy stunning sunsets over the Gulf of Thailand every evening.",
    hostName: "Phạm Minh Hải",
    hostAvatar: "https://i.pravatar.cc/150?img=12",
    hostJoined: "2019",
    maxGuests: 6,
    bedrooms: 3,
    beds: 4,
    bathrooms: 3,
  },
  {
    id: "4",
    title: "Hội An Ancient Town Boutique Apartment",
    location: "Hội An, Quảng Nam, Vietnam",
    rating: 4.82,
    reviewCount: 95,
    pricePerNight: 95,
    currency: "USD",
    images: [IMAGES.hoiAn, IMAGES.livingRoom, IMAGES.bedroom, IMAGES.kitchen, IMAGES.bathroom],
    type: "Entire apartment",
    isSuperhost: false,
    amenities: ["WiFi", "Kitchen", "Bicycle rental", "City view", "Air conditioning", "Laundry"],
    description: "Immerse yourself in the UNESCO heritage atmosphere of Hội An from this beautifully restored boutique apartment. Located just minutes from the ancient town lantern streets and riverside markets. Features traditional Vietnamese décor with modern comforts.",
    hostName: "Trần Thu Hà",
    hostAvatar: "https://i.pravatar.cc/150?img=35",
    hostJoined: "2021",
    maxGuests: 3,
    bedrooms: 1,
    beds: 2,
    bathrooms: 1,
  },
  {
    id: "5",
    title: "Hạ Long Bay Floating Villa Experience",
    location: "Hạ Long Bay, Quảng Ninh, Vietnam",
    rating: 4.93,
    reviewCount: 78,
    pricePerNight: 180,
    currency: "USD",
    images: [IMAGES.haLong, IMAGES.bedroom, IMAGES.livingRoom, IMAGES.bathroom, IMAGES.kitchen],
    type: "Houseboat",
    isSuperhost: true,
    amenities: ["Ocean view", "Kayak", "WiFi", "Kitchen", "Fishing gear", "Sunset deck"],
    description: "Experience the magic of sleeping on the emerald waters of Hạ Long Bay aboard this unique floating villa. Wake up surrounded by thousands of limestone karsts and watch the morning mist roll across the water. Includes daily kayaking tours and fresh seafood breakfast.",
    hostName: "Lê Văn Tuấn",
    hostAvatar: "https://i.pravatar.cc/150?img=57",
    hostJoined: "2019",
    maxGuests: 4,
    bedrooms: 2,
    beds: 3,
    bathrooms: 2,
  },
  {
    id: "6",
    title: "Modern Tropical Garden Cottage",
    location: "Đà Nẵng, Vietnam",
    rating: 4.78,
    reviewCount: 156,
    pricePerNight: 75,
    currency: "USD",
    images: [IMAGES.livingRoom, IMAGES.bedroom, IMAGES.kitchen, IMAGES.bathroom, IMAGES.infinityPool],
    type: "Private room",
    isSuperhost: false,
    amenities: ["WiFi", "Garden", "Pool access", "Air conditioning", "Breakfast included"],
    description: "A tranquil garden cottage just 10 minutes from My Khe Beach and Da Nang's vibrant city center. Surrounded by lush tropical vegetation, this cozy retreat is perfect for solo travelers and couples seeking peace and easy access to beaches and mountains.",
    hostName: "Võ Thị Kim",
    hostAvatar: "https://i.pravatar.cc/150?img=44",
    hostJoined: "2022",
    maxGuests: 2,
    bedrooms: 1,
    beds: 1,
    bathrooms: 1,
  },
];

export const reviews = [
  {
    id: "r1",
    author: "Sophie M.",
    avatar: "https://i.pravatar.cc/150?img=1",
    date: "March 2026",
    rating: 5,
    comment: "Absolutely breathtaking property! The infinity pool at sunset was magical and Wayan was an incredible host. The villa exceeded every expectation — we'll definitely be back.",
  },
  {
    id: "r2",
    author: "James K.",
    avatar: "https://i.pravatar.cc/150?img=11",
    date: "February 2026",
    rating: 5,
    comment: "One of the best stays of our lives. The views are stunning, the space is immaculate, and the location is perfect for exploring Ubud. Highly recommend the cooking class experience nearby!",
  },
  {
    id: "r3",
    author: "Maria L.",
    avatar: "https://i.pravatar.cc/150?img=21",
    date: "January 2026",
    rating: 5,
    comment: "The villa is even more beautiful in person. The photos don't do it justice. Wayan made us feel like royalty throughout our stay. Can't wait to come back!",
  },
  {
    id: "r4",
    author: "David & Sarah",
    avatar: "https://i.pravatar.cc/150?img=33",
    date: "December 2025",
    rating: 4,
    comment: "Spectacular location and the pool is gorgeous. Small note: the WiFi could be stronger, but overall this is a world-class property in a stunning location.",
  },
];

export const upcomingBookings = [
  { id: "B001", guest: "Nguyễn Văn An", avatar: "https://i.pravatar.cc/150?img=5", checkIn: "May 5, 2026", checkOut: "May 10, 2026", nights: 5, status: "Paid", amount: "$1,250" },
  { id: "B002", guest: "Trần Thị Bình", avatar: "https://i.pravatar.cc/150?img=16", checkIn: "May 12, 2026", checkOut: "May 15, 2026", nights: 3, status: "Pending", amount: "$750" },
  { id: "B003", guest: "Lê Hoàng Nam", avatar: "https://i.pravatar.cc/150?img=27", checkIn: "May 18, 2026", checkOut: "May 22, 2026", nights: 4, status: "Paid", amount: "$1,000" },
  { id: "B004", guest: "Sophie Martin", avatar: "https://i.pravatar.cc/150?img=36", checkIn: "May 25, 2026", checkOut: "June 1, 2026", nights: 7, status: "Paid", amount: "$1,750" },
  { id: "B005", guest: "James Liu", avatar: "https://i.pravatar.cc/150?img=59", checkIn: "June 5, 2026", checkOut: "June 8, 2026", nights: 3, status: "Pending", amount: "$750" },
];

export const monthlyRevenue = [
  { month: "Nov", revenue: 5200 },
  { month: "Dec", revenue: 8900 },
  { month: "Jan", revenue: 7200 },
  { month: "Feb", revenue: 6100 },
  { month: "Mar", revenue: 9800 },
  { month: "Apr", revenue: 12450 },
];
