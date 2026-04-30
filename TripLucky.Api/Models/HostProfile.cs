using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TripLucky.Api.Models
{
    public class HostProfile
    {
        [Key]
        [ForeignKey("User")]
        public Guid UserId { get; set; }
        
        [Required]
        [MaxLength(20)]
        public string IdentityCardNumber { get; set; } = null!;
        
        [Required]
        [MaxLength(50)]
        public string BankAccountNumber { get; set; } = null!;
        
        [Required]
        [MaxLength(100)]
        public string BankName { get; set; } = null!;
        
        public bool IsVerified { get; set; } = false;

        public virtual User User { get; set; } = null!;
    }
}
