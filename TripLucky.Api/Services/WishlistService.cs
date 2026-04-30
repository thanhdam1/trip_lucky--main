using Microsoft.EntityFrameworkCore;
using TripLucky.Api.Data;
using TripLucky.Api.DTOs;
using TripLucky.Api.Models;

namespace TripLucky.Api.Services;

public class WishlistService : IWishlistService
{
    private readonly ApplicationDbContext _context;

    public WishlistService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<WishlistToggleResponse> ToggleAsync(Guid guestId, Guid propertyId)
    {
        var propertyExists = await _context.Properties.AnyAsync(p => p.Id == propertyId);
        if (!propertyExists)
        {
            throw new KeyNotFoundException("Property not found");
        }

        var existing = await _context.Wishlists
            .FirstOrDefaultAsync(w => w.GuestId == guestId && w.PropertyId == propertyId);

        if (existing != null)
        {
            _context.Wishlists.Remove(existing);
            await _context.SaveChangesAsync();
            return new WishlistToggleResponse { IsWishlisted = false };
        }

        _context.Wishlists.Add(new Wishlist
        {
            GuestId = guestId,
            PropertyId = propertyId,
            CreatedAt = DateTime.UtcNow
        });

        await _context.SaveChangesAsync();
        return new WishlistToggleResponse { IsWishlisted = true };
    }

    public async Task<List<WishlistedPropertyResponse>> GetWishlistsAsync(Guid guestId)
    {
        return await _context.Wishlists
            .AsNoTracking()
            .Where(w => w.GuestId == guestId)
            .OrderByDescending(w => w.CreatedAt)
            .Select(w => new WishlistedPropertyResponse
            {
                PropertyId = w.PropertyId,
                Title = w.Property.Title,
                City = w.Property.City,
                Address = w.Property.Address,
                PricePerNight = w.Property.PricePerNight,
                ThumbnailUrl = w.Property.PropertyImages
                    .OrderByDescending(i => i.IsThumbnail)
                    .Select(i => i.ImageUrl)
                    .FirstOrDefault(),
                CreatedAt = w.CreatedAt
            })
            .ToListAsync();
    }
}
