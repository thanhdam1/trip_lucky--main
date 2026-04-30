namespace TripLucky.Api.Services;

public interface INotificationService
{
    Task SendNotificationToUserAsync(Guid userId, string message);
}
