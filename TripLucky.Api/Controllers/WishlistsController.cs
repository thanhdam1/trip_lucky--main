using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using TripLucky.Api.Services;

namespace TripLucky.Api.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class WishlistsController : ControllerBase
{
    private readonly IWishlistService _wishlistService;

    public WishlistsController(IWishlistService wishlistService)
    {
        _wishlistService = wishlistService;
    }

    [HttpPost("{propertyId:guid}")]
    public async Task<IActionResult> Toggle(Guid propertyId)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(userIdStr, out var userId)) return Unauthorized();

        try
        {
            var result = await _wishlistService.ToggleAsync(userId, propertyId);
            return Ok(result);
        }
        catch (KeyNotFoundException)
        {
            return NotFound("Property not found");
        }
    }

    [HttpGet]
    public async Task<IActionResult> GetMyWishlists()
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(userIdStr, out var userId)) return Unauthorized();

        var result = await _wishlistService.GetWishlistsAsync(userId);
        return Ok(result);
    }
}
