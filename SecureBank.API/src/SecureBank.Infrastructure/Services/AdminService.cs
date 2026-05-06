using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using SecureBank.Application.DTOs.Admin;
using SecureBank.Application.DTOs.Common;
using SecureBank.Application.Interfaces;
using SecureBank.Domain.Entities;

namespace SecureBank.Infrastructure.Services
{
    public class AdminService : IAdminService
    {
        private readonly UserManager<ApplicationUser> _userManager;

        public AdminService(UserManager<ApplicationUser> userManager)
        {
            _userManager = userManager;
        }

        public async Task<ApiResponse<List<UserDto>>> GetAllUsersAsync()
        {
            var users = await _userManager.Users
                .Select(u => new UserDto
                {
                    Id = u.Id.ToString(),
                    FirstName = u.FirstName,
                    LastName = u.LastName,
                    Email = u.Email ?? string.Empty,
                    IsActive = u.IsActive,
                    CreatedAt = u.CreatedAt
                })
                .ToListAsync();

            return ApiResponse<List<UserDto>>.SuccessResponse(users);
        }

        public async Task<ApiResponse<bool>> ToggleUserStatusAsync(string userId)
        {
            var user = await _userManager.FindByIdAsync(userId);
            if (user == null)
                return ApiResponse<bool>.ErrorResponse("User not found");

            user.IsActive = !user.IsActive;
            await _userManager.UpdateAsync(user);

            return ApiResponse<bool>.SuccessResponse(user.IsActive, $"User status changed to {(user.IsActive ? "Active" : "Inactive")}");
        }
    }
}
