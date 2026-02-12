using System.ComponentModel.DataAnnotations;

namespace JobPortal.API.Models
{
    public class Admin
    {
        [Key]
        public int Id { get; set; }
        public string Username { get; set; }
        public string PasswordHash { get; set; }
    }

    public class Recruiter
    {
        [Key]
        public int Id { get; set; }
        public string CompanyName { get; set; }
        public string? CompanyType { get; set; }
        public string? ContactNumber { get; set; }
        public string OfficialEmail { get; set; }
        public string? BusinessRegistrationNumber { get; set; }
        public string? PANNumber { get; set; }
        public string? RegisteredAddress { get; set; }
        public string? Country { get; set; }
        public string? State { get; set; }
        public string? City { get; set; }
        public string? WebsiteURL { get; set; }
        public string Username { get; set; }
        public string PasswordHash { get; set; }
        public bool IsActive { get; set; } = false;

        public ICollection<Job> Jobs { get; set; }
    }

    public class Applicant
    {
        [Key]
        public int Id { get; set; }
        public string FullName { get; set; }
        public string? Address { get; set; }
        public string? ContactNumber { get; set; }
        public string Email { get; set; }
        public string? LinkedInURL { get; set; }
        
        // Education
        public string? Degree { get; set; }
        public string? College { get; set; }
        public int? YearOfPassing { get; set; }
        public string? PercentageCGPA { get; set; }
 
        // Professional
        public string? ShortBio { get; set; }
        public double? YearsOfExperience { get; set; }
        public string? CurrentJobTitle { get; set; }
        public string? CurrentCompany { get; set; }
        
        public string? Skills { get; set; } 
        public string? ResumeUrl { get; set; }
        public string Username { get; set; }
        public string PasswordHash { get; set; }

        public ICollection<Application> Applications { get; set; }
    }

    public class Job
    {
        [Key]
        public int Id { get; set; }
        public string Title { get; set; }
        public string Location { get; set; }
        public double YearsOfExperienceRequired { get; set; }
        public string Description { get; set; }
        public string MandatorySkills { get; set; }

        public int RecruiterId { get; set; }
        public Recruiter Recruiter { get; set; }

        public ICollection<Application> Applications { get; set; }
        public ICollection<MockInterviewQuestion> MockQuestions { get; set; }
    }

    public class Application
    {
        [Key]
        public int Id { get; set; }
        public int JobId { get; set; }
        public Job Job { get; set; }
        public int ApplicantId { get; set; }
        public Applicant Applicant { get; set; }
        public DateTime AppliedDate { get; set; } = DateTime.UtcNow;
        public string Status { get; set; } = "Applied"; // Applied, Shortlisted, Interview Scheduled, Rejected
    }

    public class InterviewSchedule
    {
        [Key]
        public int Id { get; set; }
        public int ApplicationId { get; set; }
        public Application Application { get; set; }
        public DateTime InterviewDate { get; set; }
        public string ContactEmail { get; set; }
    }

    public class MockInterviewQuestion
    {
        [Key]
        public int Id { get; set; }
        public int JobId { get; set; }
        public Job Job { get; set; }
        public string Question { get; set; }
    }
}
