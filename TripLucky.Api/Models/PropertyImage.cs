using System;

namespace TripLucky.Api.Models
{
    public class PropertyImage
    {
        public int Id { get; set; }
        public Guid PropertyId { get; set; }
        public string ImageUrl { get; set; } = null!;
        public bool IsThumbnail { get; set; } = false;

        // Navigation property
        public Property Property { get; set; } = null!;
    }
}
