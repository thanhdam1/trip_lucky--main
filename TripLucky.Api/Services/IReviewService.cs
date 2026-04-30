using TripLucky.Api.DTOs;

namespace TripLucky.Api.Services;

public interface IReviewService
{
    Task<ReviewListItemResponse> CreateAsync(Guid guestId, ReviewCreateRequest request);
    Task<PropertyReviewsResponse> GetByPropertyAsync(Guid propertyId);
}
