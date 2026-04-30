namespace TripLucky.Api.DTOs;

public class VoucherApplyRequest
{
    public string Code { get; set; } = string.Empty;
    public decimal TotalAmount { get; set; }
}

public class VoucherApplyResponse
{
    public decimal DiscountAmount { get; set; }
    public decimal NewTotalAmount { get; set; }
}
