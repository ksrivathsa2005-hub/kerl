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
    [Authorize(Roles = "Recruiter")]
    public class RecruiterController : ControllerBase
    {
        private readonly JobPortalDbContext _context;
        private readonly IEmailService _emailService;

        public RecruiterController(JobPortalDbContext context, IEmailService emailService)
        {
            _context = context;
            _emailService = emailService;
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
                JobType = dto.JobType,
                WorkMode = dto.WorkMode,
                RecruiterId = recruiter.Id,
                IsApproved = true, // Auto-approve for now
                PostedDate = DateTime.UtcNow
            };

            _context.Jobs.Add(job);
            await _context.SaveChangesAsync();

            // Send notifications to applicants with matching job interests (background task)
            #pragma warning disable CS4014
            SendJobNotificationsAsync(job);
            #pragma warning restore CS4014

            return Ok(new { message = "Job posted successfully.", jobId = job.Id });
        }

        private async Task SendJobNotificationsAsync(Job job)
        {
            try
            {
                Console.WriteLine($"[Job Notification] Started processing notifications for job ID: {job.Id}");

                // Reload job with recruiter info
                job = await _context.Jobs.Include(j => j.Recruiter)
                    .FirstOrDefaultAsync(j => j.Id == job.Id);

                if (job == null)
                {
                    Console.WriteLine("[Job Notification] Job not found after reload");
                    return;
                }

                Console.WriteLine($"[Job Notification] Job Title: {job.Title}, Recruiter: {job.Recruiter?.CompanyName}");

                // Parse job mandatory skills
                var jobSkills = job.MandatorySkills
                    .Split(',')
                    .Select(s => s.Trim().ToLower())
                    .Where(s => !string.IsNullOrWhiteSpace(s))
                    .ToList();

                Console.WriteLine($"[Job Notification] Job Skills: {string.Join(", ", jobSkills)}");

                if (!jobSkills.Any())
                {
                    Console.WriteLine("[Job Notification] No job skills found, skipping notifications");
                    return;
                }

                // Find applicants with matching job interests and notification enabled
                var matchingApplicants = await _context.Applicants
                    .Where(a => !string.IsNullOrEmpty(a.JobInterests) && 
                                (a.ReceiveJobNotifications == null || a.ReceiveJobNotifications == true))
                    .ToListAsync();

                Console.WriteLine($"[Job Notification] Found {matchingApplicants.Count} applicants with interests");

                var applicantsToNotify = new List<Applicant>();
                
                foreach (var applicant in matchingApplicants)
                {
                    var applicantSkills = applicant.JobInterests
                        .Split(',')
                        .Select(s => s.Trim().ToLower())
                        .Where(s => !string.IsNullOrWhiteSpace(s))
                        .ToList();

                    Console.WriteLine($"[Job Notification] Applicant {applicant.FullName} interests: {string.Join(", ", applicantSkills)}");

                    // Check if there's any overlap
                    if (applicantSkills.Any(skill => jobSkills.Any(jobSkill => 
                        jobSkill.Contains(skill) || skill.Contains(jobSkill))))
                    {
                        Console.WriteLine($"[Job Notification] Match found for {applicant.FullName}");
                        applicantsToNotify.Add(applicant);
                    }
                }

                Console.WriteLine($"[Job Notification] Total applicants to notify: {applicantsToNotify.Count}");

                // Send emails to matching applicants
                foreach (var applicant in applicantsToNotify)
                {
                    try
                    {
                        Console.WriteLine($"[Job Notification] Sending email to {applicant.Email}");
                        await _emailService.SendJobNotificationEmail(
                            applicant.Email,
                            applicant.FullName,
                            job.Title,
                            job.Recruiter.CompanyName,
                            job.Location,
                            job.MandatorySkills
                        );
                        Console.WriteLine($"[Job Notification] Email sent successfully to {applicant.Email}");
                    }
                    catch (Exception ex)
                    {
                        Console.WriteLine($"[Job Notification] Error sending notification to {applicant.Email}: {ex.Message}");
                        Console.WriteLine($"[Job Notification] Stack trace: {ex.StackTrace}");
                    }
                }

                Console.WriteLine("[Job Notification] Completed processing notifications");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[Job Notification] Error in SendJobNotificationsAsync: {ex.Message}");
                Console.WriteLine($"[Job Notification] Stack trace: {ex.StackTrace}");
            }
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
                    CompanyName = recruiter.CompanyName,
                    JobType = j.JobType,
                    WorkMode = j.WorkMode,
                    ApplicantCount = j.Applications.Count,
                    PostedDate = j.PostedDate,
                    IsApproved = j.IsApproved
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
            job.JobType = dto.JobType;
            job.WorkMode = dto.WorkMode;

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
                    ApplicationResumeUrl = a.ResumeUrl,
                    CoverLetter = a.CoverLetter,
                    AppliedDate = a.AppliedDate,
                    Status = a.Status,
                    StatusChangedDate = a.StatusChangedDate
                })
                .OrderByDescending(a => a.AppliedDate)
                .ToListAsync();

            return applicants;
        }

        [HttpPut("application/{applicationId}/status")]
        public async Task<IActionResult> UpdateApplicationStatus(int applicationId, UpdateApplicationStatusDto dto)
        {
            var username = User.Identity.Name;
            var recruiter = await _context.Recruiters.FirstOrDefaultAsync(r => r.Username == username);
            if (recruiter == null) return Unauthorized();

            var application = await _context.Applications
                .Include(a => a.Job)
                .Include(a => a.Applicant)
                .FirstOrDefaultAsync(a => a.Id == applicationId);

            if (application == null) return NotFound();
            if (application.Job.RecruiterId != recruiter.Id) return Unauthorized();

            var validStatuses = new[] { "Applied", "Shortlisted", "Interview Scheduled", "Hired", "Rejected" };
            if (!validStatuses.Contains(dto.Status))
                return BadRequest("Invalid status.");

            application.Status = dto.Status;
            application.StatusChangedDate = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            // Send email notification
            await _emailService.SendApplicationStatusEmail(
                application.Applicant.Email,
                application.Applicant.FullName,
                application.Job.Title,
                recruiter.CompanyName,
                dto.Status,
                dto.Reason
            );

            return Ok($"Application status updated to {dto.Status}.");
        }

        [HttpPost("application/{applicationId}/schedule-interview")]
        public async Task<IActionResult> ScheduleInterview(int applicationId, ScheduleInterviewDto dto)
        {
            var username = User.Identity.Name;
            var recruiter = await _context.Recruiters.FirstOrDefaultAsync(r => r.Username == username);
            if (recruiter == null) return Unauthorized();

            var application = await _context.Applications
                .Include(a => a.Job)
                .Include(a => a.Applicant)
                .FirstOrDefaultAsync(a => a.Id == applicationId);

            if (application == null) return NotFound();
            if (application.Job.RecruiterId != recruiter.Id) return Unauthorized();

            // Create interview schedule
            var schedule = new InterviewSchedule
            {
                ApplicationId = applicationId,
                InterviewDate = dto.InterviewDate,
                ContactEmail = dto.ContactEmail,
                InterviewMode = dto.InterviewMode,
                MeetingLink = dto.MeetingLink,
                Notes = dto.Notes
            };

            _context.InterviewSchedules.Add(schedule);

            // Update application status
            application.Status = "Interview Scheduled";
            application.StatusChangedDate = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            // Send interview email
            await _emailService.SendInterviewScheduledEmail(
                application.Applicant.Email,
                application.Applicant.FullName,
                application.Job.Title,
                recruiter.CompanyName,
                dto.InterviewDate,
                dto.ContactEmail,
                dto.InterviewMode,
                dto.MeetingLink,
                dto.Notes
            );

            return Ok("Interview scheduled and email sent.");
        }

        [HttpGet("dashboard-stats")]
        public async Task<IActionResult> GetDashboardStats()
        {
            var username = User.Identity.Name;
            var recruiter = await _context.Recruiters.FirstOrDefaultAsync(r => r.Username == username);
            if (recruiter == null) return Unauthorized();

            var jobIds = await _context.Jobs
                .Where(j => j.RecruiterId == recruiter.Id)
                .Select(j => j.Id)
                .ToListAsync();

            var stats = new
            {
                ActiveJobs = jobIds.Count,
                TotalApplications = await _context.Applications.CountAsync(a => jobIds.Contains(a.JobId)),
                ScheduledInterviews = await _context.Applications.CountAsync(a => jobIds.Contains(a.JobId) && a.Status == "Interview Scheduled"),
                Shortlisted = await _context.Applications.CountAsync(a => jobIds.Contains(a.JobId) && a.Status == "Shortlisted"),
                Hired = await _context.Applications.CountAsync(a => jobIds.Contains(a.JobId) && a.Status == "Hired")
            };

            return Ok(stats);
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
