namespace TripLucky.Api.DTOs;

public class ReviewCreateRequest
{
    public Guid BookingId { get; set; }
    public int Rating { get; set; }
    public string? Comment { get; set; }
}

public class ReviewListItemResponse
{
    public Guid Id { get; set; }
    public Guid BookingId { get; set; }
    public Guid GuestId { get; set; }
    public string? GuestName { get; set; }
    public int Rating { get; set; }
    public string? Comment { get; set; }
    public DateTime? CreatedAt { get; set; }
}

public class PropertyReviewsResponse
{
    public Guid PropertyId { get; set; }
    public decimal AverageRating { get; set; }
    public int TotalReviews { get; set; }
    public List<ReviewListItemResponse> Reviews { get; set; } = new();
}
