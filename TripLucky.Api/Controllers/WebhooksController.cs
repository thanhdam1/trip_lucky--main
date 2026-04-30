using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TripLucky.Api.Data;
using TripLucky.Api.Models;
using PayOS;
using PayOS.Models.Webhooks;
using StackExchange.Redis;
using Microsoft.Extensions.Logging;
using TripLucky.Api.Services;

namespace TripLucky.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class WebhooksController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IConnectionMultiplexer _redis;
        private readonly PayOSClient _payOS;
        private readonly ILogger<WebhooksController> _logger;
        private readonly INotificationService _notificationService;

        public WebhooksController(ApplicationDbContext context, IConnectionMultiplexer redis, PayOSClient payOS, ILogger<WebhooksController> logger, INotificationService notificationService)
        {
            _context = context;
            _redis = redis;
            _payOS = payOS;
            _logger = logger;
            _notificationService = notificationService;
        }

        [HttpPost("payos")]
        public async Task<IActionResult> PayosWebhook([FromBody] Webhook payload)
        {
            try
            {
                // Verify Webhook Signature
                var data = await _payOS.Webhooks.VerifyAsync(payload);
                
                // data.OrderCode matches the long OrderCode we stored
                var booking = await _context.Bookings
                    .FirstOrDefaultAsync(b => b.OrderCode == data.OrderCode);
                
                if (booking != null)
                {
                    // Update Booking Status
                    if (payload.Code == "00" && payload.Success)
                    {
                        var wasPaid = booking.Status == "Paid";
                        booking.Status = "Paid";

                        // Free any active hold lock immediately
                        var lockKey = $"property_lock:{booking.PropertyId}:{booking.CheckInDate:yyyyMMdd}:{booking.CheckOutDate:yyyyMMdd}";
                        await _redis.GetDatabase().KeyDeleteAsync(lockKey);

                        var existingPayment = await _context.Payments
                            .FirstOrDefaultAsync(p => p.BookingId == booking.Id && p.ProviderTransactionId == data.Reference);

                        if (existingPayment == null)
                        {
                            var transferContent = data.Description;
                            if (string.IsNullOrWhiteSpace(transferContent))
                            {
                                transferContent = $"TripLucky #{data.OrderCode}";
                            }

                            // DB constraint: TransferContent max length is 100
                            if (transferContent.Length > 100)
                            {
                                transferContent = transferContent.Substring(0, 100);
                            }

                            var payment = new Payment
                            {
                                BookingId = booking.Id,
                                Amount = data.Amount,
                                TransferContent = transferContent,
                                ProviderTransactionId = data.Reference,
                                Status = "Success",
                                PaymentDate = DateTime.UtcNow
                            };

                            _context.Payments.Add(payment);
                        }

                        await _context.SaveChangesAsync();

                        if (!wasPaid)
                        {
                            try
                            {
                                await _notificationService.SendNotificationToUserAsync(booking.GuestId, $"Payment successful for booking #{booking.OrderCode}.");
                            }
                            catch (Exception notifyEx)
                            {
                                _logger.LogWarning(notifyEx, "Failed to send payment-success notification. BookingId={BookingId}", booking.Id);
                            }
                        }
                    }
                }
                
                return Ok(new { success = true });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "PayOS Webhook Error");
                return BadRequest();
            }
        }
    }
}
