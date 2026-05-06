using System;
using System.Threading.Tasks;
using SecureBank.Application.DTOs.Common;
using SecureBank.Application.DTOs.Transfer;

namespace SecureBank.Application.Interfaces
{
    public interface ITransferService
    {
        Task<ApiResponse<TransferResponse>> ExecuteTransferAsync(Guid userId, TransferRequest request);
        Task<ApiResponse<TransferResponse>> GetTransferReceiptAsync(Guid userId, Guid transactionId);
    }
}
