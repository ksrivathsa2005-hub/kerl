using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using JobPortal.API.Data;
using JobPortal.API.Models;
using JobPortal.API.DTOs;
using JobPortal.API.Services;

namespace JobPortal.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class AdminController : ControllerBase
    {
        private readonly JobPortalDbContext _context;
        private readonly IEmailService _emailService;

        public AdminController(JobPortalDbContext context, IEmailService emailService)
        {
            _context = context;
            _emailService = emailService;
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
                    IsActive = r.IsActive,
                    CompanyType = r.CompanyType,
                    ContactNumber = r.ContactNumber,
                    CreatedDate = r.CreatedDate,
                    VerifiedDate = r.VerifiedDate
                }).ToListAsync();
        }

        [HttpPost("activate-recruiter/{id}")]
        public async Task<IActionResult> ActivateRecruiter(int id)
        {
            var recruiter = await _context.Recruiters.FindAsync(id);
            if (recruiter == null) return NotFound();

            recruiter.IsActive = true;
            recruiter.VerifiedDate = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            await _emailService.SendRecruiterStatusEmail(recruiter.OfficialEmail, recruiter.CompanyName, true);
            return Ok("Recruiter activated successfully.");
        }

        [HttpPost("suspend-recruiter/{id}")]
        public async Task<IActionResult> SuspendRecruiter(int id)
        {
            var recruiter = await _context.Recruiters.FindAsync(id);
            if (recruiter == null) return NotFound();

            recruiter.IsActive = false;
            await _context.SaveChangesAsync();

            await _emailService.SendRecruiterStatusEmail(recruiter.OfficialEmail, recruiter.CompanyName, false);
            return Ok("Recruiter suspended successfully.");
        }

        [HttpPost("toggle-recruiter/{id}")]
        public async Task<IActionResult> ToggleRecruiter(int id)
        {
            var recruiter = await _context.Recruiters.FindAsync(id);
            if (recruiter == null) return NotFound();

            recruiter.IsActive = !recruiter.IsActive;
            if (recruiter.IsActive) recruiter.VerifiedDate = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            await _emailService.SendRecruiterStatusEmail(recruiter.OfficialEmail, recruiter.CompanyName, recruiter.IsActive);
            return Ok($"Recruiter accessibility toggled to {recruiter.IsActive}");
        }

        [HttpGet("applicants")]
        public async Task<ActionResult<IEnumerable<AdminApplicantDto>>> GetApplicants()
        {
            return await _context.Applicants
                .Select(a => new AdminApplicantDto
                {
                    Id = a.Id,
                    FullName = a.FullName,
                    Email = a.Email,
                    CurrentJobTitle = a.CurrentJobTitle,
                    Skills = a.Skills,
                    ApplicationCount = a.Applications.Count,
                    CreatedDate = a.CreatedDate
                }).ToListAsync();
        }

        [HttpGet("jobs")]
        public async Task<ActionResult<IEnumerable<AdminJobDto>>> GetJobs()
        {
            return await _context.Jobs
                .Include(j => j.Recruiter)
                .Select(j => new AdminJobDto
                {
                    Id = j.Id,
                    Title = j.Title,
                    Location = j.Location,
                    CompanyName = j.Recruiter.CompanyName,
                    RecruiterEmail = j.Recruiter.OfficialEmail,
                    ApplicantCount = j.Applications.Count,
                    IsApproved = j.IsApproved,
                    PostedDate = j.PostedDate,
                    ApprovedDate = j.ApprovedDate
                }).OrderByDescending(j => j.PostedDate).ToListAsync();
        }

        [HttpPost("approve-job/{id}")]
        public async Task<IActionResult> ApproveJob(int id)
        {
            var job = await _context.Jobs.Include(j => j.Recruiter).FirstOrDefaultAsync(j => j.Id == id);
            if (job == null) return NotFound();

            job.IsApproved = true;
            job.ApprovedDate = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            await _emailService.SendJobApprovalEmail(job.Recruiter.OfficialEmail, job.Recruiter.CompanyName, job.Title, true);
            return Ok("Job approved successfully.");
        }

        [HttpPost("reject-job/{id}")]
        public async Task<IActionResult> RejectJob(int id, [FromBody] string? reason)
        {
            var job = await _context.Jobs.Include(j => j.Recruiter).FirstOrDefaultAsync(j => j.Id == id);
            if (job == null) return NotFound();

            _context.Jobs.Remove(job);
            await _context.SaveChangesAsync();

            await _emailService.SendJobApprovalEmail(job.Recruiter.OfficialEmail, job.Recruiter.CompanyName, job.Title, false, reason);
            return Ok("Job rejected and removed.");
        }

        [HttpGet("verifications")]
        public async Task<ActionResult<IEnumerable<AdminVerificationDto>>> GetVerifications()
        {
            return await _context.Recruiters
                .Select(r => new AdminVerificationDto
                {
                    Id = r.Id,
                    CompanyName = r.CompanyName,
                    OfficialEmail = r.OfficialEmail,
                    BusinessRegistrationNumber = r.BusinessRegistrationNumber,
                    PANNumber = r.PANNumber,
                    CompanyType = r.CompanyType,
                    IsActive = r.IsActive,
                    CreatedDate = r.CreatedDate,
                    VerifiedDate = r.VerifiedDate
                }).OrderByDescending(r => r.CreatedDate).ToListAsync();
        }

        [HttpGet("dashboard-stats")]
        public async Task<ActionResult<DashboardStatsDto>> GetDashboardStats()
        {
            var stats = new DashboardStatsDto
            {
                TotalRecruiters = await _context.Recruiters.CountAsync(),
                TotalApplicants = await _context.Applicants.CountAsync(),
                TotalJobs = await _context.Jobs.CountAsync(),
                PendingVerifications = await _context.Recruiters.CountAsync(r => !r.IsActive),
                PendingJobApprovals = await _context.Jobs.CountAsync(j => !j.IsApproved),
                TotalApplications = await _context.Applications.CountAsync(),
                ActiveRecruiters = await _context.Recruiters.CountAsync(r => r.IsActive)
            };
            return Ok(stats);
        }

        [HttpGet("recent-activity")]
        public async Task<ActionResult<IEnumerable<RecentActivityDto>>> GetRecentActivity(int count = 10)
        {
            var recentApplications = await _context.Applications
                .Include(a => a.Applicant)
                .Include(a => a.Job)
                .OrderByDescending(a => a.AppliedDate)
                .Take(count)
                .Select(a => new RecentActivityDto
                {
                    Type = "application",
                    Title = $"New Application",
                    Description = $"{a.Applicant.FullName} applied for {a.Job.Title}",
                    Timestamp = a.AppliedDate
                }).ToListAsync();

            var recentVerifications = await _context.Recruiters
                .Where(r => r.VerifiedDate != null)
                .OrderByDescending(r => r.VerifiedDate)
                .Take(count)
                .Select(r => new RecentActivityDto
                {
                    Type = "verification",
                    Title = "Recruiter Verified",
                    Description = $"{r.CompanyName} was verified",
                    Timestamp = r.VerifiedDate!.Value
                }).ToListAsync();

            var recentJobs = await _context.Jobs
                .Include(j => j.Recruiter)
                .OrderByDescending(j => j.PostedDate)
                .Take(count)
                .Select(j => new RecentActivityDto
                {
                    Type = "job_posted",
                    Title = "New Job Posted",
                    Description = $"{j.Recruiter.CompanyName} posted {j.Title}",
                    Timestamp = j.PostedDate
                }).ToListAsync();

            var allActivity = recentApplications
                .Concat(recentVerifications)
                .Concat(recentJobs)
                .OrderByDescending(a => a.Timestamp)
                .Take(count)
                .ToList();

            return Ok(allActivity);
        }
    }
}
