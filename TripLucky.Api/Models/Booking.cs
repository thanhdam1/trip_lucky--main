using System;
using System.Collections.Generic;

namespace TripLucky.Api.Models
{
    public class Booking
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public long OrderCode { get; set; } // For PayOS/Payment gateways
        public Guid GuestId { get; set; }
        public Guid PropertyId { get; set; }
        public DateOnly CheckInDate { get; set; }
        public DateOnly CheckOutDate { get; set; }
        public decimal TotalAmount { get; set; }
        public Guid? VoucherId { get; set; }
        public decimal? DiscountAmount { get; set; }
        public string? Status { get; set; }
        public DateTime? CreatedAt { get; set; }

        // Navigation properties
        public User Guest { get; set; } = null!;
        public Property Property { get; set; } = null!;
        public Voucher? Voucher { get; set; }
        public List<Payment> Payments { get; set; } = new List<Payment>();
        public Review? Review { get; set; }
    }
}
