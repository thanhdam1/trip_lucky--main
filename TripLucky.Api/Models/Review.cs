using System;

namespace TripLucky.Api.Models
{
    public class Review
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public Guid BookingId { get; set; }
        public Guid GuestId { get; set; }
        public Guid PropertyId { get; set; }
        public int Rating { get; set; }
        public string? Comment { get; set; }
        public DateTime? CreatedAt { get; set; }

        // Navigation properties
        public Booking Booking { get; set; } = null!;
        public User Guest { get; set; } = null!;
        public Property Property { get; set; } = null!;
    }
}
