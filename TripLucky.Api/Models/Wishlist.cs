namespace TripLucky.Api.Models;

public class Wishlist
{
    public Guid GuestId { get; set; }
    public Guid PropertyId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public User Guest { get; set; } = null!;
    public Property Property { get; set; } = null!;
}
