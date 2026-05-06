using System;
using SecureBank.Domain.Enums;

namespace SecureBank.Application.DTOs.Transaction
{
    public class TransactionSearchRequest
    {
        public Guid? AccountId { get; set; }
        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public decimal? MinAmount { get; set; }
        public decimal? MaxAmount { get; set; }
        public TransactionType? Type { get; set; }
        public string? Keyword { get; set; }
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 10;
        public string SortBy { get; set; } = "DateDesc"; // DateAsc, DateDesc, AmountAsc, AmountDesc
    }
}
