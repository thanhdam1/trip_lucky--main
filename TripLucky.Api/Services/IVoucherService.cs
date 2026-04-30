using TripLucky.Api.Models;

namespace TripLucky.Api.Services;

public record VoucherValidationResult(bool IsValid, string? Error, Voucher? Voucher, decimal DiscountAmount, decimal NewTotalAmount);

public interface IVoucherService
{
    Task<VoucherValidationResult> ValidateVoucherAsync(string code, decimal totalAmount);
    Task<bool> TryConsumeVoucherAsync(Guid voucherId);
    Task ReleaseVoucherAsync(Guid voucherId);
}
