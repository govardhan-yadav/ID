using System;
using SecureBank.Domain.Enums;

namespace SecureBank.Application.DTOs.Transaction
{
    public class TransactionResponse
    {
        public Guid Id { get; set; }
        public string TransactionReference { get; set; } = string.Empty;
        public Guid AccountId { get; set; }
        public TransactionType Type { get; set; }
        public decimal Amount { get; set; }
        public decimal BalanceAfter { get; set; }
        public string Description { get; set; } = string.Empty;
        public TransactionStatus Status { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
