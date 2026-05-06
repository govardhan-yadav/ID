using System.Collections.Generic;
using System.Threading.Tasks;
using SecureBank.Application.DTOs.Admin;
using SecureBank.Application.DTOs.Common;

namespace SecureBank.Application.Interfaces
{
    public interface IAdminService
    {
        Task<ApiResponse<List<UserDto>>> GetAllUsersAsync();
        Task<ApiResponse<bool>> ToggleUserStatusAsync(string userId);
    }
}
