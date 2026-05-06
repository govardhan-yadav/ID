using System.Threading.Tasks;
using SecureBank.Application.DTOs.Auth;
using SecureBank.Application.DTOs.Common;

namespace SecureBank.Application.Interfaces
{
    public interface IAuthService
    {
        Task<ApiResponse<AuthResponse>> RegisterAsync(RegisterRequest request);
        Task<ApiResponse<AuthResponse>> LoginAsync(LoginRequest request);
        Task<ApiResponse<AuthResponse>> RefreshTokenAsync(RefreshTokenRequest request);
        Task<ApiResponse<string>> ForgotPasswordAsync(ForgotPasswordRequest request);
        Task<ApiResponse<string>> ResetPasswordAsync(ResetPasswordRequest request);
        Task<ApiResponse<string>> LogoutAsync(string userId);
    }
}
