using System;

namespace TripLucky.Api.Models
{
    public class PropertyAmenity
    {
        public Guid PropertyId { get; set; }
        public string AmenityName { get; set; } = null!;

        // Navigation property
        public Property Property { get; set; } = null!;
    }
}
