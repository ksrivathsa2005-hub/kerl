namespace JobPortal.API.DTOs
{
    public class CreateJobDto
    {
        public string Title { get; set; }
        public string Location { get; set; }
        public double YearsOfExperienceRequired { get; set; }
        public string Description { get; set; }
        public string MandatorySkills { get; set; }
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
        public DateTime AppliedDate { get; set; }
        public string Status { get; set; }
    }
}
