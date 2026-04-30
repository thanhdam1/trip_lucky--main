import apiClient from "../../api/client";

export type WishlistItem = {
  propertyId: string;
  title: string | null;
  city: string | null;
  address: string | null;
  pricePerNight: number;
  thumbnailUrl: string | null;
  createdAt: string;
};

export type ReviewItem = {
  id: string;
  bookingId: string;
  guestId: string;
  guestName: string | null;
  rating: number;
  comment: string | null;
  createdAt: string | null;
};

export type PropertyReviews = {
  propertyId: string;
  averageRating: number;
  totalReviews: number;
  reviews: ReviewItem[];
};

export type VoucherApplyResponse = {
  discountAmount: number;
  newTotalAmount: number;
};

export async function getWishlistPropertyIds() {
  const response = await apiClient.get<WishlistItem[]>("/wishlists");
  return new Set(response.data.map((item) => item.propertyId));
}

export async function toggleWishlist(propertyId: string) {
  const response = await apiClient.post<{ isWishlisted: boolean }>(`/wishlists/${propertyId}`);
  return response.data.isWishlisted;
}

export async function getPropertyReviews(propertyId: string) {
  const response = await apiClient.get<PropertyReviews>(`/properties/${propertyId}/reviews`);
  return response.data;
}

export async function createReview(bookingId: string, rating: number, comment: string) {
  const response = await apiClient.post<ReviewItem>("/reviews", {
    bookingId,
    rating,
    comment,
  });
  return response.data;
}

export async function applyVoucher(code: string, totalAmount: number) {
  const response = await apiClient.post<VoucherApplyResponse>("/vouchers/apply", {
    code,
    totalAmount,
  });
  return response.data;
}
