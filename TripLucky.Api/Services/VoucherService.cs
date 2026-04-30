using Microsoft.EntityFrameworkCore;
using TripLucky.Api.Data;
using TripLucky.Api.Models;

namespace TripLucky.Api.Services;

public class VoucherService : IVoucherService
{
    private readonly ApplicationDbContext _context;

    public VoucherService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<VoucherValidationResult> ValidateVoucherAsync(string code, decimal totalAmount)
    {
        if (string.IsNullOrWhiteSpace(code))
        {
            return new VoucherValidationResult(false, "Voucher code is required.", null, 0, totalAmount);
        }

        if (totalAmount <= 0)
        {
            return new VoucherValidationResult(false, "TotalAmount must be greater than 0.", null, 0, totalAmount);
        }

        var now = DateTime.UtcNow;
        var normalized = code.Trim();

        var voucher = await _context.Vouchers
            .AsNoTracking()
            .FirstOrDefaultAsync(v => v.Code == normalized);

        if (voucher == null)
        {
            return new VoucherValidationResult(false, "Invalid voucher code.", null, 0, totalAmount);
        }

        if (!voucher.IsActive)
        {
            return new VoucherValidationResult(false, "Voucher is inactive.", null, 0, totalAmount);
        }

        if (voucher.ExpiryDate <= now)
        {
            return new VoucherValidationResult(false, "Voucher has expired.", null, 0, totalAmount);
        }

        if (voucher.UsageLimit <= 0)
        {
            return new VoucherValidationResult(false, "Voucher usage limit is invalid.", null, 0, totalAmount);
        }

        if (voucher.UsedCount >= voucher.UsageLimit)
        {
            return new VoucherValidationResult(false, "Voucher usage limit has been reached.", null, 0, totalAmount);
        }

        if (voucher.DiscountValue <= 0)
        {
            return new VoucherValidationResult(false, "Voucher discount value is invalid.", null, 0, totalAmount);
        }

        var discount = CalculateDiscount(voucher, totalAmount);
        var newTotal = Math.Max(0, totalAmount - discount);

        return new VoucherValidationResult(true, null, voucher, discount, newTotal);
    }

    public async Task<bool> TryConsumeVoucherAsync(Guid voucherId)
    {
        var now = DateTime.UtcNow;

        var affected = await _context.Vouchers
            .Where(v => v.Id == voucherId)
            .Where(v => v.IsActive)
            .Where(v => v.ExpiryDate > now)
            .Where(v => v.UsageLimit > 0)
            .Where(v => v.UsedCount < v.UsageLimit)
            .ExecuteUpdateAsync(setters => setters.SetProperty(v => v.UsedCount, v => v.UsedCount + 1));

        return affected == 1;
    }

    public async Task ReleaseVoucherAsync(Guid voucherId)
    {
        await _context.Vouchers
            .Where(v => v.Id == voucherId)
            .Where(v => v.UsedCount > 0)
            .ExecuteUpdateAsync(setters => setters.SetProperty(v => v.UsedCount, v => v.UsedCount - 1));
    }

    private static decimal CalculateDiscount(Voucher voucher, decimal totalAmount)
    {
        decimal discount;

        switch (voucher.DiscountType)
        {
            case DiscountType.FixedAmount:
                discount = voucher.DiscountValue;
                break;

            case DiscountType.Percentage:
                discount = totalAmount * (voucher.DiscountValue / 100m);
                if (voucher.MaxDiscountAmount > 0)
                {
                    discount = Math.Min(discount, voucher.MaxDiscountAmount);
                }
                break;

            default:
                discount = 0;
                break;
        }

        discount = Math.Min(discount, totalAmount);
        discount = Math.Round(discount, 0, MidpointRounding.AwayFromZero);
        return discount;
    }
}
