using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TripLucky.Api.Data;

namespace TripLucky.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "HOST")]
    public class HostController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public HostController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("dashboard")]
        public async Task<IActionResult> GetDashboardStats()
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!Guid.TryParse(userIdStr, out var hostId)) return Unauthorized();

            var totalProperties = await _context.Properties.CountAsync(p => p.HostId == hostId);
            
            var hostBookings = await _context.Bookings
                .Include(b => b.Property)
                .Include(b => b.Guest)
                .Where(b => b.Property.HostId == hostId)
                .ToListAsync();

            var upcomingBookings = hostBookings
                .Where(b => b.CheckInDate >= DateOnly.FromDateTime(DateTime.UtcNow) && b.Status == "Paid")
                .Select(b => new { b.Id, b.Property.Title, b.CheckInDate, b.CheckOutDate, GuestName = b.Guest.FullName })
                .ToList();

            var totalRevenue = hostBookings
                .Where(b => b.Status == "Paid")
                .Sum(b => b.TotalAmount);

            return Ok(new
            {
                TotalProperties = totalProperties,
                TotalRevenue = totalRevenue,
                UpcomingBookings = upcomingBookings
            });
        }
    }
}
