using Microsoft.AspNetCore.SignalR;
using TripLucky.Api.Hubs;

namespace TripLucky.Api.Services;

public class NotificationService : INotificationService
{
    private readonly IHubContext<NotificationHub> _hubContext;

    public NotificationService(IHubContext<NotificationHub> hubContext)
    {
        _hubContext = hubContext;
    }

    public Task SendNotificationToUserAsync(Guid userId, string message)
    {
        return _hubContext.Clients.Group(userId.ToString()).SendAsync("ReceiveNotification", message);
    }
}
