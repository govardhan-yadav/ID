using System;

namespace SecureBank.Application.DTOs.Transfer
{
    public class TransferResponse
    {
        public Guid TransactionId { get; set; }
        public string TransactionReference { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public decimal BalanceAfter { get; set; }
        public DateTime Timestamp { get; set; }
    }
}
