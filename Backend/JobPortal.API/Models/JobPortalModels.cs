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
        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
        public DateTime? VerifiedDate { get; set; }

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
        public string? JobInterests { get; set; } // Skills applicant wants job notifications for (comma-separated)
        public bool? ReceiveJobNotifications { get; set; } = true; // Notification preference
        public string? ResumeUrl { get; set; }
        public string Username { get; set; }
        public string PasswordHash { get; set; }
        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;

        public ICollection<Application> Applications { get; set; }
        public ICollection<SavedJob> SavedJobs { get; set; }
        public ICollection<MockSession> MockSessions { get; set; }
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
        public string? JobType { get; set; } // Full-time, Part-time, Contract
        public string? WorkMode { get; set; } // Remote, On-site, Hybrid
        public bool IsApproved { get; set; } = true;
        public DateTime? ApprovedDate { get; set; }
        public DateTime PostedDate { get; set; } = DateTime.UtcNow;

        public int RecruiterId { get; set; }
        public Recruiter Recruiter { get; set; }

        public ICollection<Application> Applications { get; set; }
        public ICollection<SavedJob> SavedByApplicants { get; set; }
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
        public string Status { get; set; } = "Applied"; // Applied, Shortlisted, Interview Scheduled, Hired, Rejected
        public DateTime? StatusChangedDate { get; set; }
        public string? CoverLetter { get; set; }
        public string? ResumeUrl { get; set; } // Per-application resume

        public ICollection<InterviewSchedule> InterviewSchedules { get; set; }
    }

    public class InterviewSchedule
    {
        [Key]
        public int Id { get; set; }
        public int ApplicationId { get; set; }
        public Application Application { get; set; }
        public DateTime InterviewDate { get; set; }
        public string ContactEmail { get; set; }
        public string? InterviewMode { get; set; } // Online, In-person, Phone
        public string? MeetingLink { get; set; }
        public string? Notes { get; set; }
        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
    }

    public class SavedJob
    {
        [Key]
        public int Id { get; set; }
        public int ApplicantId { get; set; }
        public Applicant Applicant { get; set; }
        public int JobId { get; set; }
        public Job Job { get; set; }
        public DateTime SavedDate { get; set; } = DateTime.UtcNow;
    }

    // ===== Mock Interview Models =====

    public class Quiz
    {
        [Key]
        public int Id { get; set; }
        public string Title { get; set; }
        public string Topic { get; set; } // Arrays, Graphs, DP, OOPS, DBMS, System Design, HR
        public int TimePerQuestionSeconds { get; set; } = 60;
        public bool IsDefault { get; set; } = false;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public ICollection<QuizQuestion> Questions { get; set; }
        public ICollection<MockSession> MockSessions { get; set; }
    }

    public class QuizQuestion
    {
        [Key]
        public int Id { get; set; }
        public int QuizId { get; set; }
        public Quiz Quiz { get; set; }
        public string QuestionText { get; set; }
        public string OptionA { get; set; }
        public string OptionB { get; set; }
        public string OptionC { get; set; }
        public string OptionD { get; set; }
        public string CorrectOption { get; set; } // A, B, C, or D
        public string? Explanation { get; set; }
    }

    public class MockSession
    {
        [Key]
        public int Id { get; set; }
        public int ApplicantId { get; set; }
        public Applicant Applicant { get; set; }
        public int QuizId { get; set; }
        public Quiz Quiz { get; set; }
        public string Topic { get; set; }
        public int? QuizScore { get; set; }
        public int? TotalQuestions { get; set; }
        public int? InterviewScore { get; set; }
        public int? FinalScore { get; set; }
        public string? Suggestion { get; set; }
        public string Status { get; set; } = "Pending"; // Pending, Reviewed
        public int TabSwitchCount { get; set; } = 0;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? SubmittedAt { get; set; }
        public DateTime? ReviewedAt { get; set; }

        public ICollection<MockAnswer> Answers { get; set; }
        public MockVideo? Video { get; set; }
    }

    public class MockAnswer
    {
        [Key]
        public int Id { get; set; }
        public int MockSessionId { get; set; }
        public MockSession MockSession { get; set; }
        public int QuizQuestionId { get; set; }
        public QuizQuestion QuizQuestion { get; set; }
        public string SelectedOption { get; set; } // A, B, C, D
        public bool IsCorrect { get; set; }
    }

    public class MockVideo
    {
        [Key]
        public int Id { get; set; }
        public int MockSessionId { get; set; }
        public MockSession MockSession { get; set; }
        public string VideoUrl { get; set; }
        public int DurationSeconds { get; set; } = 90;
        public string? Feedback { get; set; }
        public DateTime UploadedAt { get; set; } = DateTime.UtcNow;
    }
}
