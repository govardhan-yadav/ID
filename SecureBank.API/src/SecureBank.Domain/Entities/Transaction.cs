using System;
using SecureBank.Domain.Common;
using SecureBank.Domain.Enums;

namespace SecureBank.Domain.Entities
{
    public class Transaction : AuditableEntity
    {
        public string TransactionReference { get; set; } = string.Empty;
        public Guid AccountId { get; set; }
        public BankAccount Account { get; set; } = null!;
        public TransactionType Type { get; set; }
        public decimal Amount { get; set; }
        public decimal BalanceAfter { get; set; }
        public string Description { get; set; } = string.Empty;
        public TransactionStatus Status { get; set; } = TransactionStatus.Completed;
        public Guid? RelatedTransactionId { get; set; }
    }
}
