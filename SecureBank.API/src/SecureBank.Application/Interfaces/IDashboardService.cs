using System;
using System.Threading.Tasks;
using SecureBank.Application.DTOs.Common;
using SecureBank.Application.DTOs.Dashboard;

namespace SecureBank.Application.Interfaces
{
    public interface IDashboardService
    {
        Task<ApiResponse<DashboardSummaryResponse>> GetSummaryAsync(Guid userId);
        Task<ApiResponse<DashboardChartsResponse>> GetChartsDataAsync(Guid userId);
    }
}
