using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using JobPortal.API.Data;
using JobPortal.API.Models;
using JobPortal.API.DTOs;

namespace JobPortal.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class AdminController : ControllerBase
    {
        private readonly JobPortalDbContext _context;

        public AdminController(JobPortalDbContext context)
        {
            _context = context;
        }

        [HttpGet("recruiters")]
        public async Task<ActionResult<IEnumerable<RecruiterListDto>>> GetRecruiters()
        {
            return await _context.Recruiters
                .Select(r => new RecruiterListDto
                {
                    Id = r.Id,
                    CompanyName = r.CompanyName,
                    OfficialEmail = r.OfficialEmail,
                    IsActive = r.IsActive
                }).ToListAsync();
        }

        [HttpPost("toggle-recruiter/{id}")]
        public async Task<IActionResult> ToggleRecruiter(int id)
        {
            var recruiter = await _context.Recruiters.FindAsync(id);
            if (recruiter == null) return NotFound();

            recruiter.IsActive = !recruiter.IsActive;
            await _context.SaveChangesAsync();
            return Ok($"Recruiter accessibility toggled to {recruiter.IsActive}");
        }

        [HttpGet("dashboard-stats")]
        public async Task<IActionResult> GetDashboardStats()
        {
            var stats = new
            {
                TotalRecruiters = await _context.Recruiters.CountAsync(),
                TotalApplicants = await _context.Applicants.CountAsync(),
                TotalJobs = await _context.Jobs.CountAsync()
            };
            return Ok(stats);
        }
    }
}
