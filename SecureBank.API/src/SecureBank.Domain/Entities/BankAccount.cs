using System;
using System.Collections.Generic;
using SecureBank.Domain.Common;
using SecureBank.Domain.Enums;

namespace SecureBank.Domain.Entities
{
    public class BankAccount : AuditableEntity
    {
        public string AccountNumber { get; set; } = string.Empty;
        public Guid UserId { get; set; }
        public ApplicationUser User { get; set; } = null!;
        public AccountType AccountType { get; set; }
        public decimal Balance { get; set; }
        public decimal MinimumBalance { get; set; }
        public AccountStatus Status { get; set; } = AccountStatus.Active;

        public ICollection<Transaction> Transactions { get; set; } = new List<Transaction>();
    }
}
