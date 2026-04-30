using System;

namespace TripLucky.Api.Models
{
    public class Payment
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public Guid BookingId { get; set; }
        public decimal Amount { get; set; }
        public string TransferContent { get; set; } = null!;
        public string? ProviderTransactionId { get; set; }
        public string? Status { get; set; }
        public DateTime? PaymentDate { get; set; }

        // Navigation property
        public Booking Booking { get; set; } = null!;
    }
}
