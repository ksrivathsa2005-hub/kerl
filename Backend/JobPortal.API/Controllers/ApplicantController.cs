using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using JobPortal.API.Data;
using JobPortal.API.Models;
using JobPortal.API.DTOs;
using JobPortal.API.Services;
using System.Security.Claims;

namespace JobPortal.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Applicant")]
    public class ApplicantController : ControllerBase
    {
        private readonly JobPortalDbContext _context;
        private readonly IEmailService _emailService;

        public ApplicantController(JobPortalDbContext context, IEmailService emailService)
        {
            _context = context;
            _emailService = emailService;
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
                CompanyName = job.Recruiter.CompanyName,
                JobType = job.JobType,
                WorkMode = job.WorkMode,
                ApplicantCount = await _context.Applications.CountAsync(a => a.JobId == id),
                PostedDate = job.PostedDate,
                IsApproved = job.IsApproved
            };
        }

        [HttpGet("search-jobs")]
        [AllowAnonymous]
        public async Task<ActionResult<IEnumerable<JobResponseDto>>> SearchJobs(
            string? role, double? experience, string? company, string? location,
            string? jobType, string? workMode, string? sortBy, int page = 1, int pageSize = 20)
        {
            var query = _context.Jobs.Include(j => j.Recruiter)
                .Where(j => j.IsApproved)
                .AsQueryable();

            if (!string.IsNullOrEmpty(role))
                query = query.Where(j => j.Title.Contains(role));
            
            if (experience.HasValue)
                query = query.Where(j => j.YearsOfExperienceRequired <= experience.Value);

            if (!string.IsNullOrEmpty(company))
                query = query.Where(j => j.Recruiter.CompanyName.Contains(company));

            if (!string.IsNullOrEmpty(location))
                query = query.Where(j => j.Location.Contains(location));

            if (!string.IsNullOrEmpty(jobType))
                query = query.Where(j => j.JobType == jobType);

            if (!string.IsNullOrEmpty(workMode))
                query = query.Where(j => j.WorkMode == workMode);

            // Sorting
            query = sortBy switch
            {
                "date" => query.OrderByDescending(j => j.PostedDate),
                "experience" => query.OrderBy(j => j.YearsOfExperienceRequired),
                _ => query.OrderByDescending(j => j.PostedDate)
            };

            var total = await query.CountAsync();
            var jobs = await query
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(j => new JobResponseDto
                {
                    Id = j.Id,
                    Title = j.Title,
                    Location = j.Location,
                    YearsOfExperienceRequired = j.YearsOfExperienceRequired,
                    Description = j.Description,
                    MandatorySkills = j.MandatorySkills,
                    CompanyName = j.Recruiter.CompanyName,
                    JobType = j.JobType,
                    WorkMode = j.WorkMode,
                    ApplicantCount = j.Applications.Count,
                    PostedDate = j.PostedDate,
                    IsApproved = j.IsApproved
                }).ToListAsync();

            Response.Headers.Append("X-Total-Count", total.ToString());
            Response.Headers.Append("X-Page", page.ToString());
            Response.Headers.Append("X-Page-Size", pageSize.ToString());

            return jobs;
        }

        [HttpPost("apply/{jobId}")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> ApplyToJob(int jobId, [FromForm] string? coverLetter, [FromForm] IFormFile? resume)
        {
            var username = User.Identity.Name;
            var applicant = await _context.Applicants.FirstOrDefaultAsync(a => a.Username == username);
            if (applicant == null) return Unauthorized();

            if (await _context.Applications.AnyAsync(a => a.JobId == jobId && a.ApplicantId == applicant.Id))
                return BadRequest("You have already applied for this job.");

            string? resumeUrl = null;

            // Handle resume upload
            if (resume != null && resume.Length > 0)
            {
                var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
                if (!Directory.Exists(uploadsFolder))
                    Directory.CreateDirectory(uploadsFolder);

                var uniqueFileName = Guid.NewGuid().ToString() + "_" + resume.FileName;
                var filePath = Path.Combine(uploadsFolder, uniqueFileName);

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await resume.CopyToAsync(stream);
                }
                resumeUrl = $"/uploads/{uniqueFileName}";
            }
            else if (!string.IsNullOrEmpty(applicant.ResumeUrl))
            {
                // Use profile resume if no new one uploaded
                resumeUrl = applicant.ResumeUrl;
            }

            if (string.IsNullOrEmpty(resumeUrl))
                return BadRequest("Resume is mandatory for applying to a job.");

            var application = new Application
            {
                JobId = jobId,
                ApplicantId = applicant.Id,
                CoverLetter = coverLetter,
                ResumeUrl = resumeUrl
            };

            _context.Applications.Add(application);
            await _context.SaveChangesAsync();

            // Send confirmation email
            var job = await _context.Jobs.Include(j => j.Recruiter).FirstOrDefaultAsync(j => j.Id == jobId);
            if (job != null)
            {
                await _emailService.SendApplicationStatusEmail(
                    applicant.Email, applicant.FullName, job.Title, job.Recruiter.CompanyName, "Applied"
                );
            }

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
                .Include(a => a.Job).ThenInclude(j => j.Recruiter)
                .Select(a => new AppliedJobDto
                {
                    ApplicationId = a.Id,
                    JobId = a.JobId,
                    JobTitle = a.Job.Title,
                    CompanyName = a.Job.Recruiter.CompanyName,
                    Location = a.Job.Location,
                    Status = a.Status,
                    AppliedDate = a.AppliedDate,
                    StatusChangedDate = a.StatusChangedDate
                }).OrderByDescending(a => a.AppliedDate).ToListAsync();
        }

        // Saved Jobs
        [HttpGet("saved-jobs")]
        public async Task<ActionResult<IEnumerable<SavedJobDto>>> GetSavedJobs()
        {
            var username = User.Identity.Name;
            var applicant = await _context.Applicants.FirstOrDefaultAsync(a => a.Username == username);
            if (applicant == null) return Unauthorized();

            return await _context.SavedJobs
                .Where(s => s.ApplicantId == applicant.Id)
                .Include(s => s.Job).ThenInclude(j => j.Recruiter)
                .Select(s => new SavedJobDto
                {
                    Id = s.Id,
                    JobId = s.JobId,
                    Title = s.Job.Title,
                    Location = s.Job.Location,
                    CompanyName = s.Job.Recruiter.CompanyName,
                    JobType = s.Job.JobType,
                    WorkMode = s.Job.WorkMode,
                    YearsOfExperienceRequired = s.Job.YearsOfExperienceRequired,
                    MandatorySkills = s.Job.MandatorySkills,
                    SavedDate = s.SavedDate
                }).OrderByDescending(s => s.SavedDate).ToListAsync();
        }

        [HttpPost("save-job/{jobId}")]
        public async Task<IActionResult> SaveJob(int jobId)
        {
            var username = User.Identity.Name;
            var applicant = await _context.Applicants.FirstOrDefaultAsync(a => a.Username == username);
            if (applicant == null) return Unauthorized();

            if (await _context.SavedJobs.AnyAsync(s => s.ApplicantId == applicant.Id && s.JobId == jobId))
                return BadRequest("Job already saved.");

            var savedJob = new SavedJob
            {
                ApplicantId = applicant.Id,
                JobId = jobId
            };

            _context.SavedJobs.Add(savedJob);
            await _context.SaveChangesAsync();
            return Ok("Job saved.");
        }

        [HttpDelete("unsave-job/{jobId}")]
        public async Task<IActionResult> UnsaveJob(int jobId)
        {
            var username = User.Identity.Name;
            var applicant = await _context.Applicants.FirstOrDefaultAsync(a => a.Username == username);
            if (applicant == null) return Unauthorized();

            var savedJob = await _context.SavedJobs
                .FirstOrDefaultAsync(s => s.ApplicantId == applicant.Id && s.JobId == jobId);

            if (savedJob == null) return NotFound();

            _context.SavedJobs.Remove(savedJob);
            await _context.SaveChangesAsync();
            return Ok("Job unsaved.");
        }

        [HttpGet("saved-job-ids")]
        public async Task<ActionResult<IEnumerable<int>>> GetSavedJobIds()
        {
            var username = User.Identity.Name;
            var applicant = await _context.Applicants.FirstOrDefaultAsync(a => a.Username == username);
            if (applicant == null) return Unauthorized();

            return await _context.SavedJobs
                .Where(s => s.ApplicantId == applicant.Id)
                .Select(s => s.JobId)
                .ToListAsync();
        }

        // Job Interests Management
        [HttpGet("job-interests")]
        public async Task<ActionResult<object>> GetJobInterests()
        {
            var username = User.Identity.Name;
            var applicant = await _context.Applicants.FirstOrDefaultAsync(a => a.Username == username);
            if (applicant == null) return Unauthorized();

            var interests = applicant.JobInterests?.Split(", ").Where(s => !string.IsNullOrWhiteSpace(s)).ToList() ?? new List<string>();
            
            return new
            {
                jobInterests = interests,
                receiveNotifications = applicant.ReceiveJobNotifications ?? true
            };
        }

        [HttpPut("job-interests")]
        public async Task<IActionResult> UpdateJobInterests([FromBody] UpdateJobInterestsDto dto)
        {
            var username = User.Identity.Name;
            var applicant = await _context.Applicants.FirstOrDefaultAsync(a => a.Username == username);
            if (applicant == null) return Unauthorized();

            // Store interests as comma-separated string
            applicant.JobInterests = string.Join(", ", dto.JobInterests.Where(s => !string.IsNullOrWhiteSpace(s)));
            applicant.ReceiveJobNotifications = dto.ReceiveNotifications;

            await _context.SaveChangesAsync();
            return Ok(new { message = "Job interests updated successfully." });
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
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> UploadResume(IFormFile file)
        {
            var username = User.Identity.Name;
            var applicant = await _context.Applicants.FirstOrDefaultAsync(a => a.Username == username);
            if (applicant == null) return Unauthorized();

            if (file == null || file.Length == 0)
                return BadRequest("No file uploaded.");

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
