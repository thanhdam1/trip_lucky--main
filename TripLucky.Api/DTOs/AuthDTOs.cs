namespace TripLucky.Api.DTOs
{
    public class GoogleAuthRequest
    {
        public string IdToken { get; set; } = null!;
    }

    public class RegisterRequest
    {
        public string Email { get; set; } = null!;
        public string Password { get; set; } = null!;
        public string FullName { get; set; } = null!;
        public string? PhoneNumber { get; set; }
        public string Role { get; set; } = "GUEST";
    }

    public class LoginRequest
    {
        public string Email { get; set; } = null!;
        public string Password { get; set; } = null!;
    }

    public class AuthResponse
    {
        public string Token { get; set; } = null!;
        public string Email { get; set; } = null!;
        public string FullName { get; set; } = null!;
        public string Role { get; set; } = null!;
    }

    public class HostRegistrationRequest
    {
        public string IdentityCardNumber { get; set; } = null!;
        public string BankAccountNumber { get; set; } = null!;
        public string BankName { get; set; } = null!;
    }
}
