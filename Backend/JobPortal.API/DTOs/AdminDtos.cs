namespace JobPortal.API.DTOs
{
    public class RecruiterListDto
    {
        public int Id { get; set; }
        public string CompanyName { get; set; }
        public string OfficialEmail { get; set; }
        public bool IsActive { get; set; }
        public string? CompanyType { get; set; }
        public string? ContactNumber { get; set; }
        public DateTime CreatedDate { get; set; }
        public DateTime? VerifiedDate { get; set; }
    }

    public class AdminApplicantDto
    {
        public int Id { get; set; }
        public string FullName { get; set; }
        public string Email { get; set; }
        public string? CurrentJobTitle { get; set; }
        public string? Skills { get; set; }
        public int ApplicationCount { get; set; }
        public DateTime CreatedDate { get; set; }
    }

    public class AdminJobDto
    {
        public int Id { get; set; }
        public string Title { get; set; }
        public string Location { get; set; }
        public string CompanyName { get; set; }
        public string RecruiterEmail { get; set; }
        public int ApplicantCount { get; set; }
        public bool IsApproved { get; set; }
        public DateTime PostedDate { get; set; }
        public DateTime? ApprovedDate { get; set; }
    }

    public class AdminVerificationDto
    {
        public int Id { get; set; }
        public string CompanyName { get; set; }
        public string OfficialEmail { get; set; }
        public string? BusinessRegistrationNumber { get; set; }
        public string? PANNumber { get; set; }
        public string? CompanyType { get; set; }
        public bool IsActive { get; set; }
        public DateTime CreatedDate { get; set; }
        public DateTime? VerifiedDate { get; set; }
    }

    public class DashboardStatsDto
    {
        public int TotalRecruiters { get; set; }
        public int TotalApplicants { get; set; }
        public int TotalJobs { get; set; }
        public int PendingVerifications { get; set; }
        public int PendingJobApprovals { get; set; }
        public int TotalApplications { get; set; }
        public int ActiveRecruiters { get; set; }
    }

    public class RecentActivityDto
    {
        public string Type { get; set; } // application, verification, job_posted
        public string Title { get; set; }
        public string Description { get; set; }
        public DateTime Timestamp { get; set; }
    }
}
