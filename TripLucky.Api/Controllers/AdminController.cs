using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TripLucky.Api.Data;

namespace TripLucky.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "ADMIN")]
    public class AdminController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AdminController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("dashboard")]
        public async Task<IActionResult> GetDashboardStats()
        {
            var totalUsers = await _context.Users.CountAsync();
            var totalProperties = await _context.Properties.CountAsync();
            var totalRevenue = await _context.Payments.Where(p => p.Status == "Success").SumAsync(p => p.Amount);
            var pendingProperties = await _context.Properties.Where(p => p.Status == "Pending").CountAsync();

            return Ok(new
            {
                TotalUsers = totalUsers,
                TotalProperties = totalProperties,
                TotalRevenue = totalRevenue,
                PendingProperties = pendingProperties
            });
        }

        [HttpPut("approve-property/{id}")]
        public async Task<IActionResult> ApproveProperty(Guid id)
        {
            var property = await _context.Properties.FindAsync(id);
            if (property == null) return NotFound();

            property.Status = "Active";
            await _context.SaveChangesAsync();
            return Ok(new { Message = "Property approved successfully." });
        }
    }
}
