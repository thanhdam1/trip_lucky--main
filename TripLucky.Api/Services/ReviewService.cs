using Microsoft.EntityFrameworkCore;
using TripLucky.Api.Data;
using TripLucky.Api.DTOs;
using TripLucky.Api.Models;

namespace TripLucky.Api.Services;

public class ReviewService : IReviewService
{
    private readonly ApplicationDbContext _context;

    public ReviewService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<ReviewListItemResponse> CreateAsync(Guid guestId, ReviewCreateRequest request)
    {
        if (request.Rating < 1 || request.Rating > 5)
        {
            throw new ArgumentException("Rating must be between 1 and 5.");
        }

        var booking = await _context.Bookings
            .Include(b => b.Review)
            .FirstOrDefaultAsync(b => b.Id == request.BookingId);

        if (booking == null)
        {
            throw new KeyNotFoundException("Booking not found");
        }

        if (booking.GuestId != guestId)
        {
            throw new UnauthorizedAccessException("Booking does not belong to current user");
        }

        if (booking.Review != null)
        {
            throw new InvalidOperationException("Booking has already been reviewed.");
        }

        var status = (booking.Status ?? string.Empty).Trim().ToUpperInvariant();
        var today = DateOnly.FromDateTime(DateTime.UtcNow);

        var eligible = status == "COMPLETED" || (status == "PAID" && booking.CheckOutDate < today);
        if (!eligible)
        {
            throw new InvalidOperationException("Booking is not eligible for review.");
        }

        var review = new Review
        {
            BookingId = booking.Id,
            GuestId = guestId,
            PropertyId = booking.PropertyId,
            Rating = request.Rating,
            Comment = request.Comment,
            CreatedAt = DateTime.UtcNow
        };

        _context.Reviews.Add(review);
        await _context.SaveChangesAsync();

        var guestName = await _context.Users
            .AsNoTracking()
            .Where(u => u.Id == guestId)
            .Select(u => u.FullName)
            .FirstOrDefaultAsync();

        return new ReviewListItemResponse
        {
            Id = review.Id,
            BookingId = review.BookingId,
            GuestId = review.GuestId,
            GuestName = guestName,
            Rating = review.Rating,
            Comment = review.Comment,
            CreatedAt = review.CreatedAt
        };
    }

    public async Task<PropertyReviewsResponse> GetByPropertyAsync(Guid propertyId)
    {
        var reviews = await _context.Reviews
            .AsNoTracking()
            .Where(r => r.PropertyId == propertyId)
            .OrderByDescending(r => r.CreatedAt)
            .Select(r => new ReviewListItemResponse
            {
                Id = r.Id,
                BookingId = r.BookingId,
                GuestId = r.GuestId,
                GuestName = r.Guest.FullName,
                Rating = r.Rating,
                Comment = r.Comment,
                CreatedAt = r.CreatedAt
            })
            .ToListAsync();

        var avg = reviews.Count == 0 ? 0 : reviews.Average(r => (decimal)r.Rating);

        return new PropertyReviewsResponse
        {
            PropertyId = propertyId,
            AverageRating = Math.Round(avg, 2, MidpointRounding.AwayFromZero),
            TotalReviews = reviews.Count,
            Reviews = reviews
        };
    }
}
