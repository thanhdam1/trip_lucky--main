using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TripLucky.Api.Data;
using TripLucky.Api.DTOs;
using TripLucky.Api.Models;
using TripLucky.Api.Services;
using System.Security.Claims;

namespace TripLucky.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PropertiesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IWebHostEnvironment _environment;
        private readonly IReviewService _reviewService;

        public PropertiesController(ApplicationDbContext context, IWebHostEnvironment environment, IReviewService reviewService)
        {
            _context = context;
            _environment = environment;
            _reviewService = reviewService;
        }

        [HttpGet("search")]
        [ResponseCache(Duration = 300, VaryByQueryKeys = new[] { "*" })]
        public async Task<IActionResult> Search([FromQuery] PropertySearchRequest request)
        {
            var query = _context.Properties
                .Include(p => p.PropertyImages)
                .Include(p => p.PropertyAmenities)
                .Where(p => p.Status == "Active")
                .AsQueryable();

            if (!string.IsNullOrEmpty(request.City))
            {
                query = query.Where(p => p.City.Contains(request.City));
            }

            if (request.Guests.HasValue)
            {
                query = query.Where(p => p.MaxGuests >= request.Guests.Value);
            }

            if (request.MinPrice.HasValue)
            {
                query = query.Where(p => p.PricePerNight >= request.MinPrice.Value);
            }

            if (request.MaxPrice.HasValue)
            {
                query = query.Where(p => p.PricePerNight <= request.MaxPrice.Value);
            }

            if (request.CheckInDate.HasValue && request.CheckOutDate.HasValue)
            {
                var pendingThresholdUtc = DateTime.UtcNow.AddMinutes(-15);

                // Find all property IDs that have conflicting bookings
                var conflictingPropertyIds = await _context.Bookings
                    .Where(b => b.Status == "Paid" || (b.Status == "Pending" && b.CreatedAt != null && b.CreatedAt >= pendingThresholdUtc))
                    .Where(b => request.CheckInDate.Value < b.CheckOutDate && request.CheckOutDate.Value > b.CheckInDate)
                    .Select(b => b.PropertyId)
                    .Distinct()
                    .ToListAsync();

                // Exclude those properties
                query = query.Where(p => !conflictingPropertyIds.Contains(p.Id));
            }

            var totalRecords = await query.CountAsync();
            var totalPages = (int)Math.Ceiling(totalRecords / (double)request.PageSize);

            var properties = await query
                .Skip((request.PageNumber - 1) * request.PageSize)
                .Take(request.PageSize)
                .ToListAsync();

            var response = new PagedResponse<Property>
            {
                PageNumber = request.PageNumber,
                PageSize = request.PageSize,
                TotalRecords = totalRecords,
                TotalPages = totalPages,
                Data = properties
            };

            return Ok(response);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetProperty(Guid id)
        {
            var property = await _context.Properties
                .Include(p => p.PropertyImages)
                .Include(p => p.PropertyAmenities)
                .Include(p => p.Host)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (property == null) return NotFound();
            return Ok(property);
        }

        [HttpGet("{id:guid}/reviews")]
        public async Task<IActionResult> GetPropertyReviews(Guid id)
        {
            var result = await _reviewService.GetByPropertyAsync(id);
            return Ok(result);
        }

        [Authorize(Roles = "HOST,ADMIN")]
        [HttpPost]
        public async Task<IActionResult> CreateProperty(PropertyCreateRequest request)
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!Guid.TryParse(userIdStr, out var userId)) return Unauthorized();

            var property = new Property
            {
                HostId = userId,
                Title = request.Title,
                Description = request.Description,
                Address = request.Address,
                City = request.City,
                PricePerNight = request.PricePerNight,
                MaxGuests = request.MaxGuests,
                Status = "Active",
                CreatedAt = DateTime.UtcNow
            };

            if (request.Amenities != null && request.Amenities.Any())
            {
                foreach (var amenity in request.Amenities)
                {
                    property.PropertyAmenities.Add(new PropertyAmenity
                    {
                        AmenityName = amenity
                    });
                }
            }

            _context.Properties.Add(property);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetProperty), new { id = property.Id }, property);
        }

        [Authorize(Roles = "HOST,ADMIN")]
        [HttpPost("{id}/images")]
        public async Task<IActionResult> UploadImage(Guid id, [FromForm] IFormFileCollection images)
        {
            var property = await _context.Properties
                .Include(p => p.PropertyImages)
                .FirstOrDefaultAsync(p => p.Id == id);
            
            if (property == null) return NotFound("Property not found");

            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (property.HostId.ToString() != userIdStr) return Forbid(); // Only host can upload

            if (images == null || images.Count == 0)
                return BadRequest("No images uploaded");

            var uploadsFolder = Path.Combine(_environment.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot"), "uploads");
            if (!Directory.Exists(uploadsFolder))
            {
                Directory.CreateDirectory(uploadsFolder);
            }

            var uploadedUrls = new List<string>();

            foreach (var file in images)
            {
                if (file.Length > 0)
                {
                    var fileName = Guid.NewGuid().ToString() + Path.GetExtension(file.FileName);
                    var filePath = Path.Combine(uploadsFolder, fileName);

                    using (var fileStream = new FileStream(filePath, FileMode.Create))
                    {
                        await file.CopyToAsync(fileStream);
                    }

                    var imageUrl = $"/uploads/{fileName}";
                    
                    var propertyImage = new PropertyImage
                    {
                        PropertyId = id,
                        ImageUrl = imageUrl,
                        IsThumbnail = property.PropertyImages == null || !property.PropertyImages.Any() // First image is thumbnail
                    };

                    _context.PropertyImages.Add(propertyImage);
                    uploadedUrls.Add(imageUrl);
                }
            }

            await _context.SaveChangesAsync();
            return Ok(new { Message = "Images uploaded successfully", Urls = uploadedUrls });
        }

        [Authorize(Roles = "HOST,ADMIN")]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateProperty(Guid id, PropertyCreateRequest request)
        {
            var property = await _context.Properties.FindAsync(id);
            if (property == null) return NotFound();

            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (property.HostId.ToString() != userIdStr && !User.IsInRole("ADMIN")) return Forbid();

            property.Title = request.Title;
            property.Description = request.Description;
            property.Address = request.Address;
            property.City = request.City;
            property.PricePerNight = request.PricePerNight;
            property.MaxGuests = request.MaxGuests;

            await _context.SaveChangesAsync();
            return Ok(property);
        }

        [Authorize(Roles = "HOST,ADMIN")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteProperty(Guid id)
        {
            var property = await _context.Properties.FindAsync(id);
            if (property == null) return NotFound();

            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (property.HostId.ToString() != userIdStr && !User.IsInRole("ADMIN")) return Forbid();

            _context.Properties.Remove(property);
            await _context.SaveChangesAsync();
            return Ok(new { Message = "Property deleted successfully" });
        }
    }
}
