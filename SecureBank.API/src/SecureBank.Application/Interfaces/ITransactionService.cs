using System;
using System.Threading.Tasks;
using SecureBank.Application.DTOs.Common;
using SecureBank.Application.DTOs.Transaction;

namespace SecureBank.Application.Interfaces
{
    public interface ITransactionService
    {
        Task<ApiResponse<PagedResult<TransactionResponse>>> GetTransactionsAsync(Guid userId, TransactionSearchRequest request);
        Task<ApiResponse<TransactionResponse>> GetTransactionByIdAsync(Guid userId, Guid transactionId);
        Task<byte[]> ExportTransactionsToCsvAsync(Guid userId, TransactionSearchRequest request);
    }
}
