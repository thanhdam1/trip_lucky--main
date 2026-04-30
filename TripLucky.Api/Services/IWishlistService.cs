using TripLucky.Api.DTOs;

namespace TripLucky.Api.Services;

public interface IWishlistService
{
    Task<WishlistToggleResponse> ToggleAsync(Guid guestId, Guid propertyId);
    Task<List<WishlistedPropertyResponse>> GetWishlistsAsync(Guid guestId);
}
