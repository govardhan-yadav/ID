using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using SecureBank.Application.DTOs.Account;
using SecureBank.Application.DTOs.Common;
using SecureBank.Domain.Enums;

namespace SecureBank.Application.Interfaces
{
    public interface IAccountService
    {
        Task<ApiResponse<AccountResponse>> CreateAccountAsync(Guid userId, CreateAccountRequest request);
        Task<ApiResponse<List<AccountResponse>>> GetUserAccountsAsync(Guid userId);
        Task<ApiResponse<AccountResponse>> GetAccountDetailsAsync(Guid userId, Guid accountId);
        Task<ApiResponse<bool>> UpdateAccountStatusAsync(Guid accountId, AccountStatus status);
    }
}
