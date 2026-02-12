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
    [Authorize(Roles = "Applicant")]
    public class ApplicantController : ControllerBase
    {
        private readonly JobPortalDbContext _context;

        public ApplicantController(JobPortalDbContext context)
        {
            _context = context;
        }

        [HttpGet("job/{id}")]
        [AllowAnonymous]
        public async Task<ActionResult<JobResponseDto>> GetJobById(int id)
        {
            var job = await _context.Jobs.Include(j => j.Recruiter)
                .FirstOrDefaultAsync(j => j.Id == id);

            if (job == null)
                return NotFound("Job not found.");

            return new JobResponseDto
            {
                Id = job.Id,
                Title = job.Title,
                Location = job.Location,
                YearsOfExperienceRequired = job.YearsOfExperienceRequired,
                Description = job.Description,
                MandatorySkills = job.MandatorySkills,
                CompanyName = job.Recruiter.CompanyName
            };
        }

        [HttpGet("search-jobs")]
        [AllowAnonymous]
        public async Task<ActionResult<IEnumerable<JobResponseDto>>> SearchJobs(string? role, double? experience, string? company)
        {
            var query = _context.Jobs.Include(j => j.Recruiter).AsQueryable();

            if (!string.IsNullOrEmpty(role))
                query = query.Where(j => j.Title.Contains(role));
            
            if (experience.HasValue)
                query = query.Where(j => j.YearsOfExperienceRequired <= experience.Value);

            if (!string.IsNullOrEmpty(company))
                query = query.Where(j => j.Recruiter.CompanyName.Contains(company));

            return await query.Select(j => new JobResponseDto
            {
                Id = j.Id,
                Title = j.Title,
                Location = j.Location,
                YearsOfExperienceRequired = j.YearsOfExperienceRequired,
                Description = j.Description,
                MandatorySkills = j.MandatorySkills,
                CompanyName = j.Recruiter.CompanyName
            }).ToListAsync();
        }

        [HttpPost("apply/{jobId}")]
        public async Task<IActionResult> ApplyToJob(int jobId)
        {
            var username = User.Identity.Name;
            var applicant = await _context.Applicants.FirstOrDefaultAsync(a => a.Username == username);
            if (applicant == null) return Unauthorized();

            if (await _context.Applications.AnyAsync(a => a.JobId == jobId && a.ApplicantId == applicant.Id))
                return BadRequest("You have already applied for this job.");

            var application = new Application
            {
                JobId = jobId,
                ApplicantId = applicant.Id
            };

            _context.Applications.Add(application);
            await _context.SaveChangesAsync();
            return Ok("Application submitted.");
        }

        [HttpGet("my-applications")]
        public async Task<ActionResult<IEnumerable<AppliedJobDto>>> GetMyApplications()
        {
            var username = User.Identity.Name;
            var applicant = await _context.Applicants.FirstOrDefaultAsync(a => a.Username == username);
            if (applicant == null) return Unauthorized();

            return await _context.Applications
                .Where(a => a.ApplicantId == applicant.Id)
                .Select(a => new AppliedJobDto
                {
                    JobId = a.JobId,
                    JobTitle = a.Job.Title,
                    CompanyName = a.Job.Recruiter.CompanyName,
                    Status = a.Status,
                    AppliedDate = a.AppliedDate
                }).ToListAsync();
        }

        [HttpGet("profile")]
        public async Task<ActionResult<ApplicantProfileDto>> GetProfile()
        {
            var username = User.Identity.Name;
            var applicant = await _context.Applicants.FirstOrDefaultAsync(a => a.Username == username);
            if (applicant == null) return Unauthorized();

            return new ApplicantProfileDto
            {
                Id = applicant.Id,
                FullName = applicant.FullName,
                Email = applicant.Email,
                ContactNumber = applicant.ContactNumber,
                LinkedInURL = applicant.LinkedInURL,
                Address = applicant.Address,
                Degree = applicant.Degree,
                College = applicant.College,
                YearOfPassing = applicant.YearOfPassing,
                PercentageCGPA = applicant.PercentageCGPA,
                CurrentJobTitle = applicant.CurrentJobTitle,
                CurrentCompany = applicant.CurrentCompany,
                YearsOfExperience = applicant.YearsOfExperience,
                Skills = applicant.Skills,
                ShortBio = applicant.ShortBio,
                ResumeUrl = applicant.ResumeUrl
            };
        }

        [HttpPut("update-profile")]
        public async Task<IActionResult> UpdateProfile(UpdateApplicantProfileDto dto)
        {
            var username = User.Identity.Name;
            var applicant = await _context.Applicants.FirstOrDefaultAsync(a => a.Username == username);
            if (applicant == null) return Unauthorized();

            applicant.FullName = dto.FullName;
            applicant.Address = dto.Address;
            applicant.ContactNumber = dto.ContactNumber;
            applicant.LinkedInURL = dto.LinkedInURL;
            applicant.Degree = dto.Degree;
            applicant.College = dto.College;
            applicant.YearOfPassing = dto.YearOfPassing;
            applicant.PercentageCGPA = dto.PercentageCGPA;
            applicant.ShortBio = dto.ShortBio;
            applicant.YearsOfExperience = dto.YearsOfExperience;
            applicant.CurrentJobTitle = dto.CurrentJobTitle;
            applicant.CurrentCompany = dto.CurrentCompany;
            applicant.Skills = dto.Skills;

            await _context.SaveChangesAsync();
            return Ok("Profile updated.");
        }

        [HttpPost("upload-resume")]
        public async Task<IActionResult> UploadResume(IFormFile file)
        {
            var username = User.Identity.Name;
            var applicant = await _context.Applicants.FirstOrDefaultAsync(a => a.Username == username);
            if (applicant == null) return Unauthorized();

            if (file == null || file.Length == 0)
                return BadRequest("No file uploaded.");

            // Create uploads directory if it doesn't exist
            var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
            if (!Directory.Exists(uploadsFolder))
                Directory.CreateDirectory(uploadsFolder);

            var uniqueFileName = Guid.NewGuid().ToString() + "_" + file.FileName;
            var filePath = Path.Combine(uploadsFolder, uniqueFileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            var fileUrl = $"/uploads/{uniqueFileName}";
            applicant.ResumeUrl = fileUrl;
            await _context.SaveChangesAsync();

            return Ok(new { url = fileUrl });
        }
    }
}
