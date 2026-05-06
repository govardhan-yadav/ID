using System;
using SecureBank.Domain.Enums;

namespace SecureBank.Application.DTOs.Account
{
    public class AccountResponse
    {
        public Guid Id { get; set; }
        public string AccountNumber { get; set; } = string.Empty;
        public AccountType AccountType { get; set; }
        public decimal Balance { get; set; }
        public decimal MinimumBalance { get; set; }
        public AccountStatus Status { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
