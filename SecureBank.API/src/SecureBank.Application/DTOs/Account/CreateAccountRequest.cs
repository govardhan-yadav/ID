using SecureBank.Domain.Enums;

namespace SecureBank.Application.DTOs.Account
{
    public class CreateAccountRequest
    {
        public AccountType AccountType { get; set; }
        public decimal InitialDeposit { get; set; }
    }
}
