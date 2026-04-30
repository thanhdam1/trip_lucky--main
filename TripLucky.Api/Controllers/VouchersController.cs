using Microsoft.AspNetCore.Mvc;
using TripLucky.Api.DTOs;
using TripLucky.Api.Services;

namespace TripLucky.Api.Controllers;

[Route("api/[controller]")]
[ApiController]
public class VouchersController : ControllerBase
{
    private readonly IVoucherService _voucherService;

    public VouchersController(IVoucherService voucherService)
    {
        _voucherService = voucherService;
    }

    [HttpPost("apply")]
    public async Task<IActionResult> Apply(VoucherApplyRequest request)
    {
        var result = await _voucherService.ValidateVoucherAsync(request.Code, request.TotalAmount);
        if (!result.IsValid)
        {
            return BadRequest(result.Error ?? "Invalid voucher");
        }

        return Ok(new VoucherApplyResponse
        {
            DiscountAmount = result.DiscountAmount,
            NewTotalAmount = result.NewTotalAmount
        });
    }
}
