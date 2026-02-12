using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using JobPortal.API.Data;
using JobPortal.API.Models;
using JobPortal.API.DTOs;
using System.Security.Claims;

namespace JobPortal.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Recruiter")]
    public class RecruiterController : ControllerBase
    {
        private readonly JobPortalDbContext _context;

        public RecruiterController(JobPortalDbContext context)
        {
            _context = context;
        }

        [HttpPost("post-job")]
        public async Task<IActionResult> PostJob(CreateJobDto dto)
        {
            var username = User.Identity.Name;
            var recruiter = await _context.Recruiters.FirstOrDefaultAsync(r => r.Username == username);
            
            if (recruiter == null || !recruiter.IsActive)
                return BadRequest("Only active recruiters can post jobs.");

            var job = new Job
            {
                Title = dto.Title,
                Location = dto.Location,
                YearsOfExperienceRequired = dto.YearsOfExperienceRequired,
                Description = dto.Description,
                MandatorySkills = dto.MandatorySkills,
                RecruiterId = recruiter.Id
            };

            _context.Jobs.Add(job);
            await _context.SaveChangesAsync();
            return Ok("Job posted successfully.");
        }

        [HttpGet("my-jobs")]
        public async Task<ActionResult<IEnumerable<JobResponseDto>>> GetMyJobs()
        {
            var username = User.Identity.Name;
            var recruiter = await _context.Recruiters.FirstOrDefaultAsync(r => r.Username == username);
            
            if (recruiter == null) return Unauthorized();

            var jobs = await _context.Jobs
                .Where(j => j.RecruiterId == recruiter.Id)
                .Select(j => new JobResponseDto
                {
                    Id = j.Id,
                    Title = j.Title,
                    Location = j.Location,
                    YearsOfExperienceRequired = j.YearsOfExperienceRequired,
                    Description = j.Description,
                    MandatorySkills = j.MandatorySkills,
                    CompanyName = recruiter.CompanyName
                }).ToListAsync();

            return jobs;
        }

        [HttpPut("edit-job/{id}")]
        public async Task<IActionResult> EditJob(int id, CreateJobDto dto)
        {
            var username = User.Identity.Name;
            var recruiter = await _context.Recruiters.FirstOrDefaultAsync(r => r.Username == username);
            var job = await _context.Jobs.FindAsync(id);

            if (job == null || recruiter == null || job.RecruiterId != recruiter.Id)
                return Unauthorized();

            job.Title = dto.Title;
            job.Location = dto.Location;
            job.YearsOfExperienceRequired = dto.YearsOfExperienceRequired;
            job.Description = dto.Description;
            job.MandatorySkills = dto.MandatorySkills;

            await _context.SaveChangesAsync();
            return Ok("Job updated.");
        }

        [HttpDelete("delete-job/{id}")]
        public async Task<IActionResult> DeleteJob(int id)
        {
            var username = User.Identity.Name;
            var recruiter = await _context.Recruiters.FirstOrDefaultAsync(r => r.Username == username);
            var job = await _context.Jobs.FindAsync(id);

            if (job == null || recruiter == null || job.RecruiterId != recruiter.Id)
                return Unauthorized();

            _context.Jobs.Remove(job);
            await _context.SaveChangesAsync();
            return Ok("Job deleted.");
        }

        [HttpGet("job-applicants/{jobId}")]
        public async Task<ActionResult<IEnumerable<ApplicantResponseDto>>> GetJobApplicants(int jobId)
        {
            var username = User.Identity.Name;
            var recruiter = await _context.Recruiters.FirstOrDefaultAsync(r => r.Username == username);
            
            if (recruiter == null) return Unauthorized();

            // Verify the job belongs to this recruiter
            var job = await _context.Jobs.FindAsync(jobId);
            if (job == null || job.RecruiterId != recruiter.Id)
                return Unauthorized();

            var applicants = await _context.Applications
                .Where(a => a.JobId == jobId)
                .Include(a => a.Applicant)
                .Select(a => new ApplicantResponseDto
                {
                    ApplicationId = a.Id,
                    ApplicantId = a.ApplicantId,
                    FullName = a.Applicant.FullName,
                    Email = a.Applicant.Email,
                    CurrentJobTitle = a.Applicant.CurrentJobTitle,
                    CurrentCompany = a.Applicant.CurrentCompany,
                    YearsOfExperience = a.Applicant.YearsOfExperience,
                    Skills = a.Applicant.Skills,
                    LinkedInURL = a.Applicant.LinkedInURL,
                    ResumeUrl = a.Applicant.ResumeUrl,
                    AppliedDate = a.AppliedDate,
                    Status = a.Status
                })
                .OrderByDescending(a => a.AppliedDate)
                .ToListAsync();

            return applicants;
        }

        [HttpGet("profile")]
        public async Task<ActionResult<RecruiterProfileDto>> GetProfile()
        {
            var username = User.Identity.Name;
            var recruiter = await _context.Recruiters.FirstOrDefaultAsync(r => r.Username == username);

            if (recruiter == null) return NotFound();

            return new RecruiterProfileDto
            {
                Id = recruiter.Id,
                CompanyName = recruiter.CompanyName,
                CompanyType = recruiter.CompanyType,
                ContactNumber = recruiter.ContactNumber,
                OfficialEmail = recruiter.OfficialEmail,
                BusinessRegistrationNumber = recruiter.BusinessRegistrationNumber,
                PANNumber = recruiter.PANNumber,
                RegisteredAddress = recruiter.RegisteredAddress,
                Country = recruiter.Country,
                State = recruiter.State,
                City = recruiter.City,
                WebsiteURL = recruiter.WebsiteURL,
                Username = recruiter.Username
            };
        }

        [HttpPut("profile")]
        public async Task<IActionResult> UpdateProfile(UpdateRecruiterProfileDto dto)
        {
            var username = User.Identity.Name;
            var recruiter = await _context.Recruiters.FirstOrDefaultAsync(r => r.Username == username);

            if (recruiter == null) return NotFound();

            recruiter.CompanyName = dto.CompanyName;
            recruiter.CompanyType = dto.CompanyType;
            recruiter.ContactNumber = dto.ContactNumber;
            recruiter.OfficialEmail = dto.OfficialEmail;
            recruiter.BusinessRegistrationNumber = dto.BusinessRegistrationNumber;
            recruiter.PANNumber = dto.PANNumber;
            recruiter.RegisteredAddress = dto.RegisteredAddress;
            recruiter.Country = dto.Country;
            recruiter.State = dto.State;
            recruiter.City = dto.City;
            recruiter.WebsiteURL = dto.WebsiteURL;

            await _context.SaveChangesAsync();
            return Ok("Profile updated successfully.");
        }
    }
}
