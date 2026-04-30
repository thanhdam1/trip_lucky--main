using System;

namespace TripLucky.Api.DTOs
{
    public class BookingCreateRequest
    {
        public Guid PropertyId { get; set; }
        public DateOnly CheckInDate { get; set; }
        public DateOnly CheckOutDate { get; set; }
        public string? VoucherCode { get; set; }
    }

    public class BookingStatusResponse
    {
        public Guid BookingId { get; set; }
        public long OrderCode { get; set; }
        public string? Status { get; set; }
        public decimal TotalAmount { get; set; }
        public DateTime? CreatedAt { get; set; }
        public Guid PropertyId { get; set; }
        public string? PropertyTitle { get; set; }
    }

    public class BookingListItemResponse
    {
        public Guid BookingId { get; set; }
        public long OrderCode { get; set; }
        public string? Status { get; set; }
        public decimal TotalAmount { get; set; }
        public DateTime? CreatedAt { get; set; }
        public DateOnly CheckInDate { get; set; }
        public DateOnly CheckOutDate { get; set; }
        public Guid PropertyId { get; set; }
        public string? PropertyTitle { get; set; }
        public string? PropertyCity { get; set; }
        public bool HasReview { get; set; }
    }

    public class PaymentLinkResponse
    {
        public Guid BookingId { get; set; }
        public string? CheckoutUrl { get; set; }
    }
}
