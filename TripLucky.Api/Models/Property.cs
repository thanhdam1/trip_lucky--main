using System;
using System.Collections.Generic;

namespace TripLucky.Api.Models
{
    public class Property
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public Guid HostId { get; set; }
        public string Title { get; set; } = null!;
        public string? Description { get; set; }
        public string Address { get; set; } = null!;
        public string City { get; set; } = null!;
        public decimal PricePerNight { get; set; }
        public int MaxGuests { get; set; }
        public string? Status { get; set; }
        public DateTime? CreatedAt { get; set; }

        // Navigation properties
        public User Host { get; set; } = null!;
        public List<PropertyImage> PropertyImages { get; set; } = new List<PropertyImage>();
        public List<PropertyAmenity> PropertyAmenities { get; set; } = new List<PropertyAmenity>();
        public List<Booking> Bookings { get; set; } = new List<Booking>();
    }
}
