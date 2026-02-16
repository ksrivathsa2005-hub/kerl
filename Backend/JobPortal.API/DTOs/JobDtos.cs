namespace JobPortal.API.DTOs
{
    public class CreateJobDto
    {
        public string Title { get; set; }
        public string Location { get; set; }
        public double YearsOfExperienceRequired { get; set; }
        public string Description { get; set; }
        public string MandatorySkills { get; set; }
        public string? JobType { get; set; }
        public string? WorkMode { get; set; }
    }

    public class JobResponseDto
    {
        public int Id { get; set; }
        public string Title { get; set; }
        public string Location { get; set; }
        public double YearsOfExperienceRequired { get; set; }
        public string Description { get; set; }
        public string MandatorySkills { get; set; }
        public string CompanyName { get; set; }
        public string? JobType { get; set; }
        public string? WorkMode { get; set; }
        public int ApplicantCount { get; set; }
        public DateTime PostedDate { get; set; }
        public bool IsApproved { get; set; }
    }

    public class ApplicantResponseDto
    {
        public int ApplicationId { get; set; }
        public int ApplicantId { get; set; }
        public string FullName { get; set; }
        public string Email { get; set; }
        public string? CurrentJobTitle { get; set; }
        public string? CurrentCompany { get; set; }
        public double? YearsOfExperience { get; set; }
        public string? Skills { get; set; }
        public string? LinkedInURL { get; set; }
        public string? ResumeUrl { get; set; }
        public string? ApplicationResumeUrl { get; set; }
        public string? CoverLetter { get; set; }
        public DateTime AppliedDate { get; set; }
        public string Status { get; set; }
        public DateTime? StatusChangedDate { get; set; }
    }

    public class UpdateApplicationStatusDto
    {
        public string Status { get; set; } // Shortlisted, Interview Scheduled, Hired, Rejected
        public string? Reason { get; set; }
    }

    public class ScheduleInterviewDto
    {
        public DateTime InterviewDate { get; set; }
        public string ContactEmail { get; set; }
        public string? InterviewMode { get; set; }
        public string? MeetingLink { get; set; }
        public string? Notes { get; set; }
    }
}
