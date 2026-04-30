using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using PayOS;
using PayOS.Models.V2.PaymentRequests;
using StackExchange.Redis;
using System.Security.Claims;
using TripLucky.Api.Data;
using TripLucky.Api.DTOs;
using TripLucky.Api.Models;
using TripLucky.Api.Services;

namespace TripLucky.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class BookingsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IConnectionMultiplexer _redis;
        private readonly PayOSClient _payOS;
        private readonly IConfiguration _configuration;
        private readonly ILogger<BookingsController> _logger;
        private readonly INotificationService _notificationService;
        private readonly IVoucherService _voucherService;

        private const int PendingHoldMinutes = 15;

        public BookingsController(
            ApplicationDbContext context,
            IConnectionMultiplexer redis,
            PayOSClient payOS,
            IConfiguration configuration,
            ILogger<BookingsController> logger,
            INotificationService notificationService,
            IVoucherService voucherService)
        {
            _context = context;
            _redis = redis;
            _payOS = payOS;
            _configuration = configuration;
            _logger = logger;
            _notificationService = notificationService;
            _voucherService = voucherService;
        }

        [HttpPost]
        public async Task<IActionResult> CreateBooking(BookingCreateRequest request)
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!Guid.TryParse(userIdStr, out var userId)) return Unauthorized();

            var property = await _context.Properties.FindAsync(request.PropertyId);
            if (property == null) return NotFound("Property not found");

            int nights = request.CheckOutDate.DayNumber - request.CheckInDate.DayNumber;
            if (nights <= 0) return BadRequest("Invalid dates");

            var roomTotal = property.PricePerNight * nights;
            var platformFee = Math.Round(roomTotal * 0.12m, 0, MidpointRounding.AwayFromZero);
            var baseTotalAmount = roomTotal + platformFee;

            Guid? voucherId = null;
            decimal discountAmount = 0;
            decimal finalTotalAmount = baseTotalAmount;

            if (!string.IsNullOrWhiteSpace(request.VoucherCode))
            {
                var voucherResult = await _voucherService.ValidateVoucherAsync(request.VoucherCode, baseTotalAmount);
                if (!voucherResult.IsValid || voucherResult.Voucher == null)
                {
                    return BadRequest(voucherResult.Error ?? "Invalid voucher");
                }

                voucherId = voucherResult.Voucher.Id;
                discountAmount = voucherResult.DiscountAmount;
                finalTotalAmount = voucherResult.NewTotalAmount;
            }

            var db = _redis.GetDatabase();
            var lockKey = $"property_lock:{request.PropertyId}:{request.CheckInDate:yyyyMMdd}:{request.CheckOutDate:yyyyMMdd}";
            var lockValue = userIdStr;

            var luaScript = @"
                if redis.call('set', KEYS[1], ARGV[1], 'NX', 'EX', ARGV[2]) then
                    return 1
                else
                    return 0
                end
            ";

            var result = (int)await db.ScriptEvaluateAsync(
                luaScript,
                new RedisKey[] { lockKey },
                new RedisValue[] { lockValue, 900 });

            if (result == 0)
            {
                return Conflict("Phòng đang được người khác giữ chỗ tạm thời (Hold Inventory). Vui lòng thử lại sau.");
            }

            Booking? booking = null;

            try
            {
                var pendingThresholdUtc = DateTime.UtcNow.AddMinutes(-PendingHoldMinutes);
                bool isBooked = await _context.Bookings
                    .AnyAsync(b => b.PropertyId == request.PropertyId
                                && (b.Status == "Paid" || (b.Status == "Pending" && b.CreatedAt != null && b.CreatedAt >= pendingThresholdUtc))
                                && request.CheckInDate < b.CheckOutDate && request.CheckOutDate > b.CheckInDate);

                if (isBooked)
                {
                    await db.KeyDeleteAsync(lockKey);
                    return Conflict("Phòng đã được đặt trong khoảng thời gian này.");
                }

                long orderCode = DateTimeOffset.Now.ToUnixTimeMilliseconds();

                var strategy = _context.Database.CreateExecutionStrategy();
                await strategy.ExecuteAsync(async () =>
                {
                    await using var tx = await _context.Database.BeginTransactionAsync();

                    if (voucherId.HasValue)
                    {
                        var consumed = await _voucherService.TryConsumeVoucherAsync(voucherId.Value);
                        if (!consumed)
                        {
                            throw new InvalidOperationException("Voucher usage limit has been reached.");
                        }
                    }

                    booking = new Booking
                    {
                        OrderCode = orderCode,
                        GuestId = userId,
                        PropertyId = request.PropertyId,
                        CheckInDate = request.CheckInDate,
                        CheckOutDate = request.CheckOutDate,
                        TotalAmount = finalTotalAmount,
                        VoucherId = voucherId,
                        DiscountAmount = voucherId.HasValue ? discountAmount : null,
                        Status = "Pending",
                        CreatedAt = DateTime.UtcNow
                    };

                    _context.Bookings.Add(booking);
                    await _context.SaveChangesAsync();

                    await tx.CommitAsync();
                });

                try
                {
                    await _notificationService.SendNotificationToUserAsync(userId, $"Booking #{orderCode} created. Please complete payment.");
                }
                catch (Exception notifyEx)
                {
                    _logger.LogWarning(notifyEx, "Failed to send booking-created notification. BookingId={BookingId}", booking.Id);
                }

                var domain = _configuration["Frontend:BaseUrl"] ?? "http://localhost:5173";
                var paymentRequest = new CreatePaymentLinkRequest
                {
                    OrderCode = orderCode,
                    Amount = (int)booking.TotalAmount,
                    Description = $"TripLucky #{orderCode}",
                    ReturnUrl = $"{domain}/payment/success?bookingId={booking.Id}",
                    CancelUrl = $"{domain}/payment/cancel?bookingId={booking.Id}"
                };

                try
                {
                    var paymentLink = await _payOS.PaymentRequests.CreateAsync(paymentRequest);
                    return Ok(new
                    {
                        Message = "Booking created. Redirect to payment.",
                        BookingId = booking.Id,
                        CheckoutUrl = paymentLink.CheckoutUrl
                    });
                }
                catch (Exception payEx)
                {
                    _logger.LogError(payEx, "PayOS payment link creation failed for BookingId={BookingId}, OrderCode={OrderCode}", booking.Id, orderCode);

                    // Payment link couldn't be created; cancel the booking so it doesn't block availability.
                    booking.Status = "Cancelled";
                    try
                    {
                        await _context.SaveChangesAsync();

                        if (booking.VoucherId.HasValue)
                        {
                            await _voucherService.ReleaseVoucherAsync(booking.VoucherId.Value);
                        }
                    }
                    catch (Exception cancelEx)
                    {
                        _logger.LogError(cancelEx, "Failed to cancel booking after PayOS error. BookingId={BookingId}", booking.Id);
                    }

                    await db.KeyDeleteAsync(lockKey);

                    return Problem(
                        title: "Payment provider error",
                        detail: payEx.InnerException?.Message ?? payEx.Message,
                        statusCode: StatusCodes.Status502BadGateway);
                }
            }
            catch (DbUpdateException dbEx)
            {
                await db.KeyDeleteAsync(lockKey);
                return Problem(
                    title: "Database operation failed",
                    detail: dbEx.InnerException?.Message ?? dbEx.Message,
                    statusCode: StatusCodes.Status400BadRequest);
            }
            catch (InvalidOperationException ex)
            {
                await db.KeyDeleteAsync(lockKey);
                return BadRequest(ex.Message);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "CreateBooking failed");
                await db.KeyDeleteAsync(lockKey);
                return Problem(
                    title: "Booking creation failed",
                    detail: ex.InnerException?.Message ?? ex.Message,
                    statusCode: StatusCodes.Status400BadRequest);
            }
        }

        [HttpGet]
        public async Task<IActionResult> GetMyBookings()
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!Guid.TryParse(userIdStr, out var userId)) return Unauthorized();

            var bookings = await _context.Bookings
                .AsNoTracking()
                .Include(b => b.Property)
                .Where(b => b.GuestId == userId)
                .OrderByDescending(b => b.CreatedAt)
                .Take(50)
                .Select(b => new BookingListItemResponse
                {
                    BookingId = b.Id,
                    OrderCode = b.OrderCode,
                    Status = b.Status,
                    TotalAmount = b.TotalAmount,
                    CreatedAt = b.CreatedAt,
                    CheckInDate = b.CheckInDate,
                    CheckOutDate = b.CheckOutDate,
                    PropertyId = b.PropertyId,
                    PropertyTitle = b.Property != null ? b.Property.Title : null,
                    PropertyCity = b.Property != null ? b.Property.City : null,
                    HasReview = b.Review != null
                })
                .ToListAsync();

            return Ok(bookings);
        }

        [HttpGet("{id:guid}")]
        public async Task<IActionResult> GetBooking(Guid id)
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!Guid.TryParse(userIdStr, out var userId)) return Unauthorized();

            var booking = await _context.Bookings
                .Include(b => b.Property)
                .FirstOrDefaultAsync(b => b.Id == id);

            if (booking == null) return NotFound();
            if (booking.GuestId != userId) return Forbid();

            return Ok(new BookingStatusResponse
            {
                BookingId = booking.Id,
                OrderCode = booking.OrderCode,
                Status = booking.Status,
                TotalAmount = booking.TotalAmount,
                CreatedAt = booking.CreatedAt,
                PropertyId = booking.PropertyId,
                PropertyTitle = booking.Property?.Title
            });
        }

        [HttpPost("{id:guid}/pay")]
        public async Task<IActionResult> CreateOrRetryPayment(Guid id)
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!Guid.TryParse(userIdStr, out var userId)) return Unauthorized();

            var booking = await _context.Bookings
                .Include(b => b.Property)
                .FirstOrDefaultAsync(b => b.Id == id);

            if (booking == null) return NotFound();
            if (booking.GuestId != userId) return Forbid();

            if (booking.Status == "Paid")
            {
                return BadRequest("Booking is already paid.");
            }

            if (booking.Status != "Pending")
            {
                return BadRequest("Only Pending bookings can be paid.");
            }

            if (booking.CreatedAt == null || booking.CreatedAt < DateTime.UtcNow.AddMinutes(-PendingHoldMinutes))
            {
                return BadRequest("This pending booking has expired. Please create a new booking.");
            }

            var domain = _configuration["Frontend:BaseUrl"] ?? "http://localhost:5173";
            var paymentRequest = new CreatePaymentLinkRequest
            {
                OrderCode = booking.OrderCode,
                Amount = (int)booking.TotalAmount,
                Description = $"TripLucky #{booking.OrderCode}",
                ReturnUrl = $"{domain}/payment/success?bookingId={booking.Id}",
                CancelUrl = $"{domain}/payment/cancel?bookingId={booking.Id}"
            };

            var paymentLink = await _payOS.PaymentRequests.CreateAsync(paymentRequest);

            return Ok(new PaymentLinkResponse
            {
                BookingId = booking.Id,
                CheckoutUrl = paymentLink.CheckoutUrl
            });
        }

        [HttpPost("{id:guid}/cancel")]
        public async Task<IActionResult> CancelPendingBooking(Guid id)
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!Guid.TryParse(userIdStr, out var userId)) return Unauthorized();

            var booking = await _context.Bookings.FirstOrDefaultAsync(b => b.Id == id);
            if (booking == null) return NotFound();
            if (booking.GuestId != userId) return Forbid();

            if (booking.Status == "Paid")
            {
                return BadRequest("Paid bookings cannot be cancelled via this endpoint.");
            }

            if (booking.Status != "Pending")
            {
                return Ok(new { Message = "Booking is not pending; no action taken.", Status = booking.Status });
            }

            booking.Status = "Cancelled";
            await _context.SaveChangesAsync();

            if (booking.VoucherId.HasValue)
            {
                await _voucherService.ReleaseVoucherAsync(booking.VoucherId.Value);
            }

            // Free Redis hold immediately (otherwise it expires after TTL)
            var lockKey = $"property_lock:{booking.PropertyId}:{booking.CheckInDate:yyyyMMdd}:{booking.CheckOutDate:yyyyMMdd}";
            var db = _redis.GetDatabase();
            await db.KeyDeleteAsync(lockKey);

            return Ok(new { Message = "Booking cancelled.", Status = booking.Status });
        }
    }
}
