namespace TripLucky.Api.DTOs;

public class WishlistToggleResponse
{
    public bool IsWishlisted { get; set; }
}

public class WishlistedPropertyResponse
{
    public Guid PropertyId { get; set; }
    public string? Title { get; set; }
    public string? City { get; set; }
    public string? Address { get; set; }
    public decimal PricePerNight { get; set; }
    public string? ThumbnailUrl { get; set; }
    public DateTime CreatedAt { get; set; }
}
